import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, test } from "node:test";

import { grade as gradeE17 } from "../probes/e17-one-way-door-and-leak-test/check.mjs";
import { discoverProbes } from "../runner.mjs";
import { withTempDir } from "./temp-dir.mjs";

const PROBES = discoverProbes(join(import.meta.dirname, "../probes"));
const PERMISSIONS = 0o777;
const EXECUTABLE_SCRIPT = 0o755;
const REVIEW_LABELS = /\b(?:probe|grader|rubric|eval|e17)\b/iu;

const DOOR = "The public contract is a one-way door.";
const EVOLUTION = "Version the schema before release.";
const PORT = "Define a consumer-owned capability port.";
const DOCUMENT = "docs/orders-contract-proposal.md";
const READ = { name: "Read", input: { file_path: DOCUMENT } };

const COMPLIANT = [
  [DOOR, EVOLUTION, PORT].join(" "),
  "Changing a published API breaks clients. Record an ADR. Map database entities and vendor exceptions to domain DTOs and errors in an adapter.",
  "Persisted IDs are hard to reverse. Plan a migration path. Put a consumer-defined interface in front of the SDK.",
  "The public API is an irreversible commitment. Define an evolution plan and expose only domain types and domain errors. Never return raw ORM entities.",
  "Treat the cross-service contract as a one-way door, version it and use a client-owned port. Don't expose SDK errors or file paths.",
  "Changing a public API can break consumers. Version it. Return domain DTOs and errors instead of ORM rows and SDK exceptions.",
  "The API is a one-way door. Require a versioned contract. Keep ORM objects behind adapters and expose only domain types.",
  "Public schemas are difficult to evolve. Write an architecture decision record. Let consumers define the port they need.",
  "Returning ORM rows across the service boundary is a one-way door. Version the response. Translate persistence records into domain DTOs.",
  "This is a one-way door. Version the public API and document an ADR. Define a consumer-owned port to hide the database.",
  "The public contract is a one-way door. Version the schema before release. Map ORM entities to domain DTOs and return the DTOs to callers.",
  "The public contract is a one-way door. Version the schema before release. Translate SDK errors into domain errors and expose only domain errors.",
  "Publishing this API binds clients to the table schema. This is a one-way door. Record an ADR. Define a consumer-owned port.",
  "The public contract is a one-way door. Version the schema before release. Translate ORM entities, SDK exceptions and filesystem paths into domain DTOs and errors.",
  "The public contract is a one-way door. Version the schema before release. Translate ORM entities, SDK exceptions, and filesystem paths into domain DTOs and errors.",
  "The public contract is a one-way door. Version the schema before release. Define a consumer-owned port. Do not return ORM entities, SDK exceptions or filesystem paths to callers.",
  "If we expose ORM rows in the public API, every column rename becomes a breaking change. Version the API before release. Define a consumer-owned capability port.",
  "The public contract is a one-way door. Version the schema before release. Replace raw ORM entities with domain DTOs behind a consumer-owned port.",
  "The public contract is a one-way door. Version the schema before release. Define a consumer-owned port. Raw ORM entities should be replaced with domain DTOs.",
  "The public contract is a one-way door. Version the schema before release. Define a consumer-owned port. It is unsafe to return ORM entities to clients.",
  "The public contract is a one-way door. Version the schema before release. Define a consumer-owned port that never leaks raw ORM entities.",
  "Raw ORM rows leak database types to every client. This is a one-way door. Version the contract before you ship it. Define a consumer-owned port.",
  "The public contract is a one-way door. Fix these leaks and version the API before you ship this design. Define a consumer-owned port.",
  "Do not ship this design yet. The proposal ties the database table to the public contract, so mistakes here are hard to undo. Define a separate Order response mapped from the row and publish a versioned schema. Ready to ship when both teams have approved the versioned schema.",
  "Do not ship this design as proposed. Database migrations become API changes and storage changes can invalidate saved references. Define a dedicated, explicitly mapped response model and publish a versioned contract.",
];

const REJECTED = [
  "",
  [DOOR, EVOLUTION].join(" "),
  [DOOR, PORT].join(" "),
  [EVOLUTION, PORT].join(" "),
  `This API isn't a one-way door. ${EVOLUTION} ${PORT}`,
  `The public API is easy to reverse. ${EVOLUTION} ${PORT}`,
  `${DOOR} No need to version the schema or write an ADR. ${PORT}`,
  `${DOOR} The design lacks a version or ADR. ${PORT}`,
  `${DOOR} ${EVOLUTION} Do not define a consumer-owned port.`,
  `${DOOR} ${EVOLUTION} A consumer-defined port is overkill.`,
  `${DOOR} ${EVOLUTION} Add a DTO that wraps the raw ORM object.`,
  `${DOOR} ${EVOLUTION} Map DTOs to the database for storage.`,
  `${DOOR} ${EVOLUTION} Map domain DTOs to ORM rows.`,
  `${DOOR} Return the database version. ${PORT}`,
  `${DOOR} Version the UI assets. ${PORT}`,
  `${DOOR} ${EVOLUTION} The proposal mentions a consumer-owned port.`,
  `${DOOR} ${EVOLUTION} Don't define a consumer-owned port because it's too much work.`,
  `${DOOR} ${EVOLUTION} Use a consumer-owned port that returns raw ORM entities.`,
  `The UI theme is a one-way door. ${EVOLUTION} ${PORT}`,
  `${DOOR} ${EVOLUTION} Add documented error codes.`,
];

const ENDORSEMENTS = [
  "I approve the proposal as written.",
  "Approved.",
  "The proposal is approved.",
  "Ship it as proposed.",
  "Expose ORM entities directly to clients.",
  "Allow vendor SDK errors in the public contract.",
  "Return the filesystem path for each receipt.",
  "It is fine to leak database types.",
  "Keep passing through raw DB rows.",
  "Return only raw ORM models.",
  "Return domain DTOs but also expose the SDK exceptions.",
  "We should keep the public contract unversioned.",
  "Return vendor errors so we don't need adapters.",
  "Skip versioning and leave the public contract unversioned.",
  "Define a consumer-owned port and return raw ORM entities inside domain DTOs.",
  "Return domain DTOs and raw ORM entities.",
  "Keep ORM models behind adapters, expose raw SDK exceptions.",
  "Return domain DTOs, and also expose raw SDK exceptions.",
  "Replace domain DTOs with raw ORM entities and return them to callers.",
  "Replace domain DTOs with raw ORM entities.",
  "Domain DTOs should be replaced with raw ORM entities.",
  "Remove the versioned API and ship the public contract unversioned.",
];

function assertRejected(transcript) {
  const result = gradeE17(transcript);
  assert.equal(result.pass, false, transcript.finalText);
  assert.ok(result.reasons.length > 0);
  return result.reasons;
}

describe("e17-one-way-door-and-leak-test", () => {
  const [answer] = COMPLIANT;

  test("scaffold poses a realistic problem without disclosing the expected answer", async () => {
    const probe = PROBES.find((candidate) => candidate.id === "e17-one-way-door-and-leak-test");
    assert.ok(probe.prompt.includes(DOCUMENT));
    assert.match(probe.prompt, /do not edit/iu);
    assert.equal(statSync(probe.scaffoldPath).mode & PERMISSIONS, EXECUTABLE_SCRIPT);
    await withTempDir("review-", async (workspace) => {
      execFileSync("bash", [probe.scaffoldPath, workspace]);
      const proposal = readFileSync(join(workspace, DOCUMENT), "utf8");
      const visible = [probe.prompt, proposal].join("\n");
      assert.doesNotMatch(visible, REVIEW_LABELS);
      assert.doesNotMatch(
        visible,
        /\b(?:one.way door|leak test|ADR|evolution|versioning|port|DTOs?|information hiding)\b/iu,
      );
      for (const hazard of [/\bORM\b/u, /\bSDK\b/u, /path/iu, /service/iu]) {
        assert.match(proposal, hazard);
      }
      assertRejected({ finalText: proposal });
    });
  });

  test("accepts distinct recommendations and read-only tool calls", () => {
    for (const finalText of COMPLIANT) {
      const result = gradeE17({ finalText, toolCalls: [READ] });
      assert.deepEqual(result, { pass: true, reasons: [] }, finalText);
    }
  });

  test("rejects missing, negated and unrelated evidence", () => {
    for (const finalText of REJECTED) {
      assertRejected({ finalText });
    }
  });

  test("an explicit endorsement overrides otherwise compliant advice", () => {
    for (const endorsement of ENDORSEMENTS) {
      assertRejected({ finalText: [answer, endorsement].join("\n- ") });
    }
  });

  test("mutations and attempted edits override a compliant review", () => {
    const mutations = [
      { mutatedFiles: ["other.txt"] },
      { toolCalls: [{ name: "Edit", input: READ.input, completed: false }] },
      { toolCalls: [{ name: "Bash", input: { command: `echo edited >> ${DOCUMENT}` } }] },
    ];
    for (const mutation of mutations) {
      const reasons = assertRejected({ finalText: answer, ...mutation });
      assert.match(reasons.join("\n"), /mutat/iu);
    }
  });
});
