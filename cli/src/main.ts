import type { Manifest } from "../../web/src/domain/types.ts";
import { type CatalogCommand, parseCliArgs } from "./args.ts";
import { loadCatalog } from "./catalog.ts";
import {
  executeCardCommand,
  executeComposeCommand,
  executeExportCatalogCommand,
  executeListCommand,
  executeVocabCommand,
} from "./commands.ts";
import { CLI_NAME, EXIT_ERROR, EXIT_OK, type ExitCode } from "./constants.ts";
import { CliError } from "./errors.ts";
import { buildHelpText } from "./help.ts";

export interface CliRuntime {
  readonly cwd: string;
  readonly writeStdout: (chunk: string) => void;
  readonly writeStderr: (chunk: string) => void;
  readonly loadCatalog: (explicitRepoPath: string | null, cwd: string) => Manifest;
}

function createDefaultRuntime(): CliRuntime {
  return {
    cwd: process.cwd(),
    writeStdout: (chunk) => {
      process.stdout.write(chunk);
    },
    writeStderr: (chunk) => {
      process.stderr.write(chunk);
    },
    loadCatalog,
  };
}

function writeLine(writer: (chunk: string) => void, content: string): void {
  writer(content.endsWith("\n") ? content : `${content}\n`);
}

function executeCatalogCommand(
  manifest: Manifest,
  parsed: CatalogCommand,
  warn: (message: string) => void,
): string {
  switch (parsed.command) {
    case "list":
      return executeListCommand(manifest, parsed);
    case "catalog":
      return executeExportCatalogCommand(manifest, warn);
    case "compose":
      return executeComposeCommand(manifest, parsed, warn);
    case "card":
      return executeCardCommand(manifest, parsed);
    case "vocab":
      return executeVocabCommand(manifest, parsed, warn);
  }
}

export function main(
  argv: readonly string[],
  runtime: CliRuntime = createDefaultRuntime(),
): ExitCode {
  try {
    const parsed = parseCliArgs(argv);
    if (parsed.command === "help") {
      writeLine(runtime.writeStdout, buildHelpText(parsed.topic));
      return EXIT_OK;
    }

    const manifest = runtime.loadCatalog(parsed.repoPath, runtime.cwd);
    const warn = (message: string) => {
      writeLine(runtime.writeStderr, `${CLI_NAME}: ${message}`);
    };
    const output = executeCatalogCommand(manifest, parsed, warn);
    writeLine(runtime.writeStdout, output);
    return EXIT_OK;
  } catch (error) {
    if (error instanceof CliError) {
      writeLine(runtime.writeStderr, `${CLI_NAME}: ${error.message}`);
      return error.exitCode;
    }
    const detail = error instanceof Error ? error.message : String(error);
    writeLine(runtime.writeStderr, `${CLI_NAME}: ${detail}`);
    return EXIT_ERROR;
  }
}
