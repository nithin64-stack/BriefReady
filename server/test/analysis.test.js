import test from "node:test";
import assert from "node:assert/strict";
import { createValidatedAnalysis, InvalidModelOutputError } from "../src/analysis.js";

test("brief and checklist contain only confirmed source quotes", () => {
  const source = "Build a home page and include a contact form. Make it modern.";
  const output = {
    requirements: [
      { category: "deliverable", status: "confirmed", text: "A home page", evidence: "a home page" },
      { category: "feature", status: "confirmed", text: "A contact form", evidence: "a contact form" },
      { category: "constraint", status: "unclear", text: "Visual direction is vague", evidence: "modern" },
      { category: "date", status: "missing", text: "Project deadline", evidence: null }
    ],
    questions: [{ question: "What visual style do you have in mind?", priority: "medium", reason: "Modern can mean different things." }]
  };

  const result = createValidatedAnalysis(output, source);
  assert.deepEqual(result.brief.deliverable, ["a home page"]);
  assert.deepEqual(result.brief.feature, ["a contact form"]);
  assert.deepEqual(result.brief.constraint, []);
  assert.deepEqual(result.checklist, [{ label: "a home page", evidence: "a home page" }]);
  assert.equal(result.vagueTerms[0].term, "modern");
});

test("rejects evidence that is not an exact source substring", () => {
  const output = {
    requirements: [{ category: "feature", status: "confirmed", text: "Checkout", evidence: "online checkout" }],
    questions: []
  };

  assert.throws(
    () => createValidatedAnalysis(output, "Build a product page."),
    InvalidModelOutputError
  );
});

test("rejects fabricated evidence attached to a missing requirement", () => {
  const output = {
    requirements: [{ category: "date", status: "missing", text: "Deadline", evidence: "next week" }],
    questions: []
  };

  assert.throws(
    () => createValidatedAnalysis(output, "Build a product page."),
    InvalidModelOutputError
  );
});

test("rejects invalid structured model responses", () => {
  assert.throws(
    () => createValidatedAnalysis({ requirements: "not-an-array", questions: [] }, "Build a page."),
    InvalidModelOutputError
  );
});
