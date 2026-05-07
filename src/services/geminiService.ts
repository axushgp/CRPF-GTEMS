import { GoogleGenAI, Type } from "@google/genai";
import { Criterion, Evaluation } from "../types";
import { tenderExtractionEngine } from "./tenderExtractionEngine";

function getAi() {
  const apiKey = (process.env as any).GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not set");
  }

  return new GoogleGenAI({ apiKey });
}

/**
 * Higher-level service wrapper for AI operations.
 */
export async function extractCriteria(tenderText: string): Promise<Partial<Criterion>[]> {
  return tenderExtractionEngine.extractDetailedCriteria(tenderText);
}

const EVALUATION_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    verdict: { type: Type.STRING, description: "pass, fail, or review" },
    reason: { type: Type.STRING, description: "Detailed explanation of the verdict" },
    foundValue: { type: Type.STRING, description: "The specific value found in the document" },
    evidenceText: { type: Type.STRING, description: "The exact quote from the document serving as evidence" },
    confidence: { type: Type.NUMBER, description: "Confidence score between 0 and 1" }
  },
  required: ["verdict", "reason", "confidence"]
};

export async function evaluateBidderCriterion(
  criterion: Criterion,
  bidderDocText: string
): Promise<Partial<Evaluation>> {
  const ai = getAi();

  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: `You are a procurement evaluation officer. Evaluate if the bidder document satisfies the following criterion.
    
    Criterion:
    - Type: ${criterion.type}
    - Requirement: ${criterion.text}
    - Mandatory: ${criterion.isMandatory}
    
    Bidder Document Text:
    ${bidderDocText}
    
    Provide a verdict (pass/fail/review). If the document is unclear or scanned poorly, use 'review'. 
    Always provide the exact quote used for the decision.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: EVALUATION_SCHEMA as any
    }
  });

  try {
    return JSON.parse(response.text || "{}");
  } catch (e) {
    console.error("Failed to parse evaluation response", e);
    return { verdict: "review", reason: "AI parsing error", confidence: 0 };
  }
}
