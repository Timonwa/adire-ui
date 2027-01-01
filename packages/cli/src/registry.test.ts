import { resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const TAG_URL =
  "https://raw.githubusercontent.com/Timonwa/adire-ui/adire-ui-registry@0.10.0/packages/registry/r";
const MAIN_URL =
  "https://raw.githubusercontent.com/Timonwa/adire-ui/main/packages/registry/r";

const refs = (...tags: string[]) =>
  tags.map((tag) => ({ ref: `refs/tags/${tag}`, object: { sha: "abc" } }));

function answer(status: number, body: unknown) {
  return vi.fn(async () => new Response(JSON.stringify(body), { status }));
}

/* chooseRegistry keeps the lookup for the rest of the run, so each test loads a fresh module. */
async function load() {
  vi.resetModules();
  return import("./registry.js");
}

beforeEach(() => {
  vi.unstubAllGlobals();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("newestRelease", () => {
  it("compares versions by number, not as text", async () => {
    const { newestRelease } = await load();
    const tags = refs(
      "adire-ui-registry@0.9.0",
      "adire-ui-registry@0.10.0",
      "adire-ui-registry@0.2.5",
    );
    expect(newestRelease(tags.map((tag) => tag.ref))).toBe("0.10.0");
    expect(newestRelease(tags.map((tag) => tag.ref))).not.toBe("0.9.0");
  });

  it("orders by major, then minor, then patch", async () => {
    const { newestRelease } = await load();
    expect(
      newestRelease([
        "refs/tags/adire-ui-registry@1.0.0",
        "refs/tags/adire-ui-registry@0.99.99",
        "refs/tags/adire-ui-registry@1.0.10",
        "refs/tags/adire-ui-registry@1.0.9",
      ]),
    ).toBe("1.0.10");
  });

  it("skips prereleases and other packages' tags", async () => {
    const { newestRelease } = await load();
    expect(
      newestRelease([
        "refs/tags/adire-ui-registry@0.3.0",
        "refs/tags/adire-ui-registry@0.4.0-next.1",
        "refs/tags/adire-ui@9.0.0",
        "refs/tags/adire-ui-registry@latest",
      ]),
    ).toBe("0.3.0");
    expect(newestRelease(["refs/tags/adire-ui@9.0.0"])).toBeNull();
    expect(newestRelease([])).toBeNull();
  });
});

describe("latestRelease", () => {
  it("reads the newest adire-ui-registry tag's registry from GitHub", async () => {
    const fetch = answer(
      200,
      refs("adire-ui-registry@0.9.0", "adire-ui-registry@0.10.0"),
    );
    vi.stubGlobal("fetch", fetch);
    const { latestRelease } = await load();
    expect(await latestRelease()).toEqual({
      version: "0.10.0",
      registry: TAG_URL,
    });
    expect(String(fetch.mock.calls[0]?.at(0))).toBe(
      "https://api.github.com/repos/Timonwa/adire-ui/git/matching-refs/tags/adire-ui-registry@",
    );
  });

  it("answers null when there's no release", async () => {
    vi.stubGlobal("fetch", answer(200, []));
    const { latestRelease } = await load();
    expect(await latestRelease()).toBeNull();
  });

  it("names the rate limit and the overrides when GitHub refuses", async () => {
    vi.stubGlobal("fetch", answer(403, { message: "API rate limit exceeded" }));
    const { latestRelease, RegistryError } = await load();
    const failure = latestRelease();
    await expect(failure).rejects.toBeInstanceOf(RegistryError);
    await expect(failure).rejects.toThrow(
      /rate limit.*--registry.*ADIRE_UI_REGISTRY/,
    );
  });

  it("names the overrides when GitHub can't be reached", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new TypeError("fetch failed");
      }),
    );
    const { latestRelease } = await load();
    await expect(latestRelease()).rejects.toThrow(
      /Couldn't reach GitHub.*ADIRE_UI_REGISTRY/,
    );
  });

  it("reports another failing status by its code", async () => {
    vi.stubGlobal("fetch", answer(500, {}));
    const { latestRelease } = await load();
    await expect(latestRelease()).rejects.toThrow(/GitHub answered 500/);
  });
});

describe("chooseRegistry", () => {
  it("uses a given registry without asking GitHub", async () => {
    const fetch = answer(200, refs("adire-ui-registry@1.0.0"));
    vi.stubGlobal("fetch", fetch);
    const { chooseRegistry } = await load();
    expect(await chooseRegistry("https://example.com/r", "/app")).toBe(
      "https://example.com/r",
    );
    expect(await chooseRegistry("../r", "/app/web")).toBe(
      resolve("/app/web", "../r"),
    );
    expect(fetch).not.toHaveBeenCalled();
  });

  it("reads the newest release, looking it up once per run", async () => {
    const fetch = answer(
      200,
      refs("adire-ui-registry@0.9.0", "adire-ui-registry@0.10.0"),
    );
    vi.stubGlobal("fetch", fetch);
    const notify = vi.fn();
    const { chooseRegistry } = await load();
    expect(await chooseRegistry(undefined, "/app", notify)).toBe(TAG_URL);
    expect(await chooseRegistry(undefined, "/app", notify)).toBe(TAG_URL);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(notify).not.toHaveBeenCalled();
  });

  it("reads main and says so before the first release", async () => {
    vi.stubGlobal("fetch", answer(200, []));
    const notify = vi.fn();
    const { chooseRegistry } = await load();
    expect(await chooseRegistry(undefined, "/app", notify)).toBe(MAIN_URL);
    expect(notify).toHaveBeenCalledWith(
      expect.stringMatching(/no release yet/),
    );
  });

  it("asks again after a failed lookup", async () => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(new Response("{}", { status: 503 }))
      .mockResolvedValueOnce(
        new Response(JSON.stringify(refs("adire-ui-registry@0.2.0")), {
          status: 200,
        }),
      );
    vi.stubGlobal("fetch", fetch);
    const { chooseRegistry } = await load();
    await expect(chooseRegistry(undefined, "/app")).rejects.toThrow(/503/);
    expect(await chooseRegistry(undefined, "/app")).toContain(
      "/adire-ui-registry@0.2.0/",
    );
  });
});

describe("releaseRegistry", () => {
  it("reads an older release from its own tag when installs come from a tag", async () => {
    const { releaseRegistry } = await load();
    const older = releaseRegistry(TAG_URL, "0.9.0");
    expect(older).toBe(
      TAG_URL.replace("adire-ui-registry@0.10.0", "adire-ui-registry@0.9.0"),
    );
    expect(older).not.toContain("0.10.0");
    expect(releaseRegistry(MAIN_URL, "0.9.0")).toContain(
      "/adire-ui-registry@0.9.0/",
    );
    expect(releaseRegistry(TAG_URL, "unreleased")).toBeNull();
  });
});

describe("reading items", () => {
  const item = (name: string, ...needs: string[]) => ({
    name,
    type: "registry:ui",
    files: [],
    registryDependencies: needs.map((need) => `@adire-ui/${need}`),
  });

  /* Answers from the items after a turn, counting how many requests are open at once. */
  function serve(items: ReturnType<typeof item>[]) {
    const seen: string[] = [];
    let open = 0;
    const most = { open: 0 };
    vi.stubGlobal("fetch", async (url: string) => {
      const name = /([^/]+)\.json$/.exec(url)?.[1] ?? "";
      seen.push(name);
      most.open = Math.max(most.open, ++open);
      await new Promise((done) => setTimeout(done, 1));
      open--;
      const found = items.find((entry) => entry.name === name);
      return found
        ? new Response(JSON.stringify(found))
        : new Response("", { status: name === "broken" ? 500 : 404 });
    });
    return { seen, most };
  }

  it("fetches each item once, side by side but not all at once, dependencies first", async () => {
    const { resolveItems } = await load();
    const many = Array.from({ length: 40 }, (_, i) => item(`c${i}`, "cn"));
    const { seen, most } = serve([
      item("cn"),
      item("link", "cn"),
      item("button", "link", "cn"),
      ...many,
    ]);
    const resolved = await resolveItems("https://r.test", [
      "button",
      ...many.map(({ name }) => name),
    ]);
    expect(resolved.slice(0, 4).map(({ name }) => name)).toEqual([
      "cn",
      "link",
      "button",
      "c0",
    ]);
    expect(resolved).toHaveLength(43);
    expect(new Set(seen).size).toBe(seen.length);
    expect(most.open).toBe(16);
  });

  it("copes with items that need each other", async () => {
    const { resolveItems } = await load();
    serve([item("a", "b"), item("b", "a")]);
    const names = (await resolveItems("https://r.test", ["a"])).map(
      ({ name }) => name,
    );
    expect(names).toEqual(["b", "a"]);
  });

  it("tells an item the registry dropped from one it couldn't read", async () => {
    const { fetchItems } = await load();
    serve([item("cn")]);
    const found = await fetchItems("https://r.test", ["cn", "gone"]);
    expect(found.get("cn")?.name).toBe("cn");
    expect(found.get("gone")).toBeNull();
    await expect(
      fetchItems("https://r.test", ["cn", "broken"]),
    ).rejects.toThrow("answered 500");
  });
});

describe("suggestNames", () => {
  const NAMES = ["alert-dialog", "badge", "button", "button-group", "tag"];

  it("finds a misspelled name, or one that's part of a longer name", async () => {
    const { suggestNames } = await load();
    expect(suggestNames("buttn", NAMES)).toEqual(["button"]);
    expect(suggestNames("dialog", NAMES)).toEqual(["alert-dialog"]);
    expect(suggestNames("bagde", NAMES)).toEqual([]);
    expect(suggestNames("rug", NAMES)).toEqual([]);
  });
});
