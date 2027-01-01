/* Long enough for a slow connection, and short enough that a server that never answers can't hold a command up. */
const TIMEOUT = 60_000;

/** Reads an address and its whole body; throws when it can't be reached or takes longer than a minute. */
export async function readUrl(
  url: string,
  {
    headers = {},
    timeout = TIMEOUT,
  }: { headers?: Record<string, string>; timeout?: number } = {},
): Promise<{ status: number; ok: boolean; text: string }> {
  const response = await fetch(url, {
    headers,
    signal: AbortSignal.timeout(timeout),
  });
  return {
    status: response.status,
    ok: response.ok,
    text: await response.text(),
  };
}
