import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search as SearchIcon, Filter, FileText, Users, 
  History, ShieldCheck, Globe, Download, 
  ChevronRight, Calendar, Building2, Tag,
  ExternalLink, Info
} from 'lucide-react';
import { cn } from '../lib/utils';
import { useProcurement } from '../context/ProcurementContext';

export function GlobalSearch() {
  const { bidders } = useProcurement();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'all' | 'tenders' | 'bidders' | 'compliance'>('all');
  const [showFilters, setShowFilters] = useState(false);

  const categories = [
    { id: 'all', label: 'All Results', icon: SearchIcon },
    { id: 'tenders', label: 'Tenders', icon: FileText },
    { id: 'bidders', label: 'Bidders', icon: Users },
    { id: 'compliance', label: 'Compliance Docs', icon: ShieldCheck },
  ];

  const mockHistoricalTenders = [
    { id: 'h1', title: 'Modular Tentage for High Altitude', authority: 'Northern Command', date: '2023-11-12', value: '₹12.4 Cr', status: 'Closed' },
    { id: 'h2', title: 'Radio Communication Kits (VHF)', label: 'Signal Corps', date: '2023-09-05', value: '₹4.8 Cr', status: 'Archive' },
    { id: 'h3', title: 'Heavy Duty Trucks (4x4)', authority: 'Logistics Branch', date: '2023-06-20', value: '₹88.0 Cr', status: 'Archive' },
  ];

  const filteredResults = useMemo(() => {
    const q = searchQuery.toLowerCase();
    
    const results = [];

    // Search historical/global tenders
    if (activeCategory === 'all' || activeCategory === 'tenders') {
      const tenderResults = mockHistoricalTenders.filter(t => 
        t.title.toLowerCase().includes(q) || t.authority?.toLowerCase().includes(q)
      ).map(t => ({ ...t, type: 'tender' }));
      results.push(...tenderResults);
    }

    // Search existing bidders
    if (activeCategory === 'all' || activeCategory === 'bidders') {
      const bidderResults = bidders.filter(b => 
        b.companyName.toLowerCase().includes(q)
      ).map(b => ({ ...b, title: b.companyName, type: 'bidder' }));
      results.push(...bidderResults);
    }

    return results;
  }, [searchQuery, activeCategory, bidders]);

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Search Header */}
      <div className="space-y-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            CRPF Global Discovery
          </h1>
          <p className="text-xs text-slate-500 font-medium uppercase tracking-widest">
            Cross-Service Procurement Intelligence Engine
          </p>
        </div>

        <div className="relative">
          <div className="flex gap-3">
            <div className="relative flex-1">
              <SearchIcon className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search across Tenders, Bidders, Historical Records, and Compliance Standards..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-sm shadow-sm focus:border-slate-900 outline-none transition-all text-sm font-medium"
              />
            </div>
            <button 
              onClick={() => setShowFilters(!showFilters)}
              className={cn(
                "px-6 flex items-center gap-2 rounded-sm border transition-all text-[11px] font-bold uppercase tracking-widest",
                showFilters ? "bg-slate-900 border-slate-900 text-white" : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
              )}
            >
              <Filter className="w-4 h-4" /> Filters
            </button>
          </div>

          <AnimatePresence>
            {showFilters && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="absolute top-full left-0 right-0 mt-3 p-6 bg-white border border-slate-200 shadow-xl rounded-sm z-10 grid grid-cols-4 gap-8"
              >
                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Ministry / Agency</label>
                  <select className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-2 text-xs font-medium outline-none">
                    <option>All Agencies</option>
                    <option>Ministry of Defense</option>
                    <option>CRPF (Home Affairs)</option>
                    <option>DRDO</option>
                  </select>
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Date Range</label>
                  <div className="flex items-center gap-2">
                    <input type="date" className="flex-1 bg-slate-50 border border-slate-200 rounded px-2 py-1.5 text-xs" />
                    <span className="text-slate-400">-</span>
                    <input type="date" className="flex-1 bg-slate-50 border border-slate-200 rounded px-2 py-1.5 text-xs" />
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tender Value Range</label>
                  <div className="flex items-center justify-between">
                     <span className="text-[10px] font-mono">0</span>
                     <span className="text-[10px] font-mono">1000 Cr+</span>
                  </div>
                  <input type="range" className="w-full accent-slate-900" />
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Security Clearance</label>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {['Confidential', 'Restricted', 'Secret'].map(level => (
                      <button key={level} className="px-2 py-1 bg-slate-100 rounded text-[9px] font-bold text-slate-500 uppercase hover:bg-slate-200">
                        {level}
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-1 border-b border-slate-200">
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id as any)}
              className={cn(
                "px-6 py-3 text-[10px] font-bold uppercase tracking-widest transition-all relative",
                activeCategory === cat.id ? "text-slate-900" : "text-slate-400 hover:text-slate-600"
              )}
            >
              <div className="flex items-center gap-2">
                <cat.icon className="w-3.5 h-3.5" />
                {cat.label}
              </div>
              {activeCategory === cat.id && (
                <motion.div layoutId="searchTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-orange-500" />
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Results List */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Found {filteredResults.length} Search Entries</h3>
            <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400">
              Sort by: <span className="text-slate-900 flex items-center gap-1 cursor-pointer">Relevance <ChevronRight className="w-3 h-3 rotate-90" /></span>
            </div>
          </div>

          <div className="space-y-4">
            {filteredResults.map((res: any) => (
              <motion.div 
                layout
                key={res.id}
                className="bg-white border border-slate-200 rounded-sm p-5 hover:border-slate-400 transition-all cursor-pointer group flex gap-5"
              >
                <div className={cn(
                  "w-12 h-12 rounded bg-slate-50 border border-slate-100 flex items-center justify-center shrink-0",
                  res.type === 'bidder' ? "text-blue-500" : "text-emerald-500"
                )}>
                  {res.type === 'bidder' ? <Building2 className="w-6 h-6" /> : <FileText className="w-6 h-6" />}
                </div>
                <div className="flex-1 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className={cn(
                      "text-[9px] font-bold uppercase px-2 py-0.5 rounded",
                      res.type === 'bidder' ? "bg-blue-50 text-blue-700" : "bg-emerald-50 text-emerald-700"
                    )}>
                      {res.type}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">{res.date || 'Active'}</span>
                  </div>
                  <h4 className="font-bold text-slate-900 group-hover:text-orange-600 transition-colors">{res.title}</h4>
                  <div className="flex items-center gap-4 text-[11px] text-slate-500">
                    {res.authority && (
                      <span className="flex items-center gap-1"><Globe className="w-3 h-3" /> {res.authority}</span>
                    )}
                    {res.value && (
                      <span className="flex items-center gap-1 text-slate-900 font-bold"><Tag className="w-3 h-3" /> {res.value}</span>
                    )}
                    {res.status && (
                      <span className="flex items-center gap-1"><History className="w-3 h-3" /> {res.status}</span>
                    )}
                  </div>
                </div>
                <div className="flex flex-col justify-between items-end">
                   <button className="p-2 text-slate-300 hover:text-slate-900 transition-colors">
                      <ExternalLink className="w-4 h-4" />
                   </button>
                   <button className="px-3 py-1 bg-slate-900 text-white rounded text-[9px] font-bold uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
                      Quick View
                   </button>
                </div>
              </motion.div>
            ))}

            {filteredResults.length === 0 && (
              <div className="py-20 bg-slate-50 border border-dashed border-slate-200 rounded-sm text-center space-y-3">
                 <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto shadow-sm">
                    <SearchIcon className="w-8 h-8 text-slate-300" />
                 </div>
                 <div>
                    <h4 className="font-bold text-slate-900 text-sm">No Matching Intelligence Found</h4>
                    <p className="text-xs text-slate-500 max-w-xs mx-auto mt-1 leading-relaxed">
                      We couldn't find any results matching "{searchQuery}". Try broadening your search or checking for correct identifiers.
                    </p>
                 </div>
              </div>
            )}
          </div>
        </div>

        {/* Intelligence Sidebar */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-slate-900 rounded-sm p-6 text-white space-y-6">
            <div className="flex items-center gap-3 border-b border-white/10 pb-4">
              <ShieldCheck className="w-6 h-6 text-orange-500" />
              <h3 className="font-bold text-xs uppercase tracking-widest leading-none">Intelligence Hub</h3>
            </div>

            <div className="space-y-4">
              <div className="p-4 bg-white/5 rounded border border-white/5 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
                   <TrendingUp className="w-3.5 h-3.5 text-blue-400" /> Procurement Trends
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed italic">
                  "Noticeable 15% increase in domestic bidder participation for Electronic Warfare tenders this Q2."
                </p>
              </div>

              <div className="space-y-3">
                <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Trending Searches</h4>
                <div className="flex flex-wrap gap-2">
                  {['Bulletproof Jackets', 'Satellite Imagery', 'Border Surveillance', 'AI Vision', 'UAV Maintenance'].map(tag => (
                    <button key={tag} className="px-3 py-1.5 bg-white/10 rounded text-[9px] font-bold text-white uppercase tracking-tighter hover:bg-white/20 transition-colors">
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-white/10">
                <button className="w-full flex items-center justify-between px-3 py-3 rounded bg-orange-600 hover:bg-orange-700 transition-colors text-[10px] font-bold uppercase tracking-[0.2em]">
                   Download Market Report <Download className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-sm p-5 space-y-4">
             <div className="flex items-center gap-2 mb-2">
                <Info className="w-4 h-4 text-blue-500" />
                <h3 className="font-bold text-[10px] uppercase tracking-widest text-slate-400">Search Information</h3>
             </div>
             <p className="text-[11px] text-slate-600 leading-relaxed">
               Search indices are synchronized with the National Procurement Portal (NPP) every 4 hours. Access to classified tenders requires Biometric Level 2 authorization.
             </p>
             <div className="flex items-center gap-2 pt-2">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-[10px] font-bold text-slate-500">Last Synced: 07 May 2026 12:00</span>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TrendingUp(props: any) {
  return (
    <svg 
      {...props}
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
      <polyline points="16 7 22 7 22 13" />
    </svg>
  );
}
