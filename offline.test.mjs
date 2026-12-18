import { describe, expect, it, vi } from "vitest";
import { runInNewContext } from "node:vm";
import { fileURLToPath } from "node:url";
import { readFileSync } from "node:fs";
import { offlineSupport, workerSource } from "./offline-build.mjs";

function build(bundle) {
  const plugin = offlineSupport();
  plugin.configResolved({ publicDir: "" });
  const emitFile = vi.fn();
  plugin.generateBundle.handler.call({ emitFile }, {}, bundle);
  return emitFile.mock.calls[0][0].source;
}
describe("offline build", () => {
  it("includes the install manifest and both PNG icon sizes in the cache", () => {
    const plugin = offlineSupport();
    plugin.configResolved({
      publicDir: fileURLToPath(new URL("./public", import.meta.url)),
    });
    const emitFile = vi.fn();
    plugin.generateBundle.handler.call(
      { emitFile },
      {},
      { "index.html": { type: "asset", source: "<html>" } },
    );
    const source = emitFile.mock.calls[0][0].source;
    for (const file of [
      "manifest.webmanifest",
      "icon-192.png",
      "icon-512.png",
      "icon.svg",
    ])
      expect(source).toContain(file);
    const manifest = JSON.parse(
      readFileSync(
        new URL("./public/manifest.webmanifest", import.meta.url),
        "utf8",
      ),
    );
    expect(manifest.start_url).toBe("./");
    for (const size of [192, 512]) {
      const png = readFileSync(
        new URL(`./public/icon-${size}.png`, import.meta.url),
      );
      expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([
        size,
        size,
      ]);
    }
  });
  it("versions the worker from the emitted file contents and names", () => {
    const a = build({
      "assets/app-abc.js": { type: "chunk", code: "one" },
      "index.html": { type: "asset", source: "<html>" },
    });
    const b = build({
      "assets/app-abc.js": { type: "chunk", code: "two" },
      "index.html": { type: "asset", source: "<html>" },
    });
    expect(a).toContain("assets/app-abc.js");
    expect(a).toContain("index.html");
    expect(a).not.toBe(b);
    expect(a).toBe(
      build({
        "index.html": { type: "asset", source: "<html>" },
        "assets/app-abc.js": { type: "chunk", code: "one" },
      }),
    );
  });
  it("pre-caches, removes only old bakery caches, and serves offline navigations", async () => {
    const events = {},
      added = [],
      deleted = [];
    const cache = {
      addAll: async (urls) => added.push(...urls),
      match: async (url) =>
        url === "https://example.test/game/index.html"
          ? "cached page"
          : undefined,
    };
    const self = {
      registration: { scope: "https://example.test/game/" },
      addEventListener: (name, fn) => {
        events[name] = fn;
      },
      skipWaiting: vi.fn(),
      clients: { claim: vi.fn() },
    };
    const caches = {
      open: async () => cache,
      keys: async () => [
        "other",
        "unicorn-baking:https://example.test/game/:old",
        "unicorn-baking:https://example.test/other/:old",
      ],
      delete: async (key) => deleted.push(key),
    };
    runInNewContext(workerSource("new", ["index.html", "assets/app.js"]), {
      self,
      caches,
      URL,
      Response,
      fetch: async () => {
        throw Error("offline");
      },
    });
    let work;
    events.install({
      waitUntil: (p) => {
        work = p;
      },
    });
    await work;
    expect(added).toEqual([
      "https://example.test/game/index.html",
      "https://example.test/game/assets/app.js",
    ]);
    expect(self.skipWaiting).toHaveBeenCalledOnce();
    events.activate({
      waitUntil: (p) => {
        work = p;
      },
    });
    await work;
    expect(deleted).toEqual(["unicorn-baking:https://example.test/game/:old"]);
    expect(self.clients.claim).toHaveBeenCalledOnce();
    let response;
    events.fetch({
      request: {
        method: "GET",
        mode: "navigate",
        url: "https://example.test/game/",
      },
      respondWith: (p) => {
        response = p;
      },
    });
    expect(await response).toBe("cached page");
  });
  it("ignores cross-scope, non-GET and unknown requests", () => {
    const events = {};
    const self = {
      registration: { scope: "https://example.test/game/" },
      addEventListener: (name, fn) => {
        events[name] = fn;
      },
    };
    runInNewContext(workerSource("v", ["index.html"]), { self, URL });
    const respondWith = vi.fn();
    for (const request of [
      { method: "POST", url: "https://example.test/game/index.html" },
      { method: "GET", url: "https://example.test/other/index.html" },
      { method: "GET", url: "https://example.test/game/unknown" },
    ])
      events.fetch({ request, respondWith });
    expect(respondWith).not.toHaveBeenCalled();
  });
});
it("uses cached files when the preview server varies responses by request origin", async () => {
  const events = {};
  const self = {
    registration: { scope: "https://example.test/" },
    addEventListener: (name, fn) => {
      events[name] = fn;
    },
  };
  const match = vi.fn(
    async (_request, options) => options?.ignoreVary && "cached script",
  );
  const caches = { open: async () => ({ match }) };
  runInNewContext(workerSource("v", ["game.js"]), { self, caches, URL });
  let result;
  events.fetch({
    request: { method: "GET", url: "https://example.test/game.js" },
    respondWith: (p) => {
      result = p;
    },
  });
  expect(await result).toBe("cached script");
});
