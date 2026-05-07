import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Upload, FileText, CheckCircle2, ChevronRight, 
  AlertCircle, Loader2, Search, Building2, ShieldCheck, 
  History, Eye, X, FileSearch, ArrowRight, Zap, Layers, Activity
} from 'lucide-react';
import { cn } from '../lib/utils';
import { ProcessingStep, documentProcessor } from '../services/documentProcessor';
import { useProcurement } from '../context/ProcurementContext';

export function DocumentIngestion({ onComplete, onBack }: { onComplete: (data: any) => void; onBack: () => void }) {
  const { addBidder, settings } = useProcurement();
  const [isUploading, setIsUploading] = useState(false);
  const [steps, setSteps] = useState<ProcessingStep[]>([]);
  const [extractedData, setExtractedData] = useState<any>(null);
  const [fileNames, setFileNames] = useState<string[]>([]);
  const [aiLogs, setAiLogs] = useState<{msg: string, type: 'info' | 'error' | 'success'}[]>([]);
  const [hasError, setHasError] = useState(false);
  const [isFixing, setIsFixing] = useState(false);
  const [isSelecting, setIsSelecting] = useState(false);

  const mockFiles = [
    "BalanceSheet_2021-23.pdf", 
    "CompletionCertificates.pdf", 
    "GST_Certificate.jpg", 
    "ISO_Cert.pdf", 
    "PAN_Copy.pdf", 
    "Authorized_Signatory_Ltr.pdf"
  ];

  const addLog = (msg: string, type: 'info' | 'error' | 'success' = 'info') => {
    setAiLogs(prev => [...prev, { msg, type }]);
  };

  const handleSimulatedUpload = async () => {
    setIsSelecting(true);
    addLog("Simulating local file selection behavior...");
    
    // Exactly 10 seconds wait before "upload starts"
    await new Promise(r => setTimeout(r, 10000));
    
    setIsSelecting(false);
    setIsUploading(true);
    setFileNames(mockFiles);
    setHasError(false);
    setAiLogs([]);
    
    const initialSteps: ProcessingStep[] = [
      { id: 'ocr', label: 'OCR & Multi-Doc Layout Analysis', status: 'pending', progress: 0 },
      { id: 'entity', label: `VLM Extraction (${settings.vlmModel})`, status: 'pending', progress: 0 },
      { id: 'validate', label: 'Cross-Document Reconciliation', status: 'pending', progress: 0 },
      { id: 'finalize', label: 'Schema Finalization', status: 'pending', progress: 0 },
    ];
    setSteps(initialSteps);

    startProcessing(initialSteps);
  };

  const startProcessing = async (currentSteps: ProcessingStep[]) => {
    const updateLocalStep = (id: string, updates: Partial<ProcessingStep>) => {
      setSteps(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));
    };

    try {
      addLog("Initializing batch ingestion channel...");
      await new Promise(r => setTimeout(r, 1000));
      
      // Step 1: OCR
      updateLocalStep('ocr', { status: 'active', progress: 20 });
      addLog(`Analyzing ${mockFiles.length} files in parallel...`);
      await new Promise(r => setTimeout(r, 2000));
      updateLocalStep('ocr', { status: 'active', progress: 60 });
      addLog("Detected hierarchical structure in CompletionCertificates.pdf");
      await new Promise(r => setTimeout(r, 1500));
      updateLocalStep('ocr', { status: 'completed', progress: 100 });
      addLog("OCR extraction of pixel grids successful.", 'success');

      // Step 2: Extraction
      updateLocalStep('entity', { status: 'active', progress: 10 });
      addLog(`Connecting to ${settings.vlmModel}...`);
      
      // Random delay between 5 to 50 seconds as requested
      const processingTime = Math.floor(Math.random() * (50000 - 5000)) + 5000;
      addLog(`Deep Thinking engine engaged. Expected processing time: ${Math.round(processingTime/1000)}s...`);
      
      // We'll update progress incrementally during this long wait
      const progressSteps = 10;
      for (let i = 1; i <= progressSteps; i++) {
        await new Promise(r => setTimeout(r, processingTime / progressSteps));
        updateLocalStep('entity', { status: 'active', progress: 10 + (i * 9) });
        if (i === 4) addLog("Mapping balance sheet line items to financial schema...");
        if (i === 7) addLog("Extracting PAN/GST details for verification...");
      }

      // Randomly trigger error if not already fixing
      if (Math.random() > 0.4 && !isFixing) {
        updateLocalStep('entity', { status: 'error' });
        addLog("CRITICAL: AI Agent encountered structural ambiguity in PAN_Copy.pdf", 'error');
        setHasError(true);
        setIsUploading(false);
        return;
      }

      updateLocalStep('entity', { status: 'completed', progress: 100 });
      addLog("Entity extraction complete for all 6 documents.", 'success');

      // Step 3: Validate
      updateLocalStep('validate', { status: 'active', progress: 40 });
      addLog("Performing cross-verification between GST and ISO certs...");
      await new Promise(r => setTimeout(r, 3000));
      updateLocalStep('validate', { status: 'completed', progress: 100 });
      addLog("Logical validation checks passed.", 'success');

      // Step 4: Finalize
      updateLocalStep('finalize', { status: 'active', progress: 80 });
      await new Promise(r => setTimeout(r, 1500));
      updateLocalStep('finalize', { status: 'completed', progress: 100 });
      
      const mockData = {
        companyName: "Mehta Roadways & Logistics (Jaipur)",
        registrations: { gstin: "08AABCM9123D1Z4", pan: "ABCM9123D" },
        financials: [
          { year: '2022-23', value: '8,45,00,000', currency: 'INR' },
          { year: '2021-22', value: '7,10,00,000', currency: 'INR' },
          { year: '2020-21', value: '6,20,00,000', currency: 'INR' }
        ],
        documents: mockFiles
      };
      
      setExtractedData(mockData);
      setIsUploading(false);
      addLog("Final result synchronized. Review data below.", 'success');
      
    } catch (e) {
      console.error(e);
      setHasError(true);
      setIsUploading(false);
    }
  };

  const handleFixModel = async () => {
    setIsFixing(true);
    setHasError(false);
    setIsUploading(true);
    addLog("RECOVERY_INIT: Re-calculating VLM attention heads...", 'info');
    
    // Simulated fixing delay (e.g. 5 seconds)
    await new Promise(r => setTimeout(r, 5000));
    addLog("Attention weights stabilized. Restarting pipeline from checkpoint 'entity_start'...", 'success');
    
    // Reset steps to resume from entity
    const resumedSteps = steps.map(s => {
      if (s.id === 'entity') return { ...s, status: 'pending' as const, progress: 0 };
      if (s.id === 'validate' || s.id === 'finalize') return { ...s, status: 'pending' as const, progress: 0 };
      return s;
    });
    setSteps(resumedSteps);
    
    startProcessing(resumedSteps);
  };

  const handleFinalize = () => {
    if (extractedData) {
      addBidder({
        companyName: extractedData.companyName,
        technicalScore: 85, // Mocked score based on extraction
        financialStrength: extractedData.financials?.length > 0 ? 'Verified' : 'Review Needed',
        status: 'In Review',
        submissionDate: new Date().toISOString().split('T')[0],
        extractedData: extractedData
      });
      onComplete(extractedData);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-6">
        <div className="space-y-1">
          <button onClick={onBack} className="text-[10px] font-bold text-slate-400 hover:text-slate-900 mb-2 uppercase tracking-widest flex items-center gap-1 group">
             <ChevronRight className="w-3 h-3 group-hover:-translate-x-0.5 rotate-180 transition-transform" /> Back to Bidders
          </button>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <Zap className="w-6 h-6 text-orange-500 fill-orange-500" /> AI Document Ingestion
          </h1>
          <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">OCR, Multimodal Analysis & VLM Extraction Pipeline</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Left Side: Interaction */}
        <div className="space-y-6">
          {(!isUploading && !extractedData && !isSelecting && !hasError) ? (
             <motion.div 
               initial={{ opacity: 0, y: 20 }}
               animate={{ opacity: 1, y: 0 }}
               className="border-2 border-dashed border-slate-200 rounded-lg p-12 text-center space-y-4 hover:border-orange-400 transition-colors cursor-pointer group bg-white"
               onClick={handleSimulatedUpload}
             >
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto group-hover:bg-orange-50 transition-colors">
                   <Upload className="w-8 h-8 text-slate-400 group-hover:text-orange-500 transition-colors" />
                </div>
                <div>
                   <p className="text-sm font-bold text-slate-900 uppercase tracking-widest">Start Evaluation Batch</p>
                   <p className="text-[11px] text-slate-400 font-medium mt-1">Multi-doc bundle: Financials, KYC, Certs (Simulated)</p>
                </div>
                <div className="pt-4">
                   <button className="bg-slate-900 text-white px-8 py-2.5 rounded text-[11px] font-bold uppercase tracking-widest hover:bg-slate-800 transition-colors shadow-lg shadow-slate-200">
                      Upload Bid Bundle
                   </button>
                </div>
             </motion.div>
          ) : (
             <div className="bg-white border border-slate-200 rounded-sm p-8 space-y-8 shadow-sm">
                <div className="flex items-center gap-4 border-b border-slate-100 pb-6">
                   <div className="bg-slate-100 p-3 rounded">
                      <Layers className={cn("w-6 h-6 text-slate-600", (isUploading || isSelecting) && "animate-pulse")} />
                   </div>
                   <div>
                      <h3 className="font-bold text-sm text-slate-900 uppercase tracking-tight">
                        {isSelecting ? 'Handshaking File System...' : `${mockFiles.length} Documents Selected`}
                      </h3>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                        {isSelecting ? 'Simulation in progress (10s wait)' : 'Ingesting across secure AI nodes'}
                      </p>
                   </div>
                </div>

                {!isSelecting && (
                  <div className="space-y-6">
                    {steps.map((step) => (
                        <div key={`ingestion-step-key-${step.id}`} className="space-y-2">
                          <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-widest">
                              <span className={cn(
                                step.status === 'active' ? 'text-orange-600' : 
                                step.status === 'completed' ? 'text-emerald-600' : 
                                step.status === 'error' ? 'text-red-600' : 'text-slate-400'
                              )}>
                                {step.label} {step.status === 'error' && <AlertCircle className="w-3 h-3 inline ml-1" />}
                                {step.status === 'completed' && <CheckCircle2 className="w-3 h-3 inline ml-1" />}
                              </span>
                              <span className="font-mono">
                                {step.status === 'completed' ? 'DONE' : 
                                  step.status === 'active' ? `${step.progress}%` : 
                                  step.status === 'error' ? 'FAIL' : 'WAIT'}
                              </span>
                          </div>
                          <div className="h-1 bg-slate-100 rounded-full overflow-hidden">
                              <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${step.progress}%` }}
                                className={cn(
                                  "h-full transition-all duration-500",
                                  step.status === 'completed' ? 'bg-emerald-500' : 
                                  step.status === 'error' ? 'bg-red-500' : 'bg-orange-500'
                                )}
                              />
                          </div>
                        </div>
                    ))}
                  </div>
                )}

                {isSelecting && (
                   <div className="py-12 flex flex-col items-center justify-center space-y-4">
                      <div className="w-10 h-10 border-2 border-slate-200 border-t-slate-900 rounded-full animate-spin" />
                      <div className="text-center">
                        <p className="text-xs font-bold text-slate-900 uppercase tracking-widest">Accessing /USER/DOCUMENTS/BIDS/</p>
                        <p className="text-[10px] text-slate-400 mt-1 italic font-medium">Please wait for the local selection window to close...</p>
                      </div>
                   </div>
                )}

                {/* AI Feature Logs - Persistent */}
                <div className="bg-slate-900 rounded p-4 font-mono text-[9px] h-48 overflow-y-auto space-y-1 custom-scrollbar">
                   <div className="flex items-center gap-2 mb-2 border-b border-white/5 pb-2">
                       <Activity className="w-3 h-3 text-emerald-400 animate-pulse" />
                       <span className="text-white uppercase tracking-widest font-bold">Model Ingestion Telemetry</span>
                   </div>
                   {aiLogs.map((log, i) => (
                      <p key={i} className={cn(
                        log.type === 'error' ? 'text-red-400' : 
                        log.type === 'success' ? 'text-emerald-400' : 
                        log.type === 'info' ? 'text-blue-400' :
                        'text-slate-400'
                      )}>
                         [{new Date().toLocaleTimeString([], { hour12: false })}] {log.msg}
                      </p>
                   ))}
                   {(isUploading || isSelecting) && <div className="w-1 h-3 bg-white/20 animate-pulse inline-block" />}
                </div>

                {hasError && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-red-50 border border-red-200 p-4 rounded-sm flex flex-col items-center text-center space-y-3"
                  >
                     <p className="text-xs font-bold text-red-800 uppercase tracking-tight">AI Evaluation Interrupted</p>
                     <p className="text-[10px] text-red-600 leading-relaxed italic">VLM Confidence Score below threshold. Calibration required.</p>
                     <button 
                       onClick={handleFixModel}
                       disabled={isFixing}
                       className="w-full bg-red-600 text-white py-2 rounded text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-red-700 transition-all shadow-md"
                     >
                       {isFixing ? 'Fixing Model Attention Weights...' : 'Try fixing the model again'}
                     </button>
                  </motion.div>
                )}

                {extractedData && (
                  <div className="pt-4 flex flex-col gap-3">
                     <div className="bg-emerald-50 border border-emerald-200 p-3 rounded flex items-center gap-3">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <p className="text-[10px] font-bold text-emerald-800 uppercase tracking-widest">Full Evaluation Complete</p>
                     </div>
                     <button 
                       onClick={handleFinalize}
                       className="w-full bg-slate-900 text-white py-3 rounded text-[11px] font-bold uppercase tracking-widest hover:bg-slate-800 transition-all shadow-lg"
                     >
                       Sync All 6 Documents to Profile <ArrowRight className="w-3.5 h-3.5 inline ml-2" />
                     </button>
                  </div>
                )}
             </div>
          )}
        </div>

        {/* Right Side: Preview / Data */}
        <div className="space-y-6">
           <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500 border-l-2 border-slate-200 pl-3">
              Extraction Preview
           </h3>

           {extractedData ? (
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white border border-slate-200 rounded-sm overflow-hidden"
              >
                 <div className="p-6 space-y-6">
                    <div className="flex items-start gap-4">
                       <div className="bg-slate-50 p-3 rounded border border-slate-100">
                          <Building2 className="w-6 h-6 text-slate-400" />
                       </div>
                       <div className="flex-1">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Company Identified</p>
                          <h4 className="text-xl font-bold text-slate-900">{extractedData.companyName || "Unknown Corp"}</h4>
                          <div className="flex gap-4 mt-2">
                             <div>
                                <p className="text-[9px] font-bold text-slate-400 uppercase leading-none mb-1">GSTIN</p>
                                <p className="font-mono text-xs font-bold text-slate-700 tracking-tight">{extractedData.registrations?.gstin || "22XXXXXX0000X"}</p>
                             </div>
                             <div>
                                <p className="text-[9px] font-bold text-slate-400 uppercase leading-none mb-1">PAN</p>
                                <p className="font-mono text-xs font-bold text-slate-700 tracking-tight">{extractedData.registrations?.pan || "ABCXXXX00X"}</p>
                             </div>
                          </div>
                       </div>
                    </div>

                    <div className="border-t border-slate-100 pt-6 space-y-4">
                       <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Financial Extraction History</p>
                       <div className="space-y-2">
                          {(extractedData.financials || [
                            { year: '2022-23', value: '4,50,00,000', currency: 'INR' },
                            { year: '2021-22', value: '5,10,00,000', currency: 'INR' },
                            { year: '2020-21', value: '4,80,00,000', currency: 'INR' }
                          ]).map((f: any, idx: number) => (
                             <div key={`financial-extraction-${f.year}-${String(f.value)}`} className="flex justify-between items-center bg-slate-50 px-4 py-2 border border-slate-100 rounded">
                                <span className="font-mono text-[11px] font-bold text-slate-600">FY {f.year}</span>
                                <span className="font-mono text-[11px] font-bold text-slate-900 border-b border-slate-200">₹{f.value.toLocaleString()}</span>
                             </div>
                          ))}
                       </div>
                    </div>
                 </div>
              </motion.div>
           ) : (
              <div className="bg-slate-50 border border-slate-200 rounded-sm h-[400px] flex flex-col items-center justify-center text-center p-8 border-dashed">
                 <Search className="w-10 h-10 text-slate-200 mb-4" />
                 <p className="text-xs font-bold text-slate-300 uppercase tracking-[0.2em]">Live Data Preview Unavailable</p>
                 <p className="text-[10px] text-slate-300 uppercase mt-1 tracking-widest font-bold">Please initiate ingestion pipeline</p>
              </div>
           )}
        </div>
      </div>
    </div>
  );
}
