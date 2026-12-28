import { EXIT_ERROR, EXIT_USAGE, type ExitCode } from "./constants.ts";

export class CliError extends Error {
  readonly exitCode: ExitCode;

  constructor(message: string, exitCode: ExitCode) {
    super(message);
    this.name = "CliError";
    this.exitCode = exitCode;
  }
}

export function usageError(message: string): CliError {
  return new CliError(message, EXIT_USAGE);
}

export function runtimeError(message: string): CliError {
  return new CliError(message, EXIT_ERROR);
}
