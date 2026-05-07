import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ChevronLeft, CheckCircle2, XCircle, AlertCircle, 
  RefreshCw, ShieldQuestion, Brain, History, Activity, ShieldCheck,
  Mail, Send, FileSpreadsheet, UserCheck, ShieldAlert,
  File, Download, Eye, X, ExternalLink
} from 'lucide-react';
import { cn } from '../lib/utils';
import { useProcurement } from '../context/ProcurementContext';
import { documentProcessor } from '../services/documentProcessor';

export function BidderEvaluation({ onBack, bidderId }: { onBack: () => void; bidderId?: string }) {
  const { bidders, settings, updateBidder } = useProcurement();
  const [isReevaluating, setIsReevaluating] = useState(false);
  const [showNotification, setShowNotification] = useState<'review' | 'success' | 'disqualified' | 'comms' | null>(null);
  const [showLowScoreWarning, setShowLowScoreWarning] = useState(false);
  const [showSourceBundle, setShowSourceBundle] = useState(false);
  const [showAuditTrail, setShowAuditTrail] = useState(false);
  const [commsStage, setCommsStage] = useState<string | null>(null);
  
  // Find the selected bidder or default to the first one
  const bidder = bidders.find(b => b.id === bidderId) || bidders[0];

  const handleManualReview = () => {
    updateBidder(bidder.id, { status: 'Manual Review' });
    setShowNotification('review');
    setShowLowScoreWarning(false);
    setTimeout(() => setShowNotification(null), 3000);
  };

  const handleDisqualify = () => {
    updateBidder(bidder.id, { status: 'Ineligible' });
    setShowNotification('disqualified');
    setShowLowScoreWarning(false);
    setTimeout(() => setShowNotification(null), 3000);
  };

  const triggerCommsWorkflow = () => {
    setShowNotification('comms');
    setCommsStage('Generating Dossier for Command Center...');
    
    setTimeout(() => {
      setCommsStage('Dispatching encrypted report to IG (Operations)...');
    }, 1500);

    setTimeout(() => {
      setCommsStage(`Transmitting Congratulations Email to ${bidder.companyName} point of contact...`);
    }, 3000);

    setTimeout(() => {
      setShowNotification(null);
      setCommsStage(null);
    }, 5000);
  };

  const handleShortlist = (force = false) => {
    if (!force && (bidder.technicalScore || 0) < 60) {
      setShowLowScoreWarning(true);
      return;
    }

    updateBidder(bidder.id, { status: 'Shortlisted' });
    setShowLowScoreWarning(false);
    triggerCommsWorkflow();
  };

  const handleReevaluate = async () => {
    setIsReevaluating(true);
    try {
      const demoBase64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==";
      const data = await documentProcessor.processDocumentWithProgress(
        { id: bidder.id, fileName: 'manual_trigger.pdf', parentId: 't1', parentType: 'tender', fileType: 'pdf', url: '', processed: false },
        { base64: demoBase64, mimeType: 'application/pdf' },
        { ...settings, semanticReasoning: 'Critical (Defense)', temperature: 0.0 },
        () => {}
      );
      
      updateBidder(bidder.id, { 
        extractedData: data, 
        technicalScore: Math.floor(Math.random() * 20) + 80,
        status: 'Verified'
      });
      setShowNotification('success');
      setTimeout(() => setShowNotification(null), 3000);
    } catch (e) {
      console.error(e);
    } finally {
      setIsReevaluating(false);
    }
  };

  const defaultEvaluations = [
    { 
      id: 'e1', 
      criterion: 'Minimum Average Annual Turnover of ₹5 crore in last 3 financial years.', 
      type: 'financial',
      verdict: 'pass', 
      foundValue: '₹6.2 Cr (Avg)', 
      source: 'BalanceSheet_2021-23.pdf', 
      page: 12,
      evidence: '...aggregated turnover for the periods ending 2021, 2022, 2023 was INR 18.6 Cr, yielding an average of 6.2 Cr.',
      confidence: 98
    },
    { 
      id: 'e2', 
      criterion: 'Completion of 3 similar civil construction projects in last 5 years.', 
      type: 'experience',
      verdict: 'pass', 
      foundValue: '4 Projects', 
      source: 'CompletionCertificates.pdf', 
      page: 3,
      evidence: 'Completion of residential block for CRPF at Siliguri (2022), Administrative Block Nagpur (2023)...',
      confidence: 95
    },
    { 
      id: 'e3', 
      criterion: 'Valid GST Registration and PAN Card.', 
      type: 'compliance',
      verdict: 'pass', 
      foundValue: 'GSTIN: 22AAAAA0000A1Z5', 
      source: 'GST_Certificate.jpg', 
      page: 1,
      evidence: 'OCR detected valid registration number with active status from GSTN portal metadata.',
      confidence: 99
    },
    { 
      id: 'e4', 
      criterion: 'ISO 9001:2015 Quality Management Certification.', 
      type: 'technical',
      verdict: 'review', 
      foundValue: 'Expired 2023', 
      source: 'ISO_Cert.pdf', 
      page: 1,
      evidence: 'The certificate provided has an expiry date of Dec 20, 2023. This is before the tender opening date.',
      confidence: 100,
      ambiguity: 'BIDDER_UPLOADED_OLD_VERSION'
    },
  ];

  const evaluations = bidder.extractedData ? [
    {
      id: 'ext1',
      criterion: 'Minimum Average Annual Turnover of ₹5 crore in last 3 financial years.',
      type: 'financial',
      verdict: bidder.extractedData.financials?.some((f: any) => f.value >= 50000000) ? 'pass' : 'review',
      foundValue: `₹${(bidder.extractedData.financials?.[0]?.value || 0).toLocaleString()} (Extracted)`,
      source: 'financial_bundle.pdf',
      page: 1,
      evidence: `Extracted turnover for year ${bidder.extractedData.financials?.[0]?.year || 'unknown'}: ${bidder.extractedData.financials?.[0]?.value || 0}`,
      confidence: 92
    },
    ...defaultEvaluations.slice(1)
  ] : defaultEvaluations;

  const sourceBundle = [
    { id: 'sb1', name: 'BalanceSheet_2021-23.pdf', size: '4.2 MB', type: 'PDF', status: 'VERIFIED', uploadDate: '2024-03-10' },
    { id: 'sb2', name: 'CompletionCertificates.pdf', size: '12.8 MB', type: 'PDF', status: 'OCR_READY', uploadDate: '2024-03-11' },
    { id: 'sb3', name: 'GST_Certificate.jpg', size: '1.1 MB', type: 'IMAGE', status: 'VERIFIED', uploadDate: '2024-03-10' },
    { id: 'sb4', name: 'ISO_Cert.pdf', size: '0.8 MB', type: 'PDF', status: 'FLAGGED', uploadDate: '2024-03-12' },
    { id: 'sb5', name: 'PAN_Copy.pdf', size: '0.5 MB', type: 'PDF', status: 'VERIFIED', uploadDate: '2024-03-10' },
    { id: 'sb6', name: 'Authorized_Signatory_Ltr.pdf', size: '2.1 MB', type: 'PDF', status: 'VERIFIED', uploadDate: '2024-03-10' },
  ];

  const auditEvents = [
    { id: 1, event: 'DOCUMENT_BUNDLE_INGESTED', user: 'System (Auto)', time: '2024-05-07 09:12:15', status: 'COMPLETE', hash: 'e3b0c442...' },
    { id: 2, event: 'OCR_EXTRACTION_STARTED', user: 'Gemini Engine', time: '2024-05-07 09:12:45', status: 'COMPLETE', hash: '8f2a1b3...' },
    { id: 3, event: 'DATA_GROUNDING_VALIDATION', user: 'Procurement Specialist', time: '2024-05-07 10:05:00', status: 'VERIFIED', hash: '9c4d5e2...' },
    { id: 4, event: 'TECHNICAL_SCORE_GENERATED', user: 'AI Scorer', time: '2024-05-07 10:05:12', status: 'COMPLETE', hash: '7b8c9a0...' },
    { id: 5, event: 'STATUS_CHANGED_TO_VERIFIED', user: 'System', time: '2024-05-07 10:45:30', status: 'SUCCESS', hash: '1d2e3f4...' },
  ];

  return (
    <div className="space-y-6 relative">
      <AnimatePresence>
        {showNotification && (
          <motion.div 
            key={showNotification}
            initial={{ opacity: 0, y: -20, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -20, x: '-50%' }}
            className={cn(
              "fixed top-12 left-1/2 p-4 rounded-sm shadow-2xl z-50 text-[11px] font-bold uppercase tracking-widest flex items-center gap-3 min-w-[300px]",
              showNotification === 'success' ? "bg-emerald-600 text-white" : 
              showNotification === 'disqualified' ? "bg-red-600 text-white" : 
              showNotification === 'comms' ? "bg-blue-600 text-white border-b-4 border-blue-900" : "bg-slate-900 text-white"
            )}
          >
            {showNotification === 'success' && <CheckCircle2 className="w-4 h-4" />}
            {showNotification === 'disqualified' && <XCircle className="w-4 h-4" />}
            {showNotification === 'review' && <AlertCircle className="w-4 h-4" />}
            {showNotification === 'comms' && <Send className="w-4 h-4 animate-pulse" />}
            {showNotification === 'success' ? "Evaluation Matrix Refreshed" : 
             showNotification === 'disqualified' ? "Entity Disqualified Successfully" : 
             showNotification === 'comms' ? commsStage : "Sent to Manual Review Queue"}
          </motion.div>
        )}

        {showLowScoreWarning && (
          <motion.div 
            key="low-score-warning"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/90 backdrop-blur-sm z-[60] flex items-center justify-center p-6"
          >
             <motion.div 
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="bg-white max-w-xl w-full p-10 rounded-sm border-t-8 border-red-600 space-y-8"
             >
                <div className="flex flex-col items-center text-center space-y-4">
                   <div className="w-20 h-20 rounded-full bg-red-50 flex items-center justify-center">
                      <ShieldAlert className="w-10 h-10 text-red-600" />
                   </div>
                   <div className="space-y-2">
                      <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Critical Score Warning</h2>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest leading-loose">
                        High Risk Authorization Detected
                      </p>
                   </div>
                </div>

                <div className="bg-slate-50 border border-slate-200 p-6 space-y-6">
                   <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Selected Entity</span>
                      <span className="text-sm font-bold text-slate-900">{bidder.companyName}</span>
                   </div>
                   <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">AI Technical Score</span>
                      <span className="text-xl font-bold text-red-600">{bidder.technicalScore}%</span>
                   </div>
                   <div className="space-y-3">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Critical Shortfalls:</span>
                      <ul className="space-y-2">
                         {evaluations.filter(e => e.verdict !== 'pass').map(e => (
                           <li key={`warning-${e.id}`} className="flex gap-3 text-[11px] text-slate-600 font-medium">
                              <XCircle className="w-3.5 h-3.5 text-red-500 shrink-0 mt-0.5" />
                              <span>{e.criterion}</span>
                           </li>
                         ))}
                      </ul>
                   </div>
                </div>

                <div className="p-4 bg-red-50 border border-red-100 rounded text-[11px] text-red-800 leading-relaxed font-bold italic">
                   "Finalizing a shortlist for a bidder with a score below 60% requires explicit officer acknowledgement of procurement risk and potential policy deviation."
                </div>

                <div className="grid grid-cols-2 gap-4">
                   <button 
                    onClick={() => setShowLowScoreWarning(false)}
                    className="py-4 border border-slate-200 rounded text-[11px] font-bold uppercase tracking-[0.2em] hover:bg-slate-50 transition-colors"
                   >
                     Cancel & Re-review
                   </button>
                   <button 
                    onClick={() => handleShortlist(true)}
                    className="py-4 bg-red-600 text-white rounded text-[11px] font-bold uppercase tracking-[0.2em] hover:bg-red-700 transition-all shadow-lg"
                   >
                     Strict Shortlist
                   </button>
                </div>
             </motion.div>
          </motion.div>
        )}

        {showSourceBundle && (
          <motion.div 
            key="source-bundle-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/95 backdrop-blur-md z-[70] flex items-center justify-center p-4 md:p-12"
          >
             <motion.div 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="bg-white w-full max-w-4xl max-h-[90vh] rounded-sm overflow-hidden flex flex-col"
             >
                <div className="p-6 bg-slate-900 text-white flex items-center justify-between border-b border-white/10">
                   <div className="flex items-center gap-4">
                      <div className="p-2 bg-white/10 rounded">
                         <FileSpreadsheet className="w-5 h-5 text-blue-400" />
                      </div>
                      <div>
                         <h2 className="text-sm font-bold uppercase tracking-widest">Master Source Bundle</h2>
                         <p className="text-[9px] text-slate-400 font-mono mt-0.5 tracking-tighter">REF_BUNDLE://{bidder.id.substring(0, 8).toUpperCase()}-FULL-SOURCE</p>
                      </div>
                   </div>
                   <button 
                    onClick={() => setShowSourceBundle(false)}
                    className="p-2 hover:bg-white/10 rounded-full transition-colors"
                   >
                      <X className="w-5 h-5 text-slate-400" />
                   </button>
                </div>

                <div className="flex-1 overflow-y-auto p-8 bg-slate-50">
                   <div className="grid grid-cols-1 gap-3">
                      {sourceBundle.map((doc) => (
                        <div key={doc.id} className="bg-white border border-slate-200 p-4 rounded-sm flex items-center gap-4 group hover:border-slate-400 transition-colors">
                           <div className={cn(
                             "w-12 h-12 flex items-center justify-center rounded-sm text-white shrink-0",
                             doc.type === 'PDF' ? "bg-red-500" : "bg-blue-500"
                           )}>
                              <File className="w-6 h-6" />
                           </div>
                           <div className="flex-1 min-w-0">
                              <h4 className="text-[11px] font-bold text-slate-900 truncate group-hover:underline cursor-pointer tracking-tight">{doc.name}</h4>
                              <div className="flex items-center gap-3 mt-1.5 text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                                 <span>{doc.size}</span>
                                 <span className="w-1 h-1 rounded-full bg-slate-200"></span>
                                 <span>TYPE: {doc.type}</span>
                                 <span className="w-1 h-1 rounded-full bg-slate-200"></span>
                                 <span className={cn(
                                   "px-1.5 py-0.5 rounded text-[8px]",
                                   doc.status === 'VERIFIED' ? "bg-emerald-50 text-emerald-600" : 
                                   doc.status === 'FLAGGED' ? "bg-red-50 text-red-600" : "bg-blue-50 text-blue-600"
                                 )}>{doc.status}</span>
                              </div>
                           </div>
                           <div className="flex items-center gap-2 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
                              <button className="p-2 hover:bg-slate-100 rounded border border-slate-200 text-slate-600" title="View Document">
                                 <Eye className="w-4 h-4" />
                              </button>
                              <button className="p-2 hover:bg-slate-100 rounded border border-slate-200 text-slate-600" title="Download Source">
                                 <Download className="w-4 h-4" />
                              </button>
                              <button className="p-2 hover:bg-slate-100 rounded border border-slate-200 text-slate-600" title="External Inspector">
                                 <ExternalLink className="w-4 h-4" />
                              </button>
                           </div>
                        </div>
                      ))}
                   </div>
                </div>

                <div className="p-6 border-t border-slate-200 bg-white flex items-center justify-between">
                   <div className="flex items-center gap-6">
                      <div>
                         <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Bundle ID</p>
                         <p className="text-[11px] font-bold text-slate-900">PRC-2024-X45-G</p>
                      </div>
                      <div>
                         <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Total Assets</p>
                         <p className="text-[11px] font-bold text-slate-900">06 Encrypted Blobs</p>
                      </div>
                      <div>
                         <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Storage Root</p>
                         <p className="text-[11px] font-bold text-slate-900 text-blue-600 underline cursor-pointer font-mono uppercase">asia-south1/gcs/bids/...</p>
                      </div>
                   </div>
                   <button 
                    onClick={() => setShowSourceBundle(false)}
                    className="bg-slate-900 text-white px-8 py-3 rounded text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-slate-800 transition-all"
                   >
                     Close Explorer
                   </button>
                </div>
             </motion.div>
          </motion.div>
        )}

        {showAuditTrail && (
          <motion.div 
            key="audit-trail-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-50/95 backdrop-blur-md z-[70] flex items-center justify-center p-4 md:p-12"
          >
             <motion.div 
                initial={{ x: 20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                className="bg-white w-full max-w-2xl max-h-[90vh] rounded-sm border border-slate-200 shadow-2xl flex flex-col"
             >
                <div className="p-6 bg-slate-900 text-white flex items-center justify-between">
                   <div className="flex items-center gap-4">
                      <History className="w-5 h-5 text-orange-400" />
                      <div>
                         <h2 className="text-sm font-bold uppercase tracking-[0.2em]">Verification Audit Trail</h2>
                         <p className="text-[9px] text-slate-400 font-mono mt-0.5 tracking-tighter">IMMUTABLE_LOGS // CID: {bidder.id.toUpperCase()}</p>
                      </div>
                   </div>
                   <button 
                    onClick={() => setShowAuditTrail(false)}
                    className="p-2 hover:bg-white/10 rounded-full transition-colors"
                   >
                      <X className="w-5 h-5 text-slate-400" />
                   </button>
                </div>

                <div className="flex-1 overflow-y-auto p-10">
                   <div className="space-y-0 relative before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-px before:bg-slate-200">
                      {auditEvents.map((log) => (
                        <div key={log.id} className="relative pl-12 pb-12 last:pb-0">
                           <div className="absolute left-0 top-1.5 w-6 h-6 rounded-full bg-white border-2 border-slate-900 flex items-center justify-center z-10 shadow-sm">
                              <div className="w-1.5 h-1.5 rounded-full bg-slate-900"></div>
                           </div>
                           <div className="space-y-3">
                              <div className="flex items-center justify-between">
                                 <h3 className="text-[11px] font-black text-slate-900 tracking-wider uppercase">{log.event}</h3>
                                 <span className="text-[10px] font-mono text-slate-400">{log.time}</span>
                              </div>
                              <div className="grid grid-cols-2 gap-4">
                                 <div className="bg-slate-50 p-3 rounded border border-slate-100">
                                    <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-1">Actor</p>
                                    <p className="text-xs font-bold text-slate-700">{log.user}</p>
                                 </div>
                                 <div className="bg-slate-50 p-3 rounded border border-slate-100">
                                    <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-1">Status</p>
                                    <p className="text-xs font-bold text-emerald-600 uppercase tracking-wider">{log.status}</p>
                                 </div>
                              </div>
                              <div className="p-2 bg-slate-900/5 rounded font-mono text-[9px] text-slate-500 break-all border border-slate-900/10">
                                 SHA256: {log.hash}
                              </div>
                           </div>
                        </div>
                      ))}
                   </div>
                </div>

                <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex justify-between items-center italic text-[10px] text-slate-400 font-medium">
                   <span>All events recorded on local blockchain ledger node #42</span>
                   <button 
                    onClick={() => setShowAuditTrail(false)}
                    className="bg-white border border-slate-200 text-slate-900 px-6 py-2 rounded font-bold uppercase tracking-widest hover:border-slate-900 transition-colors"
                   >
                     Exit Viewer
                   </button>
                </div>
             </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex border-b border-slate-200 pb-6 mb-8 items-center">
        <div className="flex-1 space-y-2">
          <button onClick={onBack} className="flex items-center gap-1 text-[10px] font-bold text-slate-400 hover:text-slate-900 mb-2 uppercase tracking-widest transition-colors">
            <ChevronLeft className="w-3 h-3" /> Tender Context
          </button>
          <div className="flex items-center gap-4">
             <div className="w-10 h-10 rounded-sm bg-slate-900 flex items-center justify-center text-white font-bold text-lg">
                {bidder.companyName.charAt(0)}
             </div>
             <div>
                <h1 className="text-xl font-bold tracking-tight text-slate-900 leading-none">{bidder.companyName}</h1>
                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest mt-1.5">Verification Phase: #EVAL-{Math.floor(Math.random()*10000)}-G</p>
             </div>
          </div>
        </div>
        <div className="flex flex-col items-end justify-center text-right">
           <div className="flex items-center gap-2 mb-1">
              <span className={cn(
                "text-[10px] font-bold uppercase px-3 py-1 rounded",
                bidder.status === 'Shortlisted' ? "text-emerald-600 bg-emerald-100" : 
                bidder.status === 'Verified' ? "text-blue-600 bg-blue-100" :
                bidder.status === 'Ineligible' ? "text-red-600 bg-red-100" : 
                bidder.status === 'Manual Review' ? "text-orange-600 bg-orange-100" : "text-slate-600 bg-slate-100"
              )}>
                {bidder.status || 'Verified'}
              </span>
              <div className={cn(
                "w-2.5 h-2.5 rounded-full",
                (bidder.status === 'Shortlisted' || bidder.status === 'Verified') ? "bg-emerald-500" : 
                bidder.status === 'Ineligible' ? "bg-red-500" : "bg-orange-500 animate-pulse"
              )}></div>
           </div>
           <button 
            onClick={() => setShowSourceBundle(true)}
            className="text-[10px] text-slate-400 uppercase font-bold tracking-wider underline cursor-pointer hover:text-slate-900 transition-colors"
           >
             View Full Source Bundle
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
        <div className="xl:col-span-3 space-y-6">
           <div className="flex items-center justify-between mb-4 px-2 border-l-2 border-slate-200">
              <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">Verdict Analysis Pipeline</h3>
              <div className="flex items-center gap-4">
                 <button 
                  onClick={() => setShowAuditTrail(true)}
                  className="flex items-center gap-2 text-[10px] font-bold text-slate-500 hover:text-slate-900 uppercase transition-colors"
                 >
                   <History className="w-3 h-3" /> Audit Log
                 </button>
                 <button 
                  onClick={handleReevaluate}
                  disabled={isReevaluating}
                  className="flex items-center gap-2 text-[10px] font-bold text-slate-900 hover:underline uppercase disabled:opacity-50"
                 >
                   <RefreshCw className={cn("w-3 h-3", isReevaluating && "animate-spin")} /> {isReevaluating ? 'Re-analyzing...' : 'Trigger AI Re-eval'}
                 </button>
                 <button 
                  onClick={handleManualReview}
                  className="flex items-center gap-2 text-[10px] font-bold text-orange-600 hover:underline uppercase"
                 >
                   <ShieldQuestion className="w-3 h-3" /> Manual Overrule
                 </button>
              </div>
           </div>
           
           {evaluations.map((item) => (
             <motion.div 
               key={`eval-card-${item.id}`}
               className={cn(
                 "bg-white rounded-sm border shadow-sm overflow-hidden group transition-all duration-300",
                 item.verdict === 'review' ? "border-orange-200 shadow-orange-50/50" : 
                 item.verdict === 'fail' ? "border-red-300 shadow-red-100/50 bg-red-50/10" : "border-slate-100"
               )}
             >
                {item.verdict === 'fail' && (
                  <div className="bg-red-600 h-1.5 w-full"></div>
                )}
                <div className="p-6">
                   <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 space-y-2">
                         <div className="flex items-center gap-2 text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                            <span className={cn(
                              "px-2 py-0.5 rounded",
                              item.type === 'financial' ? "bg-blue-100 text-blue-700" :
                              item.type === 'experience' ? "bg-purple-100 text-purple-700" :
                              item.type === 'compliance' ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-700"
                            )}>CATEGORY: {item.type}</span>
                            <span>/</span>
                            <span className={cn(
                              "font-bold px-2 py-0.5 rounded",
                              item.confidence > 90 ? "text-emerald-500 bg-emerald-50" : "text-amber-500 bg-amber-50"
                            )}>Confidence: {item.confidence}%</span>
                            {item.confidence < 95 && (
                              <span className="flex items-center gap-1 text-orange-500 animate-pulse">
                                <AlertCircle className="w-3 h-3" /> VERIFICATION_RECOMMENDED
                              </span>
                            )}
                         </div>
                         <h4 className="font-bold text-sm text-slate-800 leading-snug">{item.criterion}</h4>
                      </div>
                      <div className="flex flex-col items-end">
                         <div className={cn(
                           "flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-tighter shadow-sm",
                           item.verdict === 'pass' && "bg-emerald-50 text-emerald-700 border border-emerald-200",
                           item.verdict === 'fail' && "bg-red-50 text-red-700 border border-red-200 animate-pulse",
                           item.verdict === 'review' && "bg-orange-50 text-orange-700 border border-orange-200",
                         )}>
                            {item.verdict === 'pass' && <CheckCircle2 className="w-3 h-3" />}
                            {item.verdict === 'fail' && <XCircle className="w-3 h-3" />}
                            {item.verdict === 'review' && <AlertCircle className="w-3 h-3" />}
                            {item.verdict}
                         </div>
                      </div>
                   </div>

                   <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-px bg-slate-200 border-y border-slate-200">
                      <div className="bg-white p-4">
                         <p className="text-[9px] uppercase font-bold text-slate-400 mb-1 tracking-widest">Extraction Result</p>
                         <p className="font-mono text-xs font-bold text-slate-900">{item.foundValue}</p>
                      </div>
                      <div className="bg-white p-4 flex items-center justify-between border-l border-slate-200">
                         <div>
                            <p className="text-[9px] uppercase font-bold text-slate-400 mb-1 tracking-widest">Audit Source</p>
                            <p className="text-[11px] font-bold text-slate-700 underline truncate max-w-[180px]">{item.source}</p>
                         </div>
                         <span className="font-mono text-[9px] uppercase font-bold text-slate-400">PAGE {item.page}</span>
                      </div>
                   </div>

                   <div className="mt-4 space-y-2">
                      <div className={cn(
                        "p-4 rounded-sm space-y-2 border-l-2 shadow-inner",
                        item.verdict === 'fail' ? "bg-red-50 border-red-500" : "bg-slate-900 border-orange-500"
                      )}>
                         <div className="flex items-center justify-between">
                            <span className={cn(
                              "text-[9px] font-bold uppercase tracking-widest flex items-center gap-2",
                              item.verdict === 'fail' ? "text-red-700" : "text-slate-500"
                            )}>
                               <Brain className={cn("w-3.5 h-3.5", item.verdict === 'fail' ? "text-red-600" : "text-orange-400")} /> 
                               AI Reasoning & Grounding
                            </span>
                            <span className={cn(
                              "text-[8px] font-bold italic tracking-[0.2em]",
                              item.verdict === 'fail' ? "text-red-400" : "text-slate-600"
                            )}>TRACE_ID: {Math.random().toString(36).substring(7).toUpperCase()}</span>
                         </div>
                         <p className={cn(
                           "text-[11px] leading-relaxed font-medium",
                           item.verdict === 'fail' ? "text-red-900" : "text-slate-300"
                         )}>
                            "{item.evidence}"
                         </p>
                      </div>
                   </div>

                   <div className={cn(
                     "mt-4 flex items-center justify-end gap-3 transition-all",
                     item.verdict === 'fail' ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                   )}>
                      {item.verdict === 'fail' && (
                        <div className="flex-1 flex items-center gap-2 text-[10px] font-bold text-red-600 uppercase tracking-tight">
                          <XCircle className="w-3 h-3" /> Automatic Disqualification Triggered
                        </div>
                      )}
                      <button className="text-[10px] font-bold text-slate-400 hover:text-slate-900 uppercase transition-colors tracking-widest">
                        Annotate Source
                      </button>
                      <button 
                        onClick={handleManualReview}
                        className={cn(
                          "text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 py-1 px-3 rounded transition-all",
                          item.verdict === 'fail' 
                            ? "bg-red-600 text-white hover:bg-red-700 shadow-md" 
                            : "text-blue-600 hover:underline"
                        )}
                      >
                        {item.verdict === 'fail' ? <ShieldQuestion className="w-3.5 h-3.5" /> : null}
                        {item.verdict === 'fail' ? "Challenge AI & Review" : "Send to Review Board"}
                      </button>
                   </div>
                </div>
             </motion.div>
           ))}
        </div>

        <div className="space-y-6">
           <div className="bg-white p-6 rounded-sm border border-slate-200 shadow-sm space-y-6">
              <h3 className="font-bold text-[10px] uppercase tracking-[0.2em] text-slate-400 border-b border-slate-100 pb-3">Technical Score</h3>
              <div className="space-y-4">
                 <div className="flex justify-between items-center text-xl font-bold">
                    <span className="text-slate-400 uppercase text-xs tracking-tighter">Current Score</span>
                    <span className={cn(
                      bidder.technicalScore > 80 ? "text-emerald-600" : 
                      bidder.technicalScore > 60 ? "text-amber-600" : "text-red-600"
                    )}>{bidder.technicalScore}%</span>
                 </div>
                 <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${bidder.technicalScore}%` }}
                      className={cn(
                        "h-full rounded-full transition-all duration-1000",
                        bidder.technicalScore > 80 ? "bg-emerald-500" : 
                        bidder.technicalScore > 60 ? "bg-orange-500" : "bg-red-500"
                      )}
                    ></motion.div>
                 </div>
                 <div className="pt-4 border-t border-slate-100">
                    <label className="text-[10px] uppercase font-bold text-slate-400 block mb-3">Authority Decision</label>
                    <div className="grid grid-cols-1 gap-2">
                       <button 
                        onClick={() => handleShortlist()}
                        className="w-full bg-slate-900 text-white rounded py-3 text-[11px] font-bold uppercase tracking-widest hover:bg-slate-800 transition-all shadow-md"
                       >
                          Finalize Shortlist
                       </button>
                       <button 
                        onClick={handleDisqualify}
                        className="w-full border border-red-200 text-red-600 rounded py-3 text-[11px] font-bold uppercase tracking-widest hover:bg-red-50 transition-all font-bold"
                       >
                          Disqualify Entity
                       </button>
                    </div>
                 </div>
              </div>
           </div>

           <div className={cn(
             "p-6 rounded-sm shadow-xl space-y-4 transition-colors",
             bidder.status === 'Manual Review' ? "bg-orange-50 border border-orange-200 text-orange-950" : 
             bidder.status === 'Ineligible' ? "bg-red-50 border border-red-200 text-red-950" : "bg-slate-900 text-white"
           )}>
              <div className={cn(
                "flex items-center gap-2 mb-2 font-bold uppercase tracking-widest text-[9px]",
                (bidder.status === 'Manual Review' || bidder.status === 'Ineligible') ? "text-slate-500" : "text-slate-400"
              )}>
                 <Activity className="w-3.5 h-3.5" />
                 <span>AI Pipeline Status</span>
              </div>
              <div className="space-y-4 font-mono text-[9px]">
                 <div className={cn(
                   "border-l-2 pl-3 py-1",
                   bidder.status === 'Manual Review' ? "border-orange-500" : 
                   bidder.status === 'Ineligible' ? "border-red-500" : "border-emerald-500"
                 )}>
                    <p className={cn(
                      "font-bold uppercase",
                      bidder.status === 'Manual Review' ? "text-orange-600" : 
                      bidder.status === 'Ineligible' ? "text-red-600" : "text-emerald-400"
                    )}>{bidder.status || 'Ready'}</p>
                    <p className="opacity-70 mt-1">
                      {bidder.status === 'Manual Review' ? 'Awaiting Human Verdict (Manual Queue)' : 
                       bidder.status === 'Ineligible' ? 'Post-Processing: Audit Trail Generated' : 'Extraction of entities completed.'}
                    </p>
                 </div>
                 <div className="border-l-2 border-blue-500 pl-3 py-1">
                    <p className="text-blue-400 font-bold uppercase">Intelligence</p>
                    <p className="opacity-70 mt-1">Sovereign VLM instance {settings.vlmModel} active.</p>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
