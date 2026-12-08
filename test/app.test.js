// Smoke tests for the HTTP API, using only Node's built-in test runner.
// Run with: npm test   (which runs `node --test`)

const { describe, it, before, after } = require("node:test");
const assert = require("node:assert/strict");

const app = require("../app");

let server;
let baseUrl;

before(async () => {
  // Port 0 lets the OS pick a free port, so tests never collide with a
  // running dev server or with each other.
  await new Promise((resolve) => {
    server = app.listen(0, "127.0.0.1", resolve);
  });
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

describe("GET /health", () => {
  it("returns 200 with status ok", async () => {
    const res = await fetch(`${baseUrl}/health`);
    assert.equal(res.status, 200);
    assert.match(res.headers.get("content-type"), /application\/json/);

    const body = await res.json();
    assert.equal(body.status, "ok");
    assert.equal(typeof body.message, "string");
  });

  it("allows cross-origin requests", async () => {
    const res = await fetch(`${baseUrl}/health`, {
      headers: { Origin: "https://example.com" },
    });
    assert.equal(res.headers.get("access-control-allow-origin"), "*");
  });
});

describe("GET /", () => {
  it("returns the greeting", async () => {
    const res = await fetch(`${baseUrl}/`);
    assert.equal(res.status, 200);
    assert.match(await res.text(), /Hello, World!/);
  });
});

describe("unknown routes", () => {
  it("return 404", async () => {
    const res = await fetch(`${baseUrl}/definitely-not-a-route`);
    assert.equal(res.status, 404);
  });
});
