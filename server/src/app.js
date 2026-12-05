
import cors from "cors";
import express from "express";
import { analyzeWithGemini, AiServiceError } from "./ai.js";
import {
  createValidatedAnalysis,
  InvalidModelOutputError
} from "./analysis.js";

const app = express();

const allowedOrigins = (
  process.env.CLIENT_ORIGIN || "http://localhost:5173"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    callback(new Error("Origin is not allowed."));
  }
}));

app.use(express.json({ limit: "20kb" }));

app.get("/api/health", (_request, response) => {
  response.json({
    status: "ok",
    service: "briefready-api"
  });
});

app.post("/api/analyze", async (request, response, next) => {
  const projectRequest = request.body?.request;

  if (
    typeof projectRequest !== "string" ||
    !projectRequest.trim()
  ) {
    return response.status(400).json({
      error: "Paste a project request to analyze."
    });
  }

  if (projectRequest.length > 12000) {
   return response.status(413).json({
  error: "The request is too long. The limit is 12,000 characters."
});
  }

  try {
    console.log("[BriefReady] Starting AI analysis...");

    const modelOutput = await analyzeWithGemini(
      projectRequest.trim()
    );

    console.log("[BriefReady] Gemini response received.");

    const analysis = createValidatedAnalysis(
      modelOutput,
      projectRequest.trim()
    );

    console.log("[BriefReady] Analysis validated successfully.");

    return response.json(analysis);

  } catch (error) {
    console.error("[BriefReady] Analysis failed:", error);

    if (error instanceof AiServiceError) {
      return response.status(error.status).json({
        error: error.message
      });
    }

    if (error instanceof InvalidModelOutputError) {
      return response.status(502).json({
        error: error.message
      });
    }

    return next(error);
  }
});

app.use((error, _request, response, _next) => {
  console.error("[BriefReady] SERVER ERROR:");
  console.error(error.stack || error);

  if (error instanceof SyntaxError && "body" in error) {
    return response.status(400).json({
      error: "Request body must contain valid JSON."
    });
  }

  if (error.type === "entity.too.large") {
    return response.status(413).json({
      error: "Request body is too large."
    });
  }

  return response.status(500).json({
    error: "Internal server error. Check the backend terminal."
  });
});

export default app;
