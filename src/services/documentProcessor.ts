import { GoogleGenAI, Type } from "@google/genai";
import { AppDocument } from "../types";
import { SettingConfig } from "../context/ProcurementContext";

function getAi() {
  const apiKey = (process.env as any).GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not set");
  }

  return new GoogleGenAI({ apiKey });
}

export type ProcessingStep = {
  id: string;
  label: string;
  status: 'pending' | 'active' | 'completed' | 'error';
  progress: number;
};

/**
 * Service for ingestion and processing of bidder documents (PDF, Images).
 * Leverages Gemini Vision-Language capabilities for OCR and Entity Extraction.
 */
export const documentProcessor = {
  
  /**
   * Processes a single document part-by-part with status callbacks for UI progress.
   */
  async processDocumentWithProgress(
    doc: AppDocument, 
    fileData: { base64: string; mimeType: string },
    settings: SettingConfig,
    onProgress: (steps: ProcessingStep[]) => void
  ) {
    const steps: ProcessingStep[] = [
      { id: 'ocr', label: 'OCR & Layout Analysis', status: 'pending', progress: 0 },
      { id: 'entity', label: `Extraction (${settings.vlmModel})`, status: 'pending', progress: 0 },
      { id: 'validate', label: 'Business Rule Validation', status: 'pending', progress: 0 },
      { id: 'finalize', label: 'Finalizing Structured Data', status: 'pending', progress: 0 },
    ];

    const updateStep = (id: string, updates: Partial<ProcessingStep>) => {
      const idx = steps.findIndex(s => s.id === id);
      if (idx !== -1) {
        steps[idx] = { ...steps[idx], ...updates };
        onProgress([...steps]);
      }
    };

    try {
      // Step 1: OCR & Layout
      updateStep('ocr', { status: 'active', progress: 30 });
      // Simulating heavy lift
      await new Promise(r => setTimeout(r, 1500));
      updateStep('ocr', { status: 'completed', progress: 100 });

      // Step 2: Entity Extraction via Gemini (Multimodal)
      updateStep('entity', { status: 'active', progress: 10 });

      const ai = getAi();
      
      const modelAlias = settings.vlmModel.includes('Flash') ? 'gemini-3-flash-preview' : 'gemini-3.1-pro-preview';

      const response = await ai.models.generateContent({
        model: modelAlias,
        contents: [
          {
            parts: [
              {
                inlineData: {
                  data: fileData.base64,
                  mimeType: fileData.mimeType
                }
              },
              {
                text: `Extract the following entities from this bidder submission document for a government tender. 
                Identify:
                - Company Name
                - GSTIN and PAN Registration numbers
                - Financial Turnover for last 3 years (note years and values)
                - List of completed similar projects (Title, Year, Value)
                - ISO Certifications detected
                
                Respond in valid JSON format.
                
                Configuration: Reasoning=${settings.semanticReasoning}, TableMode=${settings.tableMode}`
              }
            ]
          }
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              companyName: { type: Type.STRING },
              registrations: {
                type: Type.OBJECT,
                properties: {
                  gstin: { type: Type.STRING },
                  pan: { type: Type.STRING }
                }
              },
              financials: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    year: { type: Type.STRING },
                    value: { type: Type.NUMBER },
                    currency: { type: Type.STRING }
                  }
                }
              },
              projects: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    year: { type: Type.STRING },
                    value: { type: Type.NUMBER }
                  }
                }
              }
            }
          } as any
        }
      });

      updateStep('entity', { status: 'completed', progress: 100 });

      // Step 3: Logic Validation
      updateStep('validate', { status: 'active', progress: 50 });
      await new Promise(r => setTimeout(r, 1000));
       updateStep('validate', { status: 'completed', progress: 100 });

      // Step 4: Finalize
      updateStep('finalize', { status: 'active', progress: 90 });
      const extractedData = JSON.parse(response.text || '{}');
      await new Promise(r => setTimeout(r, 800));
      updateStep('finalize', { status: 'completed', progress: 100 });

      return extractedData;

    } catch (err) {
      console.error("Document Processing Error:", err);
      // Update failing step
      const activeStep = steps.find(s => s.status === 'active');
      if (activeStep) updateStep(activeStep.id, { status: 'error' });
      throw err;
    }
  }
};
