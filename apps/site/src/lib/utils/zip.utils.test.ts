import { describe, expect, it } from "vitest";
import { zipFiles } from "@/lib/utils/zip.utils";

describe("zipFiles", () => {
  it("stores each file at its path, with a directory at the end", async () => {
    const zip = zipFiles([
      { path: "sea/light.tokens.json", content: "{}\n" },
      { path: "sea/dark.tokens.json", content: '{"a":1}\n' },
    ]);
    const bytes = new Uint8Array(await zip.arrayBuffer());
    const view = new DataView(bytes.buffer);
    const text = new TextDecoder().decode(bytes);
    expect(view.getUint32(0, true)).toBe(0x04034b50);
    expect(text).toContain("sea/light.tokens.json");
    expect(text).toContain('{"a":1}');
    /* The end record counts both files and points at the directory. */
    const end = bytes.length - 22;
    expect(view.getUint32(end, true)).toBe(0x06054b50);
    expect(view.getUint16(end + 10, true)).toBe(2);
    expect(view.getUint32(view.getUint32(end + 16, true), true)).toBe(
      0x02014b50,
    );
  });
});
