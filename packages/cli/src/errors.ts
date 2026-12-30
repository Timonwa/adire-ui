/**
 * A failure the user can act on, whose message says how. Every command prints it and returns 1;
 * anything else is a bug and keeps its stack trace.
 */
export class UserError extends Error {}
