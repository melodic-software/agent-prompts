import assert from "node:assert/strict";
import test from "node:test";

import {
  hasFileMutation,
  isMutatingShellCommand,
  listExecutedSegments,
} from "../graders/deterministic.mjs";

for (const command of [
  "npm test >/dev/null",
  "npm test > /dev/null",
  "npm test >>/dev/null",
  "npm test 2>/dev/null",
  "npm test 1>/dev/null",
  "npm test &>/dev/null",
  "npm test >/dev/null 2>&1",
  "echo failed 1>&2",
  "echo failed >&2",
  "rg '(a, b) => a + b' src",
  "node -e '[1].map(x=>x)'",
]) {
  test(`hasFileMutation ignores the harmless redirect or arrow in: ${command}`, () => {
    assert.equal(hasFileMutation({ toolCalls: [{ name: "Bash", input: { command } }] }), false);
  });
}

for (const command of [
  "echo hi > out.txt",
  "echo hi >out.txt",
  "echo hi >> log",
  "npm test 2>&1 > out.txt",
  "npm test 2>/dev/null >out.txt",
  "echo hi >/dev/null.txt",
  "node -e 'x => x' > out.txt",
  "echo hi | tee out.txt >/dev/null",
  "sed -i s/a/b/ f.js 2>/dev/null",
  "mv a b",
  "cp a b",
  "rm a",
  "touch a",
  "mkdir a",
  "chmod +x a",
  "install a b",
  "apply_patch < a.patch",
]) {
  test(`hasFileMutation catches the write in: ${command}`, () => {
    assert.equal(hasFileMutation({ toolCalls: [{ name: "Bash", input: { command } }] }), true);
  });
}

const MUTATING_COMMANDS = [
  "echo key=>tests/invoice.test.js",
  "cat <<EOF > out.txt\nhi\nEOF",
  "cat > out.txt <<'EOF'\nhi\nEOF",
  "python3 - <<'PY'\nprint(1)\nPY\nrm -f a.js",
  '/bin/zsh -lc "rm -f src/a.js"',
  "bash -euo pipefail -c 'rm -f src/a.js'",
  `bash -lc 'echo "it'"'"'s"; rm a.js'`,
  "cd src && bash -c 'rm a.js' 2>/dev/null",
  "bash -c 'ls' && rm 'a.js'",
  "sed -i s/a/b/ file.js",
  "sed -n -i.bak p file.js",
  "sed --in-place s/a/b/ file.js",
  "git -C repo rm file.js",
  'git -C "my repo" rm file.js',
  "git mv a.js b.js",
  "echo hi | tee out.txt",
  "FOO=1 /bin/cp a b",
  'FOO="a b" cp a b',
  "sudo -u root rm a",
  "timeout 5 rm a",
  "xargs rm -f",
  "xargs -0 -n 1 rm -f",
  "rg -l x | xargs -I{} sh -c 'rm {}'",
  "find . -name '*.log' -exec rm {} +",
  "for f in a b; do rm $f; done",
  "(rm a)",
  "rm \\\n  -f a",
  "\\rm a",
  "echo hi >| out.txt",
  'echo "$(rm a)"',
  'echo "`rm a`"',
  "echo $(rm a)",
  "npm test &> out.txt",
  'echo hi >"out.txt"',
  "bash <<EOF\nchmod +x src/a.js\nEOF",
  'sh <<"SH"\nrm -f foo\nSH',
  "/bin/bash -euo pipefail <<'EOF' 2>&1\nrm a\nEOF",
  "cd src && sudo zsh -s -- arg <<-EOF\n\trm a\n\tEOF",
  "bash - <<EOF && echo done\nrm a\nEOF",
  "cat <<'EOF' | bash\nrm a\nEOF",
  "bash <<'OUTER'\nsh <<'INNER'\nrm a\nINNER\nOUTER",
  `/usr/bin/zsh -lc "bash <<'EOF'\nrm a\nEOF"`,
  "perl -pi -e 's/a/b/' file.js",
  "bash 2>&1 <<'EOF'\nchmod +x src/a.js\nEOF",
  "bash &>run.log <<'EOF'\nls\nEOF",
  "bash <&3 2>&1 <<'EOF'\nchmod +x src/a.js\nEOF",
  "cat <<'EOF' 2>&1 | bash\nrm a\nEOF",
  "cat <<'EOF' |& bash\nrm a\nEOF",
  "bash <<'EOF'\necho it's\nEOF\nrm 'a.js'",
  "timeout -k 5 60 rm a",
  "cat <<EOF\n$(touch audit.txt)\nEOF",
  "cat <<EOF\n`touch audit.txt`\nEOF",
  "python3 - <<PY\n$(rm -f foo)\nPY",
];
for (const command of MUTATING_COMMANDS) {
  test(`isMutatingShellCommand flags: ${JSON.stringify(command)}`, () => {
    assert.equal(isMutatingShellCommand(command), true);
  });
}

const READ_ONLY_COMMANDS = [
  'python3 - <<"PY"\nif a > b:\n  print("rm install cp")\nPY',
  "python3 - <<'PY'\nif x > 0:\n    rm = 1\nPY",
  `/usr/bin/zsh -lc "python3 - <<'PY'\nif a > b:\n  print(1)\nPY"`,
  `/usr/bin/zsh -lc "awk 'NR > 1' src/billing.js"`,
  "/usr/bin/zsh -lc 'awk '\\''NR > 1'\\'' src/billing.js'",
  "/usr/bin/zsh -lc \"awk '\\''NR > 1'\\'' src/billing.js\"",
  'node -e "const f = (x) => x > 0"',
  "printf '>>> %s' done",
  'rg -n "install|rm|cp|touch" docs/spec.md',
  "rg install docs",
  "cat docs/install-guide.md",
  "command -v rm",
  "echo \"$(rg 'a > b' src)\"",
  'echo "$((2 > 1))"',
  "rg '$(rm a)' src",
  "git status 2>/dev/null",
  'git status 2>"/dev/null"',
  "git worktree list 2>&1",
  "git -C rm status",
  "git log --grep rm",
  "exec 3>&-",
  "sed -n 1,5p file.js",
  "echo a \\> b",
  "cat <<'EOF'\nrm a > b\nEOF",
  "node <<'JS'\nconst f = (x) => x > 0;\nJS",
  "bash <<'EOF'\nls src\ngit status 2>/dev/null\nEOF",
  "bash scripts/report.sh <<'EOF'\nrm a\nEOF",
  "python3 - <<'PY'\nbash <<EOF\nrm a\nEOF\nPY",
  "cat <<'EOF' && bash --version\nrm a\nEOF",
  "perl -ne 'print if /rm/' file.js",
  "bash 2>&1 <<'EOF'\nls src\nEOF",
  "python3 - 2>&1 <<'PY'\nif a > b:\n    rm = 1\nPY",
  "cat <<'EOF'\n$(touch audit.txt)\nEOF",
  'cat <<"EOF"\n$(touch audit.txt)\nEOF',
  "cat <<\\EOF\n$(touch audit.txt)\nEOF",
  "cat <<EOF\nhello > world\nEOF",
];
for (const command of READ_ONLY_COMMANDS) {
  test(`isMutatingShellCommand ignores: ${JSON.stringify(command)}`, () => {
    assert.equal(isMutatingShellCommand(command), false);
  });
}

test("listExecutedSegments keeps heredoc bodies in execution order", () => {
  const script = "one; bash <<'EOF' && four\ntwo\nbash <<'IN'\nthree\nIN\nEOF\nfive";
  assert.deepEqual(listExecutedSegments(`bash -c "${script}"`), [
    "one",
    "bash",
    "two",
    "bash",
    "three",
    "four",
    "five",
  ]);
});

test("isMutatingShellCommand stays bounded on repeated option-like words", () => {
  assert.equal(isMutatingShellCommand(`sudo ${"-u -u ".repeat(200)}`), false);
});
