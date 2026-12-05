import test from "node:test";
import assert from "node:assert/strict";
import app from "../src/app.js";

async function withServer(run) {
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  const { port } = server.address();
  try {
    await run(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }
}

test("health endpoint reports the API as available", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/health`);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { status: "ok", service: "briefready-api" });
  });
});

test("an empty request is rejected before contacting the AI service", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ request: "  " })
    });
    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), { error: "Paste a project request to analyze." });
  });
});

test("an oversized request is rejected with a clear limit", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ request: "a".repeat(12001) })
    });
    assert.equal(response.status, 413);
    assert.deepEqual(await response.json(), { error: "The request is too long. The limit is 12,000 characters." });
  });
});

test("valid input returns a configuration error when the AI key is missing", async () => {
  const originalKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  try {
    await withServer(async (baseUrl) => {
      const response = await fetch(`${baseUrl}/api/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ request: "Please build a small site." })
      });
      assert.equal(response.status, 503);
      assert.match((await response.json()).error, /GEMINI_API_KEY/);
    });
  } finally {
    if (originalKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = originalKey;
  }
});

test("valid AI output is validated and returned as a confirmed-only brief", async () => {
  const originalKey = process.env.GEMINI_API_KEY;
  const originalFetch = globalThis.fetch;
  process.env.GEMINI_API_KEY = "test-key";
  const source = "Build a home page and include a contact form. Make it modern.";
  const modelOutput = {
    requirements: [
      { category: "deliverable", status: "confirmed", text: "A home page", evidence: "a home page" },
      { category: "feature", status: "confirmed", text: "A contact form", evidence: "a contact form" },
      { category: "constraint", status: "unclear", text: "Visual direction is vague", evidence: "modern" },
      { category: "date", status: "missing", text: "Project deadline", evidence: null }
    ],
    questions: [{ question: "What visual style do you have in mind?", priority: "medium", reason: "Modern can mean different things." }]
  };
  globalThis.fetch = async (input, options) => {
    if (String(input).startsWith("https://generativelanguage.googleapis.com/")) {
      return new Response(JSON.stringify({
        candidates: [{ content: { parts: [{ text: JSON.stringify(modelOutput) }] } }]
      }), { status: 200, headers: { "Content-Type": "application/json" } });
    }
    return originalFetch(input, options);
  };

  try {
    await withServer(async (baseUrl) => {
      const response = await fetch(`${baseUrl}/api/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ request: source })
      });
      assert.equal(response.status, 200);
      const result = await response.json();
      assert.deepEqual(result.brief.deliverable, ["a home page"]);
      assert.deepEqual(result.brief.feature, ["a contact form"]);
      assert.deepEqual(result.brief.constraint, []);
      assert.deepEqual(result.checklist, [{ label: "a home page", evidence: "a home page" }]);
      assert.equal(result.vagueTerms[0].term, "modern");
    });
  } finally {
    globalThis.fetch = originalFetch;
    if (originalKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = originalKey;
  }
});
