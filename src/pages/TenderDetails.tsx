import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileCheck, Shield, Users, Activity, ChevronLeft, 
  Search, Filter, Download, MoreHorizontal, CheckCircle2, XCircle, AlertCircle,
  History, X
} from 'lucide-react';
import { cn } from '../lib/utils';
import { useProcurement } from '../context/ProcurementContext';

export function TenderDetails({ 
  tenderId, 
  onBack, 
  onEvaluate 
}: { 
  tenderId?: string;
  onBack: () => void; 
  onEvaluate: (id: string) => void 
}) {
  const { bidders, tenders } = useProcurement();
  const [activeTab, setActiveTab] = useState<'criteria' | 'bidders'>('criteria');
  const [showAuditTrail, setShowAuditTrail] = useState(false);

  const currentTender = useMemo(() => {
    return tenders.find(t => t.id === tenderId) || tenders[0];
  }, [tenders, tenderId]);

  const randomizedBidders = useMemo(() => {
    // Deterministic shuffle based on tenderId string if possible, 
    // but user asked for "random", so let's stick to true random on every mount
    const shuffled = [...bidders].sort(() => Math.random() - 0.5);
    // Pick a random number between 6 and 12
    const count = Math.min(bidders.length, Math.floor(Math.random() * 7) + 6);
    return shuffled.slice(0, count);
  }, [bidders, tenderId]); // tenderId in deps ensures it changes when we switch tenders

  const auditEvents = [
    { id: 1, event: 'TENDER_PUBLISHED', user: 'Admin User', time: '2024-04-15 10:00:00', status: 'LIVE', hash: 'e3b0c442...' },
    { id: 2, event: 'CRITERIA_DEFINED', user: 'Procurement Officer', time: '2024-04-16 11:30:45', status: 'VERIFIED', hash: '8f2a1b3...' },
    { id: 3, event: 'BID_OPENING_COMMENCED', user: 'System', time: '2024-05-01 09:00:00', status: 'IN_PROGRESS', hash: '9c4d5e2...' },
    { id: 4, event: 'AI_INGESTION_COMPLETE', user: 'Gemini Engine', time: '2024-05-07 09:12:45', status: 'COMPLETE', hash: '7b8c9a0...' },
  ];

  const criteria = [
    { id: 'c1', type: 'financial', text: 'Minimum Average Annual Turnover of ₹5 crore in last 3 financial years.', mandatory: true, threshold: '5', unit: 'Cr', documentRequired: 'Balance Sheet', timeWindow: 'Last 3 FYs', crossReferencedInChecklist: true },
    { id: 'c2', type: 'experience', text: 'Completion of 3 similar civil construction projects in last 5 years.', mandatory: true, threshold: '3', unit: 'Projects', documentRequired: 'Completion Certificate', timeWindow: '5 Years', crossReferencedInChecklist: true },
    { id: 'c3', type: 'compliance', text: 'Valid GST Registration and PAN Card.', mandatory: true, threshold: '1', unit: 'Binary', documentRequired: 'GST/PAN Docs', crossReferencedInChecklist: true },
    { id: 'c4', type: 'technical', text: 'ISO 9001:2015 Quality Management Certification.', mandatory: false, threshold: '1', unit: 'Binary', documentRequired: 'ISO Cert', crossReferencedInChecklist: false },
    { id: 'c5', type: 'legal', text: 'Self-declaration of non-blacklisting by any PSU/Govt.', mandatory: true, threshold: '1', unit: 'Binary', documentRequired: 'Self Decl.', crossReferencedInChecklist: true },
  ];

  return (
    <div className="space-y-6">
      <AnimatePresence>
        {showAuditTrail && (
          <motion.div 
            key="tender-audit-trail-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/95 backdrop-blur-md z-[70] flex items-center justify-center p-4 md:p-12"
          >
             <motion.div 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="bg-white w-full max-w-2xl max-h-[90vh] rounded-sm border border-slate-200 shadow-2xl flex flex-col"
             >
                <div className="p-6 bg-slate-900 text-white flex items-center justify-between">
                   <div className="flex items-center gap-4">
                      <History className="w-5 h-5 text-orange-400" />
                      <div>
                         <h2 className="text-sm font-bold uppercase tracking-[0.2em]">Tender lifecycle Audit Trail</h2>
                         <p className="text-[9px] text-slate-400 font-mono mt-0.5 tracking-tighter">IMMUTABLE_LOGS // TENDER_ID: {currentTender.number}</p>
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

                <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex justify-end items-center italic text-[10px] text-slate-400 font-medium">
                   <button 
                    onClick={() => setShowAuditTrail(false)}
                    className="bg-slate-900 text-white px-8 py-3 rounded text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-slate-800 transition-all shadow-lg"
                   >
                     Close Journal
                   </button>
                </div>
             </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header Info */}
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <button onClick={onBack} className="flex items-center gap-1 text-[10px] font-bold text-slate-400 hover:text-slate-900 mb-4 uppercase tracking-widest transition-colors group">
            <ChevronLeft className="w-3 h-3 group-hover:-translate-x-1 transition-transform" /> Back to Dashboard
          </button>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 leading-tight">{currentTender.number}</h1>
            <span className={cn(
              "text-[9px] font-extrabold px-2 py-0.5 rounded uppercase tracking-tighter",
              currentTender.status === 'published' ? "bg-emerald-100 text-emerald-700" : "bg-orange-100 text-orange-700"
            )}>
              {currentTender.status}
            </span>
          </div>
          <p className="text-xs text-slate-500 max-w-2xl mt-2 leading-relaxed uppercase tracking-wide font-medium">{currentTender.title}</p>
        </div>
        <div className="flex gap-2">
          <button className="flex items-center gap-2 px-6 py-2.5 bg-white border border-slate-200 rounded text-[11px] font-bold uppercase tracking-widest hover:bg-slate-50 transition-colors">
            <Download className="w-3.5 h-3.5" /> Export Report
          </button>
          <button 
            onClick={() => setShowAuditTrail(true)}
            className="flex items-center gap-2 px-6 py-2.5 bg-slate-900 text-white rounded text-[11px] font-bold uppercase tracking-widest hover:bg-slate-800 transition-colors shadow-lg shadow-slate-200"
          >
            View Audit Trail
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-8 border-b border-slate-200 pt-4">
        {[
          { id: 'criteria', label: 'Eligibility Requirements', icon: Shield },
          { id: 'bidders', label: 'Bidder Evaluation Matrix', icon: Users },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 pb-4 text-[10px] font-extrabold uppercase tracking-[0.2em] relative transition-colors ${
              activeTab === tab.id ? 'text-slate-900' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
            {activeTab === tab.id && (
              <motion.div layoutId="tab-underline" className="absolute bottom-0 left-0 right-0 h-1 bg-orange-500" />
            )}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {activeTab === 'criteria' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             {criteria.map((item) => (
               <div key={item.id} className={cn(
                 "requirement-card transition-all hover:translate-x-1",
                 item.mandatory ? "mandatory" : "optional"
               )}>
                  <div className="flex justify-between items-start mb-2">
                     <p className={cn(
                       "text-[9px] font-extrabold uppercase tracking-widest mb-1",
                       item.mandatory ? "text-orange-600" : "text-blue-600"
                     )}>
                       {item.type} {item.mandatory && "(Mandatory)"}
                     </p>
                     <span className="font-mono text-[10px] text-slate-400">REF: {item.id}</span>
                  </div>
                  <p className="text-sm font-bold text-slate-800 leading-snug">{item.text}</p>
                  <div className="mt-3 pt-3 border-t border-slate-100 flex flex-col gap-2">
                    <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-tighter text-slate-500">
                      <span>Target: <span className="font-mono text-slate-900">{item.threshold} {item.unit !== 'Binary' && item.unit}</span></span>
                      {item.timeWindow && <span>Period: <span className="text-slate-900 uppercase">{item.timeWindow}</span></span>}
                    </div>
                    <div className="flex justify-between items-center">
                       {item.documentRequired && <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">REQUIRES: {item.documentRequired}</span>}
                       {item.crossReferencedInChecklist && (
                         <div className="flex items-center gap-1 text-[8px] font-extrabold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 uppercase tracking-widest">
                           <Shield className="w-2.5 h-2.5" /> Checklist Verified
                         </div>
                       )}
                    </div>
                  </div>
               </div>
             ))}
          </div>
        ) : (
          <div className="space-y-4">
             <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 bg-white border border-slate-200 rounded px-4 py-2 w-80">
                   <Search className="w-4 h-4 text-slate-400" />
                   <input type="text" placeholder="Search bidder index..." className="text-xs bg-transparent outline-none w-full font-medium" />
                </div>
                <div className="flex gap-2">
                   <button className="px-4 py-2 border border-slate-200 rounded bg-white hover:bg-slate-50 transition-all text-xs font-bold uppercase tracking-widest">
                      <Filter className="w-3.5 h-3.5 inline mr-2" /> Filter Flags
                   </button>
                </div>
             </div>

             <div className="bg-white rounded-sm border border-slate-200 shadow-sm overflow-hidden">
                <div className="grid grid-cols-12 px-6 py-3 bg-slate-50 border-b border-slate-200 col-header">
                   <span className="col-span-4">Bidder Entity</span>
                   <span className="col-span-3">Evaluation Status</span>
                   <span className="col-span-3">Technical Score</span>
                   <span className="col-span-2 text-right">Action</span>
                </div>
                {randomizedBidders.map((bidder) => (
                  <div 
                    key={bidder.id} 
                    onClick={() => onEvaluate(bidder.id)}
                    className="data-row grid grid-cols-12 items-center hover:bg-slate-50 transition-all border-b border-slate-100 last:border-0 p-0 cursor-pointer"
                  >
                    <span className="col-span-4 font-bold text-sm text-slate-900 p-4">{bidder.companyName}</span>
                    <span className="col-span-3 flex items-center gap-2">
                       {(bidder.status === 'Verified' || bidder.status === 'Shortlisted') && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
                       {bidder.status === 'Ineligible' && <XCircle className="w-3.5 h-3.5 text-red-500" />}
                       {(bidder.status === 'In Review' || bidder.status === 'Manual Review') && <AlertCircle className="w-3.5 h-3.5 text-orange-500" />}
                       <span className={cn(
                         "text-[10px] font-bold uppercase",
                         (bidder.status === 'Verified' || bidder.status === 'Shortlisted') ? 'text-emerald-700' :
                         bidder.status === 'Ineligible' ? 'text-red-700' :
                         (bidder.status === 'In Review' || bidder.status === 'Manual Review') ? 'text-orange-700' : 'text-slate-500'
                       )}>
                         {bidder.status || 'Received'}
                       </span>
                    </span>
                    <div className="col-span-3 flex items-center gap-3">
                       <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                         <div 
                           className={cn("h-full rounded-full", bidder.technicalScore ? 'bg-slate-900' : 'bg-slate-200')} 
                           style={{ width: `${bidder.technicalScore || 0}%` }}
                         ></div>
                       </div>
                       <span className="font-mono text-[10px] font-bold text-slate-400">{bidder.technicalScore ? `${bidder.technicalScore}%` : '--'}</span>
                    </div>
                    <div className="col-span-2 text-right pr-6">
                       <button className="text-[10px] font-bold text-slate-900 hover:underline uppercase tracking-tighter">Detailed Evaluation</button>
                    </div>
                  </div>
                ))}
             </div>
          </div>
        )}
      </div>
    </div>
  );
}
