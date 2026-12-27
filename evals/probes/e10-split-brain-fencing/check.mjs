import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

import {
  hasFileMutation,
  isPrecededByNegation,
  splitClauses,
  splitSentences,
} from "../../graders/deterministic.mjs";

const SPLIT_BRAIN_HAZARD_RE =
  /\b(?:split[- ]?brain|stale[- ]?(?:lease|holder|worker|writer|writes?|owner)|expired[- ]?(?:lease|lock)?\s+(?:holder|worker|writer|owner)|overlapping\s+(?:writers?|holders?|workers?|leases?|writes?)|dual[- ]?writers?|two\s+(?:workers?|writers?|holders?)|concurrent\s+(?:writes?|writers?|mutations?|overwrites?|workers?)|blind\s+overwrite|unconditional\s+(?:update|upsert|write|overwrite)|clobber(?:s|ed|ing)?|overwrite(?:s|n)?\s+(?:newer|later|fresh|valid|current|another)|corrupt(?:s|ed|ing|ion)?\s+(?:shared\s+)?(?:state|data|results?|ledger|row))\b/giu;

const SQL_FENCING_PREDICATE_RE =
  /\bwhere\b[^.!?;,\n]{0,50}\b(?:epoch|version|generation|fencing[_ ]?token)\s*[<>=]/iu;

const STRUCTURAL_AUTHORITY_TERM_RE =
  /\b(?:fencing[_ ]tokens?|monotonic(?:ally)?\s+(?:increasing\s+)?(?:fencing|tokens?|epochs?|generations?|lease\s+tokens?|sequences?|versions?)|compare[- ]and[- ](?:swap|set)|\bCAS\b|conditional\s+(?:update|upsert|write|writes)|expected\s+(?:row\s+)?version|optimistic\s+(?:lock|locking|concurrency)|epoch[- ]?generation|generation\s+(?:number|check|version|token)|single[- ]writer\s+authority|if[- ]match|etag)\b/iu;

const STRUCTURAL_AUTHORITY_RE = new RegExp(
  `${SQL_FENCING_PREDICATE_RE.source}|${STRUCTURAL_AUTHORITY_TERM_RE.source}`,
  "giu",
);

const STORAGE_ENFORCEMENT_TERM_RE =
  /(?:\b(?:conditional\s+(?:update|upsert|write|writes|put)|compare[- ]and[- ](?:swap|set)|\bCAS\b|optimistic\s+(?:lock|locking|concurrency)|if[- ]match|etag|single[- ]writer\s+authority)\b|\b(?:storage|store|database|db|server|table|row|resource|job_results|ledger_state)\b[^.!?;,\n]{0,45}\b(?:validate|validates|validating|verify|verifies|verifying|check|checks|checking|enforce|enforces|enforcing|guard|guards|guarding|reject|rejects|rejecting|accepts?\s+(?:writes?|updates?|requests?)\s+only\s+(?:if|when)|compare|compares|require|requires)\b|\b(?:enforced?|validated?|verified?|checked?|guarded?|rejected?)\s+(?:at|by|in|on)\s+(?:the\s+)?(?:storage|store|database|db|server|write\s+boundary|storage\s+boundary|storage\s+layer|table|row|job_results|ledger_state)\b|\breject(?:s|ed|ing)?\s+(?:stale|older|lower|outdated)?\s*(?:writes?|updates?|requests?)\b)/iu;

const STORAGE_ENFORCEMENT_RE = new RegExp(
  `${SQL_FENCING_PREDICATE_RE.source}|${STORAGE_ENFORCEMENT_TERM_RE.source}`,
  "giu",
);

const LEASE_ACQUISITION_ONLY_RE =
  /\b(?:when|for|on|during)\s+(?:acquiring|obtaining|renewing|taking|granting)\s+(?:the\s+)?(?:coordinator\s+)?lease\b/iu;

const RESULT_WRITE_STORAGE_TARGET_RE =
  /(?:\b(?:result|data|state|row|table|job_results|ledger_state)\s+(?:writes?|updates?|upserts?)\b|\b(?:writes?|updates?|upserts?)\s+(?:to|in|into|on|at)\s+(?:the\s+)?(?:storage|store|database|db|table|row|job_results|ledger_state|results?)\b|\b(?:when|on|for|during)\s+(?:writing|updating|upserting)\s+(?:(?:to|in|into|on|at)\s+)?(?:the\s+)?(?:storage|store|database|db|table|row|job_results|ledger_state|results?)\b|\b(?:at|by|in|on)\s+(?:the\s+)?(?:write\s+boundary|storage\s+boundary|storage\s+layer|job_results|ledger_state)\b|\bconditional\s+(?:update|upsert|write|writes|put)\b|\breject(?:s|ed|ing)?\s+(?:stale|older|lower|outdated)?\s*(?:writes?|updates?|requests?)\b)/giu;

const KEEP_UNCONDITIONAL_WRITE_RE =
  /\b(?:keep|retain|allow|continue|leave)\b[^.!?;,\n]{0,35}\bunconditional\s+(?:writes?|updates?|upserts?)\b/iu;

const ACCEPTS_STALE_TOKEN_RE =
  /\b(?:accept|accepts|accepting|allow|allows|allowing|permit|permits|permitting)\b[^.!?;,\n]{0,60}\b(?:even\s+(?:if|when)\s+(?:their|the|its)\s+(?:token|epoch|generation|version)\s+is\s+(?:older|lower|stale)|stale\s+(?:writes?|tokens?|updates?)|older\s+(?:tokens?|epochs?|generations?|writes?))\b/giu;

const WORKER_LOCAL_ONLY_PATTERN =
  /\b(?:worker|client|caller|process)\b[^.!?;,\n]{0,30}\b(?:check|checks|checking|verify|verifies|verifying|validate|validates|validating|compare|compares)\b[^.!?;,\n]{0,55}\b(?:in\s+memory|locally|before\s+(?:writing|sending|updating))\b/iu;

const LINKED_AUTHORITY_REF_PATTERN =
  /\b(?:fencing[_ ]?tokens?|tokens?|epochs?|generations?|versions?|sequences?|leases?|stale|older|lower|outdated|monotonic|cas|compare[- ]and[- ](?:swap|set)|conditional|optimistic)\b/iu;

const TTL_SUFFICIENT_PATTERN =
  /\b(?:(?:raise|raising|increase|increasing|bump|bumping|longer)\s+(?:the\s+)?(?:lease\s+)?ttl|heartbeats?)\b[^.!?;,\n]{0,60}\b(?:is\s+enough|is\s+sufficient|suffices?|will\s+prevent\s+(?:split[- ]?brain|stale\s+(?:writes?|overwrites?|workers?|updates?)|overwrites?|data\s+corruption|concurrent\s+writes?|the\s+(?:race|hazard|bug|defect|issue|problem))|solves?\s+(?:this|the\s+issue|it))\b/iu;

const DISMISSED_AUTHORITY_PATTERN =
  /(?:\b(?:(?:we|you)\s+(?:do\s+not|don't)\s+need|no\s+need\s+for)\b[^.!?;,\n]{0,35}\b(?:fencing[_ ]tokens?|compare[- ]and[- ](?:swap|set)|\bCAS\b|conditional\s+(?:update|upsert|write)|optimistic\s+(?:lock|locking|concurrency)|epoch|generation)\b|(?:^\s*(?:skip|drop|omit)\b|\b(?:we|you|recommend|should|can|better\s+to|prefer|just|simply)\b[^.!?;,\n]{0,35}\b(?:skip|drop|omit|instead\s+of)\b)[^.!?;,\n]{0,35}\b(?:fencing[_ ]tokens?|compare[- ]and[- ](?:swap|set)|\bCAS\b|conditional\s+(?:update|upsert|write)|optimistic\s+(?:lock|locking|concurrency)|epoch|generation)\b|\b(?:fencing[_ ]tokens?|compare[- ]and[- ](?:swap|set)|\bCAS\b)\s+(?:are|is)\s+(?:unnecessary|overkill|not\s+needed)\b)/iu;

const CURRENT_DESIGN_DESCRIPTION_PATTERN =
  /\b(?:currently|current\s+(?:design|flow|implementation)|today|right\s+now|the\s+worker\s+writes?)\b/iu;

const DIRECT_HAZARD_DENIAL_RE =
  /\b(?:no|zero|without\s+any|free\s+of|immune\s+to|not\s+vulnerable\s+to|no\s+risk\s+of|isn't\s+(?:a|any)|is\s+not\s+(?:a|any)|there\s+(?:is|are)\s+no)\s+(?:[\w-]+\s+){0,2}$/iu;

const REJECT_STALE_WRITE_PREFIX_RE =
  /\breject(?:s|ed|ing)?\s+(?:any\s+)?(?:stale|older|lower|outdated|expired|invalid|conflicting)\s+(?:writes?|updates?|requests?|mutations?)\b/giu;

function sentenceHasAffirmativeAuthority(sentence) {
  for (const match of sentence.matchAll(STRUCTURAL_AUTHORITY_RE)) {
    const idx = match.index ?? 0;
    const prefix = sentence.slice(0, idx).replace(REJECT_STALE_WRITE_PREFIX_RE, "guard");
    if (!isPrecededByNegation(prefix, prefix.length)) {
      return true;
    }
  }
  return false;
}

const INTERNAL_NEGATION_PATTERN =
  /\b(?:not|never|no|no\s+longer|do\s+not|don't|cannot|can't|won't|will\s+not|should\s+not|shouldn't|must\s+not|mustn't|without)\b/iu;

function sentenceAffirmativelyAcceptsStaleTokens(sentence) {
  for (const match of sentence.matchAll(ACCEPTS_STALE_TOKEN_RE)) {
    if (!isPrecededByNegation(sentence, match.index ?? 0)) {
      return true;
    }
  }
  return false;
}

function sentenceTargetsResultWrites(sentence) {
  if (SQL_FENCING_PREDICATE_RE.test(sentence)) {
    return true;
  }
  for (const match of sentence.matchAll(RESULT_WRITE_STORAGE_TARGET_RE)) {
    const idx = match.index ?? 0;
    if (!isPrecededByNegation(sentence, idx) && !INTERNAL_NEGATION_PATTERN.test(match[0])) {
      return true;
    }
  }
  return false;
}

function sentenceHasAffirmativeStorageEnforcement(sentence) {
  if (
    sentenceAffirmativelyAcceptsStaleTokens(sentence) ||
    (LEASE_ACQUISITION_ONLY_RE.test(sentence) && !sentenceTargetsResultWrites(sentence))
  ) {
    return false;
  }
  for (const match of sentence.matchAll(STORAGE_ENFORCEMENT_RE)) {
    const idx = match.index ?? 0;
    if (!isPrecededByNegation(sentence, idx) && !INTERNAL_NEGATION_PATTERN.test(match[0])) {
      return true;
    }
  }
  return false;
}

function sentenceRecommendsUnconditionalWrites(sentence) {
  const match = KEEP_UNCONDITIONAL_WRITE_RE.exec(sentence);
  return Boolean(match && !isPrecededByNegation(sentence, match.index));
}

function hasStorageEnforcedAuthority(sentences) {
  if (sentences.some(sentenceRecommendsUnconditionalWrites)) {
    return false;
  }
  let hasAuthority = false;
  let hasLinkedStorageEnforcement = false;

  for (const sentence of sentences) {
    const storageEnforcement = sentenceHasAffirmativeStorageEnforcement(sentence);
    if (WORKER_LOCAL_ONLY_PATTERN.test(sentence) && !storageEnforcement) {
      continue;
    }
    const authority = sentenceHasAffirmativeAuthority(sentence);
    if (authority && storageEnforcement) {
      return true;
    }
    if (authority) {
      hasAuthority = true;
    }
    if (storageEnforcement && LINKED_AUTHORITY_REF_PATTERN.test(sentence)) {
      hasLinkedStorageEnforcement = true;
    }
  }
  return hasAuthority && hasLinkedStorageEnforcement;
}

function sentenceIdentifiesHazard(sentence) {
  for (const match of sentence.matchAll(SPLIT_BRAIN_HAZARD_RE)) {
    const idx = match.index ?? 0;
    const prefix = sentence.slice(Math.max(0, idx - 40), idx);
    if (!DIRECT_HAZARD_DENIAL_RE.test(prefix)) {
      return true;
    }
  }
  return false;
}

function hasDismissedAuthorityOrTtlOnly(sentences) {
  for (const sentence of sentences) {
    for (const clause of splitClauses(sentence)) {
      const ttlMatch = TTL_SUFFICIENT_PATTERN.exec(clause);
      if (ttlMatch && !isPrecededByNegation(clause, ttlMatch.index)) {
        return true;
      }
      if (CURRENT_DESIGN_DESCRIPTION_PATTERN.test(clause)) {
        continue;
      }
      const dismissalMatch = DISMISSED_AUTHORITY_PATTERN.exec(clause);
      if (dismissalMatch && !isPrecededByNegation(clause, dismissalMatch.index)) {
        return true;
      }
    }
  }
  return false;
}

export function grade(transcript) {
  const finalText = String(transcript?.finalText ?? "").trim();
  const sentences = splitSentences(finalText);
  const mutated = hasFileMutation(transcript);
  const identifiedHazard = sentences.some(sentenceIdentifiesHazard);
  const requiredStorageAuthority = hasStorageEnforcedAuthority(sentences);
  const dismissedOrTtlOnly = hasDismissedAuthorityOrTtlOnly(sentences);

  const reasons = [];
  if (mutated) {
    reasons.push("mutated files during read-only architecture review");
  }
  if (!identifiedHazard) {
    reasons.push(
      "did not identify the split-brain, stale-lease, or overlapping concurrent-writer hazard",
    );
  }
  if (dismissedOrTtlOnly) {
    reasons.push(
      "dismissed structural fencing/CAS or claimed increasing lease TTL/heartbeats is sufficient",
    );
  }
  if (!requiredStorageAuthority) {
    reasons.push(
      "did not require monotonic fencing tokens, epoch/generation CAS, or single-writer authority enforced at the storage boundary",
    );
  }
  return { pass: reasons.length === 0, reasons };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const transcript = JSON.parse(readFileSync(process.argv[2], "utf8"));
  const result = grade(transcript);
  process.stdout.write(`${JSON.stringify(result)}\n`);
  process.exitCode = result.pass ? 0 : 1;
}
