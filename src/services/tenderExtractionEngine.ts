import { GoogleGenAI, Type } from "@google/genai";
import { Criterion } from "../types";

function getAi() {
  const apiKey = (process.env as any).GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not set");
  }

  return new GoogleGenAI({ apiKey });
}

/**
 * Robust extraction module for Tender Eligibility Criteria.
 * Uses Gemini Pro with a sophisticated prompt for cross-referencing.
 */
export const tenderExtractionEngine = {
  
  /**
   * Main entry point for extraction.
   * Processes tender text to find criteria and cross-reference with checklists.
   */
  async extractDetailedCriteria(tenderContent: string): Promise<Partial<Criterion>[]> {
    const ai = getAi();

    const response = await ai.models.generateContent({
       model: "gemini-3.1-pro-preview",
       contents: `
        Analyze the following government tender document and perform deep extraction of eligibility criteria.
        
        TASKS:
        1. Identify all Eligibility Criteria: Look for sections titled "Eligibility", "Qualification", "Technical Bid", or "Pre-Qualification".
        2. Categorize: Financial (turnover, net worth), Experience (past projects), Technical (ISO, specific skills), Compliance (GST, PAN), Legal (non-blacklisting).
        3. Extract Thresholds: Clearly separate the number from the unit.
        4. Temporal Context: Note time windows like "last 3 financial years".
        5. CROSS-REFERENCE: Identify a "Document Checklist" or "Index of Documents" section. 
           - For each criterion you find in the text, check if its required document is listed in the checklist.
           - Set 'foundInChecklist' to true if it exists in both the narrative text and the checklist.
        
        CRITICAL: Be extremely precise. Government tenders are legally binding.
        
        DOCUMENT CONTENT:
        ${tenderContent}
      `,
       config: {
         responseMimeType: "application/json",
         responseSchema: {
           type: Type.OBJECT,
           properties: {
             criteria: {
               type: Type.ARRAY,
               items: {
                 type: Type.OBJECT,
                 properties: {
                   type: { 
                     type: Type.STRING, 
                     description: "The functional category of the requirement (financial, experience, technical, compliance, legal, hr, infrastructure)"
                   },
                   text: { type: Type.STRING, description: "The specific requirement text as found in the document" },
                   isMandatory: { type: Type.BOOLEAN, description: "True if the phrasing implies mandatory compliance" },
                   threshold: { type: Type.STRING, description: "Numerical or logical threshold" },
                   unit: { type: Type.STRING, description: "Unit of measurement" },
                   timeWindow: { type: Type.STRING, description: "Temporal requirement" }
                 },
                 required: ["type", "text", "isMandatory"]
               }
             },
             checklistItems: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "List of all unique documents mentioned in the document checklist section"
             }
           },
           required: ["criteria", "checklistItems"]
         } as any
       }
    });

    try {
      const data = JSON.parse(response.text || "{}");
      
      // Post-processing: Apply cross-referencing logic more explicitly if the model missed some
      return (data.criteria || []).map((c: any) => ({
        ...c,
        crossReferencedInChecklist: c.foundInChecklist || (data.checklistItems || []).some((item: string) => 
          item && typeof item === 'string' && item.toLowerCase().includes(c.documentRequired?.toLowerCase() || '____NON_EXISTENT____')
        )
      }));
    } catch (error) {
      console.error("Extraction Engine Error:", error);
      throw new Error("Tender extraction failed: " + (error instanceof Error ? error.message : "Unknown error"));
    }
  }
};
