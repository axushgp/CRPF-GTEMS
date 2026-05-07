import React from 'react';
import { motion } from 'motion/react';
import { FileText, Shield, LayoutDashboard, Search, Settings, User, Globe } from 'lucide-react';

interface ShellProps {
  children: React.ReactNode;
  activePath: string;
  onNavigate: (path: string) => void;
}

export function Shell({ children, activePath, onNavigate }: ShellProps) {
  const navItems = [
    { label: 'Dashboard', path: '/', icon: LayoutDashboard },
    { label: 'Tenders', path: '/tenders', icon: FileText },
    { label: 'Global Discovery', path: '/search', icon: Globe },
    { label: 'Settings', path: '/settings', icon: Settings },
  ];

  return (
    <div className="flex h-screen bg-[#F8FAFC] font-sans">
      {/* Sidebar - Geometric Balance Dark Versionish */}
      <aside className="w-64 border-r border-[#E2E8F0] bg-white flex flex-col">
        <div className="p-6 flex items-center gap-3 border-b border-[#E2E8F0]">
          <div className="bg-orange-500 w-8 h-8 rounded-sm"></div>
          <div>
            <h1 className="font-bold text-sm tracking-tight text-slate-900 leading-none">CRPF TENDERGUARD</h1>
            <p className="text-[9px] text-slate-400 mt-1 uppercase tracking-widest leading-none font-bold">Procurement Division</p>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.path}
              onClick={() => onNavigate(item.path)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded text-[11px] uppercase tracking-wider font-bold transition-all ${
                activePath === item.path
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-500 hover:bg-slate-50'
              }`}
            >
              <item.icon className="w-3.5 h-3.5" />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 flex justify-between items-center text-[10px] font-medium text-slate-400">
          <div className="flex items-center gap-1.5 font-bold">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div> 
            SYST SECURE
          </div>
          <span className="font-mono opacity-60">v2.4.0</span>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-slate-900 text-white h-20 flex items-center justify-between px-8 border-b border-slate-700">
          <div className="flex flex-col">
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400">
              {navItems.find(n => n.path === activePath)?.label || 'Evaluation'}
            </h2>
            <div className="text-[10px] text-slate-500 mt-0.5">Directorate General Procurement • Confidential</div>
          </div>
          <div className="flex gap-8 items-center">
            <div className="text-right">
              <p className="text-[10px] text-slate-400 uppercase leading-none mb-1">Session Audit</p>
              <p className="font-mono font-bold text-xs">#3422-9981-AX</p>
            </div>
             <div className="text-right hidden md:block">
              <p className="text-[10px] text-slate-400 uppercase leading-none mb-1">Status</p>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-emerald-500 font-bold">ACTIVE</span>
                <div className="w-24 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                  <div className="w-4/5 h-full bg-emerald-500"></div>
                </div>
              </div>
            </div>
          </div>
        </header>

        <motion.div
          key={activePath}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex-1 overflow-auto p-8"
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}
