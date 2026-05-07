import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { TrendingUp, Users, AlertCircle, CheckCircle2, Clock, ChevronRight, FileText, Search, Filter, Calendar, Plus } from 'lucide-react';
import { useProcurement } from '../context/ProcurementContext';
import { cn } from '../lib/utils';

export function Dashboard({ onViewTender, onStartExtraction }: { onViewTender: (id: string) => void; onStartExtraction: () => void }) {
  const { bidders, tenders, addTender } = useProcurement();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [authorityFilter, setAuthorityFilter] = useState('all');
  
  // New Tender Workflow State
  const [isCreating, setIsCreating] = useState(false);
  const [creationStep, setCreationStep] = useState<'draft' | 'review' | 'publish'>('draft');
  const [newTender, setNewTender] = useState({
     number: `NIT-2024-${Math.floor(Math.random() * 900 + 100)}`,
     title: '',
     authority: 'PWD',
     bidders: 0,
     date: new Date().toISOString().split('T')[0]
  });
  const [showNotification, setShowNotification] = useState(false);

  const stats = [
    { label: 'Active Tenders', value: tenders.filter(t => t.status !== 'completed').length.toString(), icon: Clock, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Total Bidders', value: bidders.length.toString(), icon: Users, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Need Review', value: bidders.filter(b => b.status === 'In Review').length.toString(), icon: AlertCircle, color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: 'Evaluated', value: bidders.filter(b => b.status === 'Verified' || b.status === 'Shortlisted').length.toString(), icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-50' },
  ];

  const filteredTenders = useMemo(() => {
    return tenders.filter(tender => {
      const matchesSearch = tender.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           tender.number.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'all' || tender.status === statusFilter;
      const matchesAuthority = authorityFilter === 'all' || tender.authority === authorityFilter;
      
      return matchesSearch && matchesStatus && matchesAuthority;
    });
  }, [tenders, searchQuery, statusFilter, authorityFilter]);

  const handleCreateTender = () => {
    if (creationStep === 'draft') {
      setCreationStep('review');
    } else if (creationStep === 'review') {
      setCreationStep('publish');
    } else {
      addTender({ ...newTender, status: 'published' });
      setIsCreating(false);
      setCreationStep('draft');
      setNewTender({
        number: `NIT-2024-${Math.floor(Math.random() * 900 + 100)}`,
        title: '',
        authority: 'PWD',
        bidders: 0,
        date: new Date().toISOString().split('T')[0]
      });
      setShowNotification(true);
      setTimeout(() => setShowNotification(false), 5000);
    }
  };

  return (
    <div className="space-y-8">
      {/* Notifications */}
      <AnimatePresence>
        {showNotification && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-6 right-6 bg-emerald-600 text-white px-6 py-4 rounded shadow-2xl z-[100] flex items-center gap-4"
          >
            <CheckCircle2 className="w-5 h-5" />
            <div className="space-y-0.5">
              <p className="text-[11px] font-bold uppercase tracking-widest">Success</p>
              <p className="text-xs font-medium">New Tender NIT-2024 published and bidders notified.</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* New Tender Modal */}
      <AnimatePresence>
        {isCreating && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[90] flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white max-w-lg w-full rounded-sm shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <h3 className="font-bold text-xs uppercase tracking-[0.2em] text-slate-500">Create New Tender</h3>
                <div className="flex gap-1">
                  {['draft', 'review', 'publish'].map(step => (
                    <div 
                      key={step} 
                      className={cn(
                        "w-8 h-1 rounded-full px-4",
                        creationStep === step ? "bg-slate-900" : "bg-slate-200"
                      )} 
                    />
                  ))}
                </div>
              </div>

              <div className="p-8 space-y-6">
                {creationStep === 'draft' && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                       <label className="text-[10px] font-bold uppercase text-slate-400 tracking-widest">Tender Title</label>
                       <input 
                         type="text" 
                         value={newTender.title}
                         onChange={(e) => setNewTender({...newTender, title: e.target.value})}
                         placeholder="e.g. Construction of National Highway Section..."
                         className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded text-sm font-medium outline-none focus:border-slate-900"
                       />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                       <div className="space-y-2">
                          <label className="text-[10px] font-bold uppercase text-slate-400 tracking-widest">Authority</label>
                          <select 
                            value={newTender.authority}
                            onChange={(e) => setNewTender({...newTender, authority: e.target.value})}
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded text-sm font-medium outline-none focus:border-slate-900"
                          >
                             <option value="CRPF">CRPF</option>
                             <option value="MOD">MOD</option>
                             <option value="DRDO">DRDO</option>
                             <option value="PWD">PWD</option>
                             <option value="NHAI">NHAI</option>
                          </select>
                       </div>
                       <div className="space-y-2">
                          <label className="text-[10px] font-bold uppercase text-slate-400 tracking-widest">Refernece Code</label>
                          <input 
                            type="text" 
                            disabled
                            value={newTender.number}
                            className="w-full px-4 py-3 bg-slate-100 border border-slate-200 rounded text-sm font-mono text-slate-500"
                          />
                       </div>
                    </div>
                  </div>
                )}

                {creationStep === 'review' && (
                  <div className="space-y-4">
                    <div className="bg-slate-50 p-6 rounded border border-slate-200">
                       <div className="flex justify-between items-center mb-4">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Review Configuration</p>
                          <button 
                            onClick={() => setCreationStep('draft')}
                            className="text-[10px] font-bold text-blue-600 hover:underline uppercase tracking-widest flex items-center gap-1"
                          >
                             Edit Details
                          </button>
                       </div>
                       <div className="space-y-3">
                        <div className="flex justify-between">
                           <span className="text-xs text-slate-500">Tender ID:</span>
                           <span className="text-xs font-bold">{newTender.number}</span>
                        </div>
                        <div className="flex justify-between">
                           <span className="text-xs text-slate-500">Authority:</span>
                           <span className="text-xs font-bold">{newTender.authority}</span>
                        </div>
                        <div className="flex justify-between">
                           <span className="text-xs text-slate-500">Title:</span>
                           <span className="text-xs font-bold">{newTender.title || 'Untitled Tender'}</span>
                        </div>
                     </div>
                   </div>
                  </div>
                )}

                {creationStep === 'publish' && (
                  <div className="text-center py-6 space-y-4">
                     <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
                        <TrendingUp className="w-8 h-8" />
                     </div>
                     <div className="space-y-2">
                        <h4 className="font-bold text-lg text-slate-900">Ready to Publish?</h4>
                        <p className="text-xs text-slate-500 max-w-xs mx-auto">This will broadcast the tender to all registered local vendors and initiate the AI eligibility screening pipeline.</p>
                     </div>
                  </div>
                )}
              </div>

              <div className="p-6 bg-slate-50 border-t border-slate-100 flex gap-3">
                <button 
                  onClick={() => setIsCreating(false)}
                  className="flex-1 px-6 py-3 border border-slate-200 text-slate-500 text-[11px] font-bold uppercase tracking-widest hover:bg-slate-100 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleCreateTender}
                  className="flex-1 px-6 py-3 bg-slate-900 text-white text-[11px] font-bold uppercase tracking-widest hover:bg-slate-800 transition-colors shadow-lg"
                >
                  {creationStep === 'draft' ? 'Continue to Review' : creationStep === 'review' ? 'Proceed to Publish' : 'Confirm & Publish'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Stats Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-6 rounded-sm border border-slate-200 shadow-sm"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`${stat.bg} ${stat.color} p-2 rounded-sm`}>
                <stat.icon className="w-5 h-5" />
              </div>
              <ChevronRight className="w-4 h-4 text-slate-300" />
            </div>
            <h3 className="text-2xl font-bold tracking-tight text-slate-900">{stat.value}</h3>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">{stat.label}</p>
          </motion.div>
        ))}
      </section>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Tenders */}
        <section className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <h3 className="font-bold text-xs uppercase tracking-widest text-slate-500">Active Tenders</h3>
            
            {/* Filter Bar */}
            <div className="flex items-center gap-3">
               <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input 
                    type="text" 
                    placeholder="Search Tender ID / Title..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 pr-4 py-2 bg-white border border-slate-200 rounded text-[11px] font-medium outline-none focus:border-slate-900 w-48 transition-all"
                  />
               </div>
               <select 
                 value={statusFilter}
                 onChange={(e) => setStatusFilter(e.target.value)}
                 className="px-3 py-2 bg-white border border-slate-200 rounded text-[10px] font-bold uppercase tracking-wider outline-none focus:border-slate-900"
               >
                  <option value="all">All Status</option>
                  <option value="published">Published</option>
                  <option value="evaluating">Evaluating</option>
                  <option value="completed">Completed</option>
               </select>
               <select 
                 value={authorityFilter}
                 onChange={(e) => setAuthorityFilter(e.target.value)}
                 className="px-3 py-2 bg-white border border-slate-200 rounded text-[10px] font-bold uppercase tracking-wider outline-none focus:border-slate-900"
               >
                  <option value="all">All Authorities</option>
                  <option value="CRPF">CRPF</option>
                  <option value="MOD">MOD</option>
                  <option value="DRDO">DRDO</option>
               </select>
            </div>
          </div>
          
          <div className="bg-white rounded-sm border border-slate-200 shadow-sm overflow-hidden min-h-[300px]">
             <div className="grid grid-cols-8 px-6 py-3 bg-slate-50 border-b border-slate-200">
                <span className="col-span-3 col-header">Tender details</span>
                <span className="col-header text-center">Authority</span>
                <span className="col-header text-center">Bidders</span>
                <span className="col-header text-center">Status</span>
                <span className="col-header text-right col-span-2">Last Updated</span>
             </div>
             
             {filteredTenders.length > 0 ? filteredTenders.map((tender) => (
               <div 
                 key={tender.id} 
                 onClick={() => onViewTender(tender.id)}
                 className="data-row grid grid-cols-8 hover:bg-slate-50 transition-colors border-b border-slate-100 last:border-0 p-0 cursor-pointer"
               >
                  <div className="col-span-3 p-4">
                    <p className="font-bold text-sm text-slate-900">{tender.number}</p>
                    <p className="text-[11px] text-slate-500 truncate mt-0.5 uppercase tracking-wide">{tender.title}</p>
                  </div>
                  <div className="flex justify-center items-center">
                    <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">{tender.authority}</span>
                  </div>
                  <div className="flex justify-center items-center">
                    <span className="data-value bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-[10px] font-bold">{tender.bidders}</span>
                  </div>
                  <div className="flex justify-center items-center">
                    <span className={cn(
                      "text-[9px] uppercase font-bold px-2 py-0.5 rounded",
                      tender.status === 'evaluating' ? 'bg-blue-100 text-blue-700' : 
                      tender.status === 'completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-700'
                    )}>
                      {tender.status}
                    </span>
                  </div>
                  <div className="col-span-2 flex items-center justify-end gap-3 pr-6 text-right">
                    <span className="data-value text-slate-400 font-bold whitespace-nowrap">{tender.date}</span>
                    <ChevronRight className="w-4 h-4 text-slate-300" />
                  </div>
               </div>
             )) : (
               <div className="py-20 text-center space-y-2">
                  <Search className="w-8 h-8 text-slate-200 mx-auto" />
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">No matching tenders found</p>
                  <p className="text-[10px] text-slate-400">Refine your search or filters to see more results.</p>
               </div>
             )}
          </div>
        </section>

        {/* Evaluation Queue */}
        <section className="space-y-4">
           <h3 className="font-bold text-xs uppercase tracking-widest text-slate-500">Action Items</h3>
           <div className="bg-white p-6 rounded-sm border border-slate-200 shadow-sm space-y-4 text-center">
              <div className="w-12 h-12 bg-slate-100 rounded-sm flex items-center justify-center mx-auto mb-4 border border-slate-200">
                <Plus className="w-6 h-6 text-slate-600" />
              </div>
              <h4 className="font-bold text-sm text-slate-900">Create New Tender</h4>
              <p className="text-xs text-slate-500 leading-relaxed">Initiate the tender creation lifecycle: drafted, reviewed, and published to the vendor network.</p>
              <button 
                onClick={() => setIsCreating(true)}
                className="w-full bg-slate-900 text-white rounded-sm py-2.5 text-[11px] font-bold uppercase tracking-widest hover:bg-slate-800 transition-colors"
              >
                Launch Tender Wizard
              </button>
           </div>
           
           <div className="bg-white p-6 rounded-sm border border-slate-200 shadow-sm space-y-4 text-center">
              <div className="w-12 h-12 bg-slate-100 rounded-sm flex items-center justify-center mx-auto mb-4 border border-slate-200">
                <FileText className="w-6 h-6 text-slate-600" />
              </div>
              <h4 className="font-bold text-sm text-slate-900">Analyze Bid Bundle</h4>
              <p className="text-xs text-slate-500 leading-relaxed">Trigger AI evaluation of uploaded documents with real-time model telemetry and conflict resolution.</p>
              <button 
                onClick={onStartExtraction}
                className="w-full bg-blue-600 text-white rounded-sm py-2.5 text-[11px] font-bold uppercase tracking-widest hover:bg-blue-700 transition-colors shadow-lg shadow-blue-100"
              >
                Start AI Evaluation
              </button>
           </div>
           
           <div className="bg-slate-900 p-6 rounded-sm space-y-3">
              <div className="flex items-center gap-3">
                 <div className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse"></div>
                 <p className="text-[10px] font-bold text-white uppercase tracking-widest">Active AI Agents</p>
              </div>
              <div className="space-y-2">
                 <div className="flex justify-between items-center text-[11px]">
                    <span className="text-slate-400">Grounding Engine</span>
                    <span className="text-emerald-400 font-mono">STABLE</span>
                 </div>
                 <div className="flex justify-between items-center text-[11px]">
                    <span className="text-slate-400">OCR Layout Parser</span>
                    <span className="text-emerald-400 font-mono">ACTIVE (3)</span>
                 </div>
              </div>
           </div>
        </section>
      </div>
    </div>
  );
}
