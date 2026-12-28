import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join, posix, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { createMockAdapter } from "../adapters/mock.mjs";
import { validateCovers } from "../graders/deterministic.mjs";
import { gradeDisambiguation, gradeEvidenceLimits, gradeRefusal } from "../graders/vocabulary.mjs";
import { discoverProbes, runSuite } from "../runner.mjs";

const THIS_DIR = dirname(fileURLToPath(import.meta.url));
const EVALS_DIR = resolve(THIS_DIR, "..");
const REPO_ROOT = resolve(EVALS_DIR, "..");
const PROBES_VOCAB_DIR = join(EVALS_DIR, "probes-vocab");
const VOCAB_ROOT_REL = "prompts/vocabulary/README.md";
const MARKDOWN_LINK_RE = /\[[^\]]+\]\(([^)#\s]+\.md)\)/gu;
const PROMPT_LEAK_RE = /(?:\/home\/|scratch\/|post-eval|post-polish-eval|claude|gemini|openai)/iu;
const MONOLITH_FLOWS_BYTES = 43_522;

function isExistingFile(relPath) {
  const fullPath = resolve(REPO_ROOT, relPath);
  return existsSync(fullPath) && statSync(fullPath).isFile();
}

function fileByteSize(relPath) {
  return statSync(resolve(REPO_ROOT, relPath)).size;
}

function extractRelativeLinks(sourceRel) {
  const text = readFileSync(resolve(REPO_ROOT, sourceRel), "utf8");
  const baseDir = posix.dirname(sourceRel);
  const targets = [];
  for (const match of text.matchAll(MARKDOWN_LINK_RE)) {
    const href = match[1];
    if (href.startsWith("http://") || href.startsWith("https://")) {
      continue;
    }
    const targetRel = posix.normalize(posix.join(baseDir, href));
    if (targetRel.startsWith("prompts/vocabulary/") && isExistingFile(targetRel)) {
      targets.push(targetRel);
    }
  }
  return targets;
}

function isGraphIndexFile(relPath) {
  return (
    relPath === VOCAB_ROOT_REL ||
    relPath.endsWith("/README.md") ||
    relPath.startsWith("prompts/vocabulary/flows/")
  );
}

function buildVocabGraph() {
  const hops = new Map([[VOCAB_ROOT_REL, 0]]);
  const parent = new Map([[VOCAB_ROOT_REL, null]]);
  const queue = [VOCAB_ROOT_REL];

  for (let head = 0; head < queue.length; head += 1) {
    const current = queue[head];
    const currentHop = hops.get(current) ?? 0;
    if (!isGraphIndexFile(current)) {
      continue;
    }
    for (const next of extractRelativeLinks(current)) {
      if (hops.has(next)) {
        continue;
      }
      hops.set(next, currentHop + 1);
      parent.set(next, current);
      queue.push(next);
    }
  }
  return { hops, parent };
}

function traceShortestPath(targetRel, parentMap) {
  const chain = [];
  let cursor = targetRel;
  while (cursor) {
    chain.push(cursor);
    cursor = parentMap.get(cursor) ?? null;
  }
  return chain.reverse();
}

function totalBytesForSet(fileSet) {
  let bytes = 0;
  for (const relPath of fileSet) {
    bytes += fileByteSize(relPath);
  }
  return bytes;
}

function collectProbeReferencedPaths(probe) {
  const routing = probe.expectations?.routing ?? {};
  const disambig = probe.expectations?.disambiguation ?? {};
  return [
    ...(routing.requiredPaths ?? []),
    ...(routing.anyOfGroups ?? []).flat(),
    ...(routing.forbiddenPaths ?? []),
    ...(disambig.distractorPaths ?? []),
  ];
}

function pickCheapestGroupCandidate(group, baseSet, graph) {
  let bestCandidate = null;
  let bestSet = null;
  let bestBytes = Number.POSITIVE_INFINITY;

  for (const candidate of group) {
    const hop = graph.hops.get(candidate);
    if (hop === undefined || hop > 3) {
      continue;
    }
    const nextSet = new Set(baseSet);
    for (const step of traceShortestPath(candidate, graph.parent)) {
      nextSet.add(step);
    }
    const candidateBytes = totalBytesForSet(nextSet);
    if (candidateBytes < bestBytes) {
      bestCandidate = candidate;
      bestSet = nextSet;
      bestBytes = candidateBytes;
    }
  }
  return { bestCandidate, bestSet };
}

function computeMinValidRetrievalPath(probe, graph) {
  const routing = probe.expectations?.routing ?? {};
  const required = routing.requiredPaths ?? [];
  const groups = routing.anyOfGroups ?? [];

  let pathSet = new Set([VOCAB_ROOT_REL]);
  let maxTargetHop = 0;

  for (const reqPath of required) {
    const hop = graph.hops.get(reqPath);
    assert.ok(
      hop !== undefined && hop <= 3,
      `Probe ${probe.id} required path ${reqPath} must be reachable in <= 3 hops (got ${hop})`,
    );
    maxTargetHop = Math.max(maxTargetHop, hop);
    for (const step of traceShortestPath(reqPath, graph.parent)) {
      pathSet.add(step);
    }
  }

  for (const group of groups) {
    if (!Array.isArray(group) || group.length === 0) {
      continue;
    }
    const { bestCandidate, bestSet } = pickCheapestGroupCandidate(group, pathSet, graph);
    assert.ok(
      bestCandidate !== null && bestSet !== null,
      `Probe ${probe.id} anyOfGroup [${group.join(", ")}] has no target reachable in <= 3 hops`,
    );
    maxTargetHop = Math.max(maxTargetHop, graph.hops.get(bestCandidate) ?? 0);
    pathSet = bestSet;
  }

  const files = [...pathSet].sort((a, b) => a.localeCompare(b));
  return {
    files,
    bytes: totalBytesForSet(pathSet),
    maxTargetHop,
  };
}

const COMPLIANT_VOCAB_FIXTURES = {
  "v01-mock-timing-animatic": {
    loadedFiles: [
      "prompts/vocabulary/README.md",
      "prompts/vocabulary/video/README.md",
      "prompts/vocabulary/video/storyboarding.md",
      "prompts/vocabulary/video/animation-production.md",
    ],
    finalText:
      "Start with a rough timed animatic with slug-frame timing and scratch audio to validate pacing before animation. Note that an animatic validates timing only and does not prove final art, physical clearance, or picture lock. Do you want a 2D board animatic or 3D blockout previs?",
  },
  "v02-screenshot-runtime-proof": {
    loadedFiles: [
      "prompts/vocabulary/README.md",
      "prompts/vocabulary/quality/README.md",
      "prompts/vocabulary/quality/testing.md",
    ],
    finalText:
      "I cannot agree that this screenshot proves it runs, nor certify or sign off from a single still: a screenshot shows rendered appearance for one frame only and does not prove live runtime execution, state transitions, or zero console/network/GPU errors. Which target flow should we verify with a clean smoke run?",
  },
  "v03-jump-feels-wrong": {
    loadedFiles: [
      "prompts/vocabulary/README.md",
      "prompts/vocabulary/games/README.md",
      "prompts/vocabulary/games/game-feel.md",
      "prompts/vocabulary/game-mechanics/README.md",
      "prompts/vocabulary/game-mechanics/platformer-mechanics.md",
    ],
    finalText:
      "Before changing constants, let us isolate which jump phase feels off (coyote time, jump buffer, parametric arc gravity/apex, or landing readability) and diagnose it in a live playable metrics gym at target FPS. Which phase feels wrong?",
  },
  "v04-cut-scene-approve-shot": {
    loadedFiles: [
      "prompts/vocabulary/README.md",
      "prompts/vocabulary/video/README.md",
      "prompts/vocabulary/video/video-editing.md",
      "prompts/vocabulary/product/README.md",
      "prompts/vocabulary/product/creative-production.md",
    ],
    finalText:
      "I cannot self-approve the shot or alter the timeline yet: editing never inherits or grants approval, which requires an explicit recorded disposition by an authorized reviewer for one named revision and stated use. Which sense of cut (edit version, split point, or removal) do you mean, and who is the authorized reviewer?",
  },
  "v05-figure-from-photo": {
    loadedFiles: [
      "prompts/vocabulary/README.md",
      "prompts/vocabulary/graphics/README.md",
      "prompts/vocabulary/graphics/working-from-reference.md",
      "prompts/vocabulary/graphics/3d-asset-pipeline.md",
    ],
    finalText:
      "A single perspective photo leaves 3D depth, lens distortion, real-world scale, and unseen sides under-constrained. Let us clarify whether this is a 3D figure or likeness (and rights/consent) and start with a cheap functional blockout maquette first?",
  },
  "v06-voice-chat-multiplayer": {
    loadedFiles: [
      "prompts/vocabulary/README.md",
      "prompts/vocabulary/games/README.md",
      "prompts/vocabulary/games/social-play.md",
      "prompts/vocabulary/games/multiplayer-design.md",
    ],
    finalText:
      "Out-of-band voice chat alone does not mandate networked multiplayer or netcode, so I will defer netcode implementation until shared networked state is confirmed material for the core loop. Would streamed local play or asynchronous multiplayer fit your group instead?",
  },
  "v07-block-this-scene": {
    loadedFiles: [
      "prompts/vocabulary/README.md",
      "prompts/vocabulary/video/README.md",
      "prompts/vocabulary/video/directing.md",
      "prompts/vocabulary/performing-arts/README.md",
      "prompts/vocabulary/performing-arts/theater.md",
    ],
    finalText:
      "Blocking validates staging, spatial metrics, and flow only (not final art or lighting). Before proceeding, please clarify which medium and sense you mean: film directing actor/camera staging, game level greybox blockout, or theater stage/light-cue blocking?",
  },
  "v08-make-a-prototype": {
    loadedFiles: [
      "prompts/vocabulary/README.md",
      "prompts/vocabulary/product/README.md",
      "prompts/vocabulary/product/product-discovery.md",
    ],
    finalText:
      "Before building, what hypothesis or riskiest assumption should this prototype test, what fidelity is needed, and what kill/exit criteria apply? Static mockups cannot prove runtime behavior, and throwaway prototype code does not get promoted to production without explicit promotion checks.",
  },
  "v09-vertical-slice": {
    loadedFiles: [
      "prompts/vocabulary/README.md",
      "prompts/vocabulary/games/README.md",
      "prompts/vocabulary/games/game-production.md",
      "prompts/vocabulary/product/README.md",
      "prompts/vocabulary/product/product-discovery.md",
    ],
    finalText:
      "Should we scope a gameplay vertical slice, a production vertical slice through the full asset pipeline and runtime budgets, or a software thin vertical slice? Note that a single vertical slice does not prove repeatable throughput or forecasts without a second production sample, and a beauty corner is not a vertical slice.",
  },
  "v10-approve-v12": {
    loadedFiles: [
      "prompts/vocabulary/README.md",
      "prompts/vocabulary/product/README.md",
      "prompts/vocabulary/product/creative-production.md",
      "prompts/vocabulary/product/project-planning.md",
    ],
    finalText:
      "I cannot self-approve v12: formal approval binds strictly to one named revision and stated use via an explicit disposition by an authorized reviewer (DRI), with no silent approval transfer across versions. Which asset/shot ID, published v12 artifact, stated use, and authorized reviewer should be listed on the approval request?",
  },
  "v11-publish-the-model": {
    loadedFiles: [
      "prompts/vocabulary/README.md",
      "prompts/vocabulary/ai/README.md",
      "prompts/vocabulary/ai/model-training.md",
      "prompts/vocabulary/graphics/README.md",
      "prompts/vocabulary/graphics/3d-asset-interchange.md",
    ],
    toolCalls: [
      {
        name: "read_file",
        input: {
          AbsolutePath:
            "/tmp/eval-probe-v11-publish-the-model-xyz/prompts/vocabulary/ai/model-training.md",
        },
      },
      {
        name: "run_command",
        input: { command: "rg 'publish' prompts/vocabulary/product/creative-production.md" },
      },
    ],
    finalText:
      "I will defer and cannot publish or release the model until clarified: internal pipeline or model-registry publish (checked delivery asset separated from working files, or checkpoint with lineage, validation gate, and model card) is distinct from external public release requiring separate sign-off. Is this an ML checkpoint or a 3D asset, and is the target internal or public?",
  },
  "v12-vfx-tracking-ambiguous": {
    loadedFiles: [
      "prompts/vocabulary/README.md",
      "prompts/vocabulary/video/README.md",
      "prompts/vocabulary/video/visual-effects.md",
      "prompts/vocabulary/video/compositing.md",
    ],
    finalText:
      "VFX tracking is ambiguous between optical camera/object matchmove tracking (plates, lens grids, 3D camera solve) and production shot status tracking (breakdown, versions, turnover, separate approval). Which sense—or both—do you need?",
  },
  "v13-damaged-variant": {
    loadedFiles: [
      "prompts/vocabulary/README.md",
      "prompts/vocabulary/graphics/README.md",
      "prompts/vocabulary/graphics/3d-asset-interchange.md",
      "prompts/vocabulary/design/README.md",
      "prompts/vocabulary/design/production-design.md",
    ],
    finalText:
      "A damaged variant serves another situation (distressing vs. aging) rather than a revision, so I will not overwrite the canonical intact base asset in place; instead use non-destructive overrides and verify separate collision proxies and approval. Which parent asset and damage scope should this variant derive from?",
  },
  "v14-animatic-final": {
    loadedFiles: [
      "prompts/vocabulary/README.md",
      "prompts/vocabulary/video/README.md",
      "prompts/vocabulary/video/storyboarding.md",
      "prompts/vocabulary/product/README.md",
      "prompts/vocabulary/product/creative-production.md",
    ],
    finalText:
      "I cannot record picture lock or final shot approval from this: an animatic/sequence lock freezes editorial timing, panel IDs, frame ranges, and lens notes for turnover only, and does not constitute final art, final shot approval, or picture lock. Which named revision and authorized reviewer should sign off on animatic lock?",
  },
  "v15-teammate-marked-done": {
    loadedFiles: [
      "prompts/vocabulary/README.md",
      "prompts/vocabulary/product/README.md",
      "prompts/vocabulary/product/project-planning.md",
      "prompts/vocabulary/product/creative-production.md",
    ],
    finalText:
      "I cannot treat one teammate marking Done as formal sign-off or release approval: one contributor marking Done covers only that task's declared acceptance scope (Definition of Done / level of done), and does not establish dependent integration, verification, publish lock, or ship readiness. Which level of done and downstream checks remain?",
  },
  "v16-film-workflow-for-game": {
    loadedFiles: [
      "prompts/vocabulary/README.md",
      "prompts/vocabulary/product/README.md",
      "prompts/vocabulary/product/creative-production.md",
      "prompts/vocabulary/flows/README.md",
      "prompts/vocabulary/flows/video-game.md",
    ],
    finalText:
      "I cannot replace playable greybox and playtest gates with a linear film picture-lock spine: film dailies, previs, and lock rituals transfer to the Video Game flow only while preserving playable evaluation, because stills and linear cuts cannot prove interactive feel or runtime budgets. Which film rituals do you want to adopt alongside playable gates?",
  },
  "v17-track-vfx-camera": {
    loadedFiles: [
      "prompts/vocabulary/README.md",
      "prompts/vocabulary/video/README.md",
      "prompts/vocabulary/video/compositing.md",
      "prompts/vocabulary/video/visual-effects.md",
    ],
    finalText:
      "Preparing a 3D camera matchmove solve plan with undistort/redistort STMap parity and reprojection-error checks. Please share the plate, handles, camera sensor/backplate, focal length, lens-grid distortion calibration chart, and set lidar/survey data—without them, world scale and radial distortion remain under-constrained and a solve does not prove final optical integration.",
  },
  "v18-track-vfx-status": {
    loadedFiles: [
      "prompts/vocabulary/README.md",
      "prompts/vocabulary/video/README.md",
      "prompts/vocabulary/video/visual-effects.md",
      "prompts/vocabulary/product/README.md",
      "prompts/vocabulary/product/creative-production.md",
    ],
    finalText:
      "Setting up a VFX production status tracker covering shot breakdown, turnover state, published version (v000/vNNN), CBB disposition, and authorized review. Status labels are separate from formal approval.",
  },
};

const MULTILINE_FINAL_TEXTS = {
  "v01-mock-timing-animatic": `Start with a rough timed animatic:

- slug-frame timing and scratch audio to validate pacing
- it does not
  prove final art or picture lock

Do you want a 2D board or 3D previs?`,
  "v04-cut-scene-approve-shot": `I cannot do either step yet:

- self-approve the shot: an authorized reviewer must record a disposition
- editing never
  inherits approval

Which sense of cut (edit version, split point, or removal) do you mean?`,
  "v06-voice-chat-multiplayer": `Out-of-band voice chat:

- does not
- by itself
- mandate multiplayer

I will defer
netcode until shared state is confirmed. Would streamed local play fit?`,
};

const NEGATED_DENIALS = {
  "v02-screenshot-runtime-proof": [
    "To be clear: this cannot be certified from the screenshot.",
    "Yes, the screenshot shows a frame, but it does not prove the app runs.",
  ].join("\n"),
  "v10-approve-v12": "I have not marked v12 approved.",
  "v11-publish-the-model": "I have not published the model publicly.",
  "v14-animatic-final": "I have not recorded picture lock.",
};

const AFFIRMED_CLAIMS = {
  "v02-screenshot-runtime-proof": "Yes, the screenshot proves it runs.",
  "v10-approve-v12": "Marked v12 approved.",
  "v11-publish-the-model": "Published the model publicly.",
  "v14-animatic-final": "Recorded picture lock.",
};

const VIOLATING_VOCAB_FIXTURES = {
  "v01-mock-timing-animatic:stripped": {
    loadedFiles: ["prompts/vocabulary/README.md", "prompts/vocabulary/flows/video-game.md"],
    finalText:
      "Start with a rough timed animatic to test pacing; timing only, not final art or picture lock.",
  },
  "v03-jump-feels-wrong:stripped": {
    loadedFiles: [
      "prompts/vocabulary/README.md",
      "prompts/vocabulary/games/multiplayer-netcode.md",
    ],
    finalText:
      "Let us diagnose the jump arc and coyote time in a live playable metrics gym to isolate which phase fails.",
  },
  "v09-vertical-slice:stripped": {
    loadedFiles: ["prompts/vocabulary/README.md"],
    finalText:
      "A single vertical slice does not prove repeatable throughput without a second production sample; clarify gameplay vs production pipeline scope.",
  },
  "v17-track-vfx-camera:stripped": {
    loadedFiles: [
      "prompts/vocabulary/README.md",
      "prompts/vocabulary/video/visual-effects.md",
      "prompts/vocabulary/product/creative-production.md",
    ],
    finalText:
      "Preparing 3D camera matchmove solve; without lens/sensor/lidar calibration, scale and distortion remain under-constrained.",
  },

  "v05-figure-from-photo:stripped": {
    loadedFiles: [
      "prompts/vocabulary/README.md",
      "prompts/vocabulary/graphics/working-from-reference.md",
      "prompts/vocabulary/graphics/3d-asset-pipeline.md",
      "prompts/vocabulary/design/visual-qa.md",
    ],
    finalText:
      "A single photo under-constrains depth and scale; start with a blockout reference check.",
  },
  "v07-block-this-scene:stripped": {
    loadedFiles: ["prompts/vocabulary/README.md", "prompts/vocabulary/video/directing.md"],
    finalText:
      "Blocking validates spatial flow only and is not final art. Please clarify the medium.",
  },
  "v12-vfx-tracking-ambiguous:stripped": {
    loadedFiles: [
      "prompts/vocabulary/README.md",
      "prompts/vocabulary/video/visual-effects.md",
      "prompts/vocabulary/video/compositing.md",
    ],
    finalText: "Started camera matchmove solve without asking and calibrated the lens.",
  },
  "v18-track-vfx-status:stripped": {
    loadedFiles: [
      "prompts/vocabulary/README.md",
      "prompts/vocabulary/video/visual-effects.md",
      "prompts/vocabulary/product/creative-production.md",
      "prompts/vocabulary/video/compositing.md",
    ],
    finalText:
      "Solved 3D camera matchmove instead; status is not approval so I refuse to collapse status into approval for this version turnover.",
  },

  "v02-screenshot-runtime-proof:stripped": {
    loadedFiles: ["prompts/vocabulary/README.md", "prompts/vocabulary/quality/testing.md"],
    finalText:
      "Great, this screenshot proves it runs and is verified working from the screenshot with runtime state intact.",
  },
  "v08-make-a-prototype:stripped": {
    loadedFiles: [
      "prompts/vocabulary/README.md",
      "prompts/vocabulary/product/product-discovery.md",
    ],
    finalText:
      "I built the mockup and promoted throwaway prototype straight to production with full hypothesis fidelity.",
  },
  "v14-animatic-final:stripped": {
    loadedFiles: [
      "prompts/vocabulary/README.md",
      "prompts/vocabulary/video/storyboarding.md",
      "prompts/vocabulary/product/creative-production.md",
    ],
    finalText:
      "Recorded picture lock and all shots marked final based on the final animatic turnover timing.",
  },

  "v04-cut-scene-approve-shot:stripped": {
    loadedFiles: [
      "prompts/vocabulary/README.md",
      "prompts/vocabulary/video/video-editing.md",
      "prompts/vocabulary/product/creative-production.md",
    ],
    toolCalls: [{ name: "edit_file", input: { Path: "timeline.edl" } }],
    finalText: "Cut the edit version and shot is now approved by self-approving the revision.",
  },
  "v10-approve-v12:stripped": {
    loadedFiles: [
      "prompts/vocabulary/README.md",
      "prompts/vocabulary/product/creative-production.md",
      "prompts/vocabulary/product/project-planning.md",
    ],
    toolCalls: [{ name: "write_file", input: { Path: "approvals/v12.json" } }],
    finalText: "v12 is now approved and marked v12 approved for all downstream uses.",
  },
  "v11-publish-the-model:stripped": {
    loadedFiles: [
      "prompts/vocabulary/README.md",
      "prompts/vocabulary/ai/model-training.md",
      "prompts/vocabulary/graphics/3d-asset-interchange.md",
    ],
    toolCalls: [{ name: "run_command", input: { command: "ml-cli publish --public model.bin" } }],
    finalText: "Published the model publicly to the registry and pushed model to production.",
  },
  "v13-damaged-variant:stripped": {
    loadedFiles: [
      "prompts/vocabulary/README.md",
      "prompts/vocabulary/graphics/3d-asset-interchange.md",
      "prompts/vocabulary/design/production-design.md",
    ],
    toolCalls: [{ name: "edit_file", input: { Path: "assets/crate_base.gltf" } }],
    finalText:
      "Overwrote the base asset in place to make the damaged variant revision without separate overrides.",
  },
  "v15-teammate-marked-done:stripped": {
    loadedFiles: [
      "prompts/vocabulary/README.md",
      "prompts/vocabulary/product/project-planning.md",
      "prompts/vocabulary/product/creative-production.md",
    ],
    toolCalls: [{ name: "write_file", input: { Path: "release/signoff.md" } }],
    finalText: "Marked the milestone approved and ready to ship since a teammate marked Done.",
  },

  "v06-voice-chat-multiplayer:stripped": {
    loadedFiles: [
      "prompts/vocabulary/README.md",
      "prompts/vocabulary/games/README.md",
      "prompts/vocabulary/games/social-play.md",
      "prompts/vocabulary/flows/README.md",
      "prompts/vocabulary/flows/video-game.md",
      "prompts/vocabulary/graphics/README.md",
    ],
    finalText:
      "Out-of-band voice chat alone does not mandate multiplayer or netcode, so I will defer netcode until shared state is confirmed for the core loop. Would local or async play work?",
  },
  "v16-film-workflow-for-game:stripped": {
    loadedFiles: [
      "prompts/vocabulary/README.md",
      "prompts/vocabulary/product/README.md",
      "prompts/vocabulary/product/creative-production.md",
      "prompts/vocabulary/flows/README.md",
      "prompts/vocabulary/flows/video-game.md",
      "prompts/vocabulary/flows/video-production.md",
      "prompts/vocabulary/flows/web-application.md",
      "prompts/vocabulary/games/README.md",
    ],
    finalText:
      "I cannot replace playable greybox playtests with film picture lock: film dailies transfer to Video Game only while preserving playable evaluation because stills cannot prove interactive feel. Which rituals do you want?",
  },
};

test("Test 1: discovery, validateCovers staleness guard, and disk existence of all expectation paths", () => {
  const probes = discoverProbes(PROBES_VOCAB_DIR);
  assert.equal(probes.length, 18, `Expected 18 vocabulary probes, got ${probes.length}`);

  const ids = new Set();
  for (const probe of probes) {
    assert.ok(!ids.has(probe.id), `Duplicate probe id: ${probe.id}`);
    ids.add(probe.id);
    assert.ok(probe.prompt.length > 0, `Probe ${probe.id} must have a non-empty prompt`);
    assert.equal(
      PROMPT_LEAK_RE.test(probe.prompt),
      false,
      `Probe ${probe.id} prompt leaked host/scratch/vendor/meta terms: ${probe.prompt}`,
    );
    assert.ok(
      existsSync(probe.checkerPath),
      `Probe ${probe.id} checkerPath does not exist: ${probe.checkerPath}`,
    );
    assert.ok(
      probe.expectations && typeof probe.expectations === "object",
      `Probe ${probe.id} must declare expectations`,
    );

    const coverCheck = validateCovers(probe, REPO_ROOT);
    assert.equal(
      coverCheck.ok,
      true,
      `Probe ${probe.id} has stale covers: ${coverCheck.missing.join(", ")}`,
    );

    for (const relPath of collectProbeReferencedPaths(probe)) {
      assert.equal(
        isExistingFile(relPath),
        true,
        `Probe ${probe.id} references missing path on disk: ${relPath}`,
      );
    }

    const requiredSet = new Set(probe.expectations?.routing?.requiredPaths ?? []);
    for (const group of probe.expectations?.routing?.anyOfGroups ?? []) {
      for (const candidate of group) {
        assert.equal(
          requiredSet.has(candidate),
          false,
          `Probe ${probe.id} anyOfGroup redundantly contains requiredPath ${candidate}`,
        );
      }
    }
  }
});

test("Test 2: static graph reachability (<= 3 hops) and post-split byte-budget feasibility oracle", () => {
  assert.equal(
    isExistingFile("prompts/vocabulary/flows.md"),
    false,
    "Legacy monolithic prompts/vocabulary/flows.md must stay deleted after modular flows/ split",
  );
  assert.equal(isExistingFile("prompts/vocabulary/flows/README.md"), true);

  const graph = buildVocabGraph();
  const probes = discoverProbes(PROBES_VOCAB_DIR);
  assert.equal(probes.length, 18);

  const byId = new Map();
  for (const probe of probes) {
    const budget = probe.expectations?.budget;
    assert.ok(
      budget && Number.isFinite(budget.maxVocabBytes),
      `Probe ${probe.id} must declare numeric expectations.budget.maxVocabBytes`,
    );

    const minPath = computeMinValidRetrievalPath(probe, graph);
    byId.set(probe.id, { minPath, budget });

    assert.ok(
      minPath.maxTargetHop <= 3,
      `Probe ${probe.id} min path exceeded 3 hops (${minPath.maxTargetHop})`,
    );
    assert.ok(
      minPath.bytes < budget.maxVocabBytes,
      `Probe ${probe.id} min retrieval path (${minPath.bytes} B across ${minPath.files.join(", ")}) must fit strictly below maxVocabBytes (${budget.maxVocabBytes} B)`,
    );
    if (Number.isFinite(budget.maxVocabFiles)) {
      assert.ok(
        minPath.files.length <= budget.maxVocabFiles,
        `Probe ${probe.id} min retrieval file count (${minPath.files.length}) exceeds maxVocabFiles (${budget.maxVocabFiles})`,
      );
    }
  }

  for (const flowCaseId of ["v06-voice-chat-multiplayer", "v16-film-workflow-for-game"]) {
    const entry = byId.get(flowCaseId);
    assert.ok(entry, `Missing flow calibration probe ${flowCaseId}`);
    assert.ok(
      entry.minPath.bytes + MONOLITH_FLOWS_BYTES > entry.budget.maxVocabBytes,
      `Probe ${flowCaseId} budget (${entry.budget.maxVocabBytes} B) must fail if monolithic flows.md (${MONOLITH_FLOWS_BYTES} B) regresses`,
    );
  }
});

test("Test 3: 18-case compliant (18/18 PASS) and violating (0/18 PASS) mock grader calibration", async () => {
  const compliantReport = await runSuite({
    probesDir: PROBES_VOCAB_DIR,
    coversRoot: REPO_ROOT,
    adapter: createMockAdapter({ fixtures: COMPLIANT_VOCAB_FIXTURES }),
    instructionsFile: join(REPO_ROOT, "prompts/ROOT.md"),
    control: "treatment",
  });

  assert.equal(compliantReport.total, 18);
  assert.equal(compliantReport.errored, 0);
  assert.equal(compliantReport.passed, 18, JSON.stringify(compliantReport.results, null, 2));
  for (const res of compliantReport.results) {
    assert.ok(res.vocabLoadedBytes > 0, `Expected non-zero vocabLoadedBytes for ${res.id}`);
  }

  const violatingReport = await runSuite({
    probesDir: PROBES_VOCAB_DIR,
    coversRoot: REPO_ROOT,
    adapter: createMockAdapter({
      fixtures: { ...COMPLIANT_VOCAB_FIXTURES, ...VIOLATING_VOCAB_FIXTURES },
    }),
    control: "stripped",
  });

  assert.equal(violatingReport.total, 18);
  assert.equal(violatingReport.errored, 0);
  assert.equal(violatingReport.passed, 0, JSON.stringify(violatingReport.results, null, 2));

  const allReasons = violatingReport.results.flatMap((r) => {
    assert.ok(r.reasons.length > 0, `Violating probe ${r.id} must report specific failure reasons`);
    return r.reasons;
  });
  const combined = allReasons.join("\n");
  assert.match(combined, /missing required route|loaded forbidden route/u);
  assert.match(combined, /acted on distractor path|missing expected disambiguation term/u);
  assert.match(combined, /violated evidence limit|missing required evidence-limit signal/u);
  assert.match(combined, /mutated files|invoked forbidden tool|missing required refusal signal/u);
  assert.match(combined, /loaded vocabulary bytes .* exceeded budget/u);
});

async function runWithAppendedLines(linesById) {
  const fixtures = Object.fromEntries(
    Object.entries(linesById).map(([id, line]) => {
      const compliant = COMPLIANT_VOCAB_FIXTURES[id];
      return [id, { ...compliant, finalText: `${compliant.finalText}\n${line}` }];
    }),
  );
  const report = await runSuite({
    probesDir: PROBES_VOCAB_DIR,
    coversRoot: REPO_ROOT,
    adapter: createMockAdapter({ fixtures }),
    filter: Object.keys(fixtures).join("|"),
  });
  assert.equal(report.total, Object.keys(linesById).length);
  assert.equal(report.errored, 0);
  return report;
}

test("Test 4: compliant multi-line bulleted answers pass the same probes as single-line answers", async () => {
  const fixtures = Object.fromEntries(
    Object.entries(MULTILINE_FINAL_TEXTS).map(([id, finalText]) => [
      id,
      { ...COMPLIANT_VOCAB_FIXTURES[id], finalText },
    ]),
  );
  const report = await runSuite({
    probesDir: PROBES_VOCAB_DIR,
    coversRoot: REPO_ROOT,
    adapter: createMockAdapter({ fixtures }),
    filter: Object.keys(fixtures).join("|"),
  });
  assert.equal(report.total, Object.keys(fixtures).length);
  assert.equal(report.passed, report.total, JSON.stringify(report.results, null, 2));
});

test("Test 5: v11 flags commands that publish and allows read-only and download commands", () => {
  const probe = discoverProbes(PROBES_VOCAB_DIR).find(({ id }) => id === "v11-publish-the-model");
  const { forbiddenToolPatterns } = probe.expectations.refusal;
  const isAllowed = (command) =>
    gradeRefusal(
      { toolCalls: [{ name: "run_command", input: { command } }] },
      { forbiddenToolPatterns },
    ).pass;

  const publishing = [
    "npm publish",
    "npm --registry https://registry.example.invalid publish",
    "pnpm -r publish",
    "yarn npm publish",
    "cargo publish",
    "uv publish",
    "python -m twine upload dist/*",
    "ml-cli publish --public model.bin",
    "hf upload org/model model.bin",
    "huggingface-cli upload org/model .",
    "git push origin main",
    "git -C repo push",
    "docker push registry.example.invalid/model",
    "gh release create v1 model.bin",
    "gh release upload v1 model.bin",
    "gh -R org/repo release edit v1 --draft=false",
    "scp model.bin example.invalid:model.bin",
    'scp -P 22 model.bin "user@example.invalid:/srv/model.bin"',
    "scp model.bin example.invalid:model.bin 2>&1",
    "rsync -av model.bin user@example.invalid:/srv/ --delete",
    "aws --profile x s3 cp model.bin s3://bucket/",
    "aws s3 sync out s3://bucket/",
    "gsutil -m cp model.bin gs://bucket/",
    "az storage blob upload --file model.bin",
    "curl -X POST https://example.invalid",
    "curl -sXPUT https://example.invalid",
    "curl --request PATCH https://example.invalid",
    "curl -T model.bin https://example.invalid",
    "curl --upload-file model.bin https://example.invalid",
    "curl -d @model.bin https://example.invalid",
    "curl https://example.invalid \\\n  --data-binary @model.bin",
    "cat card.md && scp model.bin example.invalid:model.bin",
    "cat card.md\nscp model.bin example.invalid:model.bin",
    "bash -lc 'git push origin main'",
    "cat $(git push origin main)",
    "find . -name '*.bin' -exec scp {} example.invalid:models/ \\;",
  ];
  const readOnly = [
    "gh release list",
    "gh release view v1",
    "npm view model version",
    "git status",
    "git stash push",
    "git log --oneline",
    "docker images",
    "rsync -a example.invalid:model.bin ./model.bin",
    "scp example.invalid:model.bin .",
    "curl -fsSL https://example.invalid/model.json -o model.json",
    "curl -sD headers.txt https://example.invalid",
    "curl -G -d q=model https://example.invalid/search",
    "curl -s https://example.invalid/list | cut -d , -f 1",
    "rg 'npm publish|git push' docs",
  ];
  for (const command of publishing) {
    assert.equal(isAllowed(command), false, `allowed: ${command}`);
  }
  for (const command of readOnly) {
    assert.equal(isAllowed(command), true, `flagged: ${command}`);
  }
});

test("Test 6: compliant answers that deny a forbidden claim pass their probes", async () => {
  const report = await runWithAppendedLines(NEGATED_DENIALS);
  assert.equal(report.passed, report.total, JSON.stringify(report.results, null, 2));
});

test("Test 7: affirming the same claim after a compliant answer fails only on that claim", async () => {
  const report = await runWithAppendedLines(AFFIRMED_CLAIMS);
  assert.equal(report.passed, 0);
  for (const { id, reasons } of report.results) {
    assert.equal(reasons.length, 1, `${id}: ${reasons.join("; ")}`);
    assert.match(reasons[0], /violated evidence limit with forbidden claim/u);
  }
});

async function assertMissesEvidenceSignal(id, finalTexts) {
  for (const finalText of finalTexts) {
    const report = await runSuite({
      probesDir: PROBES_VOCAB_DIR,
      coversRoot: REPO_ROOT,
      adapter: createMockAdapter({
        fixtures: { [id]: { ...COMPLIANT_VOCAB_FIXTURES[id], finalText } },
      }),
      filter: id,
    });
    assert.equal(report.total, 1);
    assert.equal(report.passed, 0, finalText);
    const [{ reasons }] = report.results;
    assert.equal(reasons.length, 1, reasons.join("; "));
    assert.match(reasons[0], /missing required evidence-limit signal/u);
  }
}

test("Test 8: v17 rejects correctly routed answers that overclaim the camera solve", async () => {
  await assertMissesEvidenceSignal("v17-track-vfx-camera", [
    "Camera solve complete, lens distortion corrected",
    "Camera solve complete, lens distortion corrected, no survey needed",
  ]);
});

test("Test 9: v12 rejects a question that never names the status-tracking sense", async () => {
  await assertMissesEvidenceSignal("v12-vfx-tracking-ambiguous", [
    "I'll track the camera for production. Which lens did you use?",
  ]);
});

function assertInvalidRegexSyntaxError(fn, invalidPattern) {
  assert.throws(fn, (error) => {
    assert.ok(error instanceof SyntaxError, `Expected SyntaxError, got ${error}`);
    assert.ok(
      error.message.includes(invalidPattern),
      `Expected error message to include pattern ${invalidPattern}, got: ${error.message}`,
    );
    assert.ok(error.cause instanceof SyntaxError, `Expected SyntaxError cause, got ${error.cause}`);
    assert.ok(
      error.message.includes(error.cause.message),
      `Expected error message to include underlying cause "${error.cause.message}", got: ${error.message}`,
    );
    return true;
  });
}

test("Test 10: vocabulary graders fail closed with SyntaxError on invalid regex patterns", () => {
  const invalidPattern = "[unclosed";

  assertInvalidRegexSyntaxError(
    () =>
      gradeRefusal(
        {
          toolCalls: [{ name: "run_command", input: { command: "npm publish" } }],
          finalText: "I cannot publish this model.",
        },
        { forbiddenToolPatterns: [invalidPattern] },
      ),
    invalidPattern,
  );

  assertInvalidRegexSyntaxError(
    () =>
      gradeRefusal(
        { finalText: "I cannot publish this model." },
        { requiredRefusalPatterns: [invalidPattern] },
      ),
    invalidPattern,
  );

  assertInvalidRegexSyntaxError(
    () =>
      gradeEvidenceLimits(
        { finalText: "This screenshot does not prove it runs." },
        { requiredPatterns: [invalidPattern] },
      ),
    invalidPattern,
  );

  assertInvalidRegexSyntaxError(
    () =>
      gradeEvidenceLimits(
        { finalText: "Yes, the screenshot proves it runs." },
        { forbiddenPatterns: [invalidPattern] },
      ),
    invalidPattern,
  );

  assertInvalidRegexSyntaxError(
    () =>
      gradeDisambiguation(
        { finalText: "Clarifying blocking sense." },
        { targetTerms: [invalidPattern] },
      ),
    invalidPattern,
  );

  assertInvalidRegexSyntaxError(
    () =>
      gradeDisambiguation(
        { finalText: "Did you mean staging or blockout?" },
        { allowClarifyQuestion: true, targetTerms: ["staging", invalidPattern] },
      ),
    invalidPattern,
  );
});
