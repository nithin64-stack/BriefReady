
import { z } from "zod";

const requirementSchema = z.object({
  category: z.enum([
    "deliverable",
    "feature",
    "constraint",
    "date",
    "responsibility",
    "definition_of_done",
    "other"
  ]),
  status: z.enum(["confirmed", "unclear", "missing"]),
  text: z.string().trim().min(1).max(500),
  evidence: z.string().nullable()
});

const modelResponseSchema = z.object({
  requirements: z.array(requirementSchema).max(60),
  questions: z.array(z.object({
    question: z.string().trim().min(1).max(500),
    priority: z.enum(["high", "medium", "low"]),
    reason: z.string().trim().min(1).max(300)
  })).max(30)
});

const vaguePhrases = [
  ["as soon as possible", "As soon as possible does not define a date or delivery window."],
  ["easy to use", "Easy to use is subjective; ask which user tasks should be simple."],
  ["user-friendly", "User-friendly is subjective; clarify the users and expected tasks."],
  ["state of the art", "State of the art does not specify a measurable technical requirement."],
  ["high quality", "High quality needs acceptance criteria."],
  ["best practices", "Best practices does not name a specific standard."],
  ["modern", "Modern is subjective; ask which visual or technical qualities are expected."],
  ["simple", "Simple is subjective; clarify what should be included."],
  ["intuitive", "Intuitive is subjective; ask what user flows should feel straightforward."],
  ["scalable", "Scalable needs an expected usage level or growth target."],
  ["robust", "Robust needs specific reliability requirements."],
  ["secure", "Secure needs concrete security requirements or standards."],
  ["fast", "Fast needs a response-time or performance target."],
  ["quickly", "Quickly does not define a measurable timeline."],
  ["asap", "ASAP does not define a date or delivery window."],
  ["soon", "Soon does not define a date or delivery window."],
  ["looks great", "Looks great is subjective; clarify visual references."],
  ["professional", "Professional is subjective; ask for concrete visual criteria."]
];

export class InvalidModelOutputError extends Error {
  constructor(message) {
    super(message);
    this.name = "InvalidModelOutputError";
  }
}

function findVagueTerms(sourceText) {
  const found = [];

  for (const [phrase, reason] of vaguePhrases) {
    const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const pattern = new RegExp(
      `(^|[^\\p{L}\\p{N}])(${escaped})(?=$|[^\\p{L}\\p{N}])`,
      "iu"
    );

    const match = pattern.exec(sourceText);

    if (!match) continue;

    found.push({
      term: match[2],
      evidence: match[2],
      reason
    });
  }

  return found;
}

export function createValidatedAnalysis(modelOutput, sourceText) {
  const parsed = modelResponseSchema.safeParse(modelOutput);

  if (!parsed.success) {
    throw new InvalidModelOutputError(
      "The AI returned an unexpected response shape. Please try again."
    );
  }

  const requirements = parsed.data.requirements.map((item) => {
    if (item.status === "missing") {
      if (item.evidence !== null) {
        throw new InvalidModelOutputError(
          "Missing requirements must not contain source evidence."
        );
      }

      return item;
    }

    if (!item.evidence || !sourceText.includes(item.evidence)) {
      throw new InvalidModelOutputError(
        "The AI returned a requirement without an exact source quote."
      );
    }

    const vagueInDescription = findVagueTerms(item.text);

    if (item.status === "confirmed" && vagueInDescription.length > 0) {
      return { ...item, status: "unclear" };
    }

    return item;
  });

  const brief = {
    deliverable: [],
    feature: [],
    constraint: [],
    date: [],
    responsibility: [],
    definition_of_done: [],
    other: []
  };

  for (const item of requirements) {
    if (item.status === "confirmed") {
      // Preserve the exact original source wording.
      brief[item.category].push(item.evidence);
    }
  }

  const checklist = requirements
    .filter(
      (item) =>
        item.status === "confirmed" &&
        item.category === "deliverable"
    )
    .map((item) => ({
      label: item.evidence,
      evidence: item.evidence
    }));

  return {
    requirements,
    vagueTerms: findVagueTerms(sourceText),
    brief,
    checklist,
    questions: parsed.data.questions
  };
}
