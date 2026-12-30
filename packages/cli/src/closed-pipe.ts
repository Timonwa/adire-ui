/** Lets a command finish when what it's piped to stops reading, as `head` does; any other error still throws. */
export function ignoreClosedPipe(stream: {
  on(event: "error", listener: (error: NodeJS.ErrnoException) => void): unknown;
}): void {
  stream.on("error", (error) => {
    /* EOF is how Windows can report the same closed pipe, and ENOTCONN macOS when another program opened it. */
    if (!["EPIPE", "EOF", "ENOTCONN"].includes(error.code ?? "")) throw error;
  });
}
