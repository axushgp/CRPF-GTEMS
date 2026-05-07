import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Settings as SettingsIcon, Shield, Lock, Cpu, Database, 
  Eye, EyeOff, Save, Key, Server, UserCheck, 
  History, AlertTriangle, CheckCircle2, ChevronRight,
  LogOut, Fingerprint, Globe
} from 'lucide-react';
import { cn } from '../lib/utils';
import { useProcurement } from '../context/ProcurementContext';

export function Settings() {
  const { settings, setSettings } = useProcurement();
  const [isAdmin, setIsAdmin] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [adminKey, setAdminKey] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [adminView, setAdminView] = useState<'main' | 'matrix' | 'logs'>('main');

  // Audit Logs State
  const [auditLogs, setAuditLogs] = useState([
    { id: 'l1', timestamp: new Date(Date.now() - 3600000).toISOString(), user: 'Superintendent', action: 'System Initialization', level: 'info' },
    { id: 'l2', timestamp: new Date(Date.now() - 1800000).toISOString(), user: 'Superintendent', action: 'Sovereign Cloud Handshake', level: 'info' },
    { id: 'l3', timestamp: new Date(Date.now() - 900000).toISOString(), user: 'System', action: 'HSM Key Auto-Rotation', level: 'security' },
  ]);

  // Access Matrix State
  const [permissions, setPermissions] = useState([
    { id: 'p1', action: 'View Tender Documents', admin: true, officer: true, viewer: true },
    { id: 'p2', action: 'Execute AI Extraction', admin: true, officer: true, viewer: false },
    { id: 'p3', action: 'Modify VLM Weights', admin: true, officer: false, viewer: false },
    { id: 'p4', action: 'Export PII Data', admin: true, officer: false, viewer: false },
    { id: 'p5', action: 'Bypass MFA Authentication', admin: false, officer: false, viewer: false },
  ]);

  // Real-time log simulation
  useEffect(() => {
    if (!isAdmin) return;
    
    const interval = setInterval(() => {
      const actions = [
        'Heartbeat Check: Sovereign Instance',
        'VLM Parameter Optimization',
        'Cache Cleared: Semantic Index',
        'User Permission Audit completed',
        'Anomaly Detection: No threats found'
      ];
      const randomAction = actions[Math.floor(Math.random() * actions.length)];
      setAuditLogs(prev => [
        { 
          id: Date.now().toString(), 
          timestamp: new Date().toISOString(), 
          user: 'System', 
          action: randomAction, 
          level: 'info' 
        },
        ...prev.slice(0, 19) // Keep last 20
      ]);
    }, 8000);

    return () => clearInterval(interval);
  }, [isAdmin]);

  // Local state for pending changes
  const [localConfig, setLocalConfig] = useState(settings);

  // Sync local config if global settings change elsewhere (though unlikely in this flow)
  useEffect(() => {
    setLocalConfig(settings);
  }, [settings]);

  const togglePermission = (id: string, role: 'admin' | 'officer' | 'viewer') => {
    setPermissions(prev => prev.map(p => 
      p.id === id ? { ...p, [role]: !p[role] } : p
    ));
  };

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setSettings(localConfig);
      setIsSaving(false);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    }, 1500);
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Mock login logic
    if (adminKey === 'admin123' || adminKey.length > 5) {
      setIsAdmin(true);
      setShowAdminLogin(false);
    } else {
      alert('Invalid High-Security Credentials');
    }
  };

  const sections = [
    {
      id: 'ml',
      title: 'AI & Ingestion Engine',
      icon: Cpu,
      description: 'Configure Vision-Language Model parameters and OCR extraction strategies.',
      settings: [
        { id: 'vlmModel', label: 'Primary VLM Model', value: localConfig.vlmModel, type: 'select', options: ['Gemini 3.1 Pro (Sovereign)', 'Gemini 3 Flash (Fast)', 'ProcureBERT-v4'] },
        { id: 'vlmContextWindow', label: 'Context Window Size', value: localConfig.vlmContextWindow, type: 'select', options: ['128k Tokens', '1M Tokens', '2M Tokens'] },
        { id: 'temperature', label: 'Extraction Temperature', value: localConfig.temperature, type: 'range', step: 0.1, min: 0, max: 1 },
        { id: 'semanticReasoning', label: 'Semantic Reasoning', value: localConfig.semanticReasoning, type: 'select', options: ['Standard', 'Enhanced', 'Critical (Defense)'] },
        { id: 'ocrThreshold', label: 'OCR Confidence Threshold', value: localConfig.ocrThreshold, type: 'range', min: 50, max: 100 },
        { id: 'scanDepth', label: 'Deep Scanning Depth', value: localConfig.scanDepth, type: 'select', options: ['Standard', 'Recursive Layout Analysis', 'Table-First Extraction'] },
        { id: 'tableMode', label: 'Tabular Extraction Mode', value: localConfig.tableMode, type: 'select', options: ['Auto-Detect', 'Grid Strict', 'Text Flow'] },
        { id: 'legacyEnhancement', label: 'Legacy Document Enhancement', value: localConfig.legacyEnhancement, type: 'toggle' }
      ]
    },
    {
      id: 'quality',
      title: 'Quality & Compliance',
      icon: CheckCircle2,
      description: 'Define thresholds for automatic approval and manual review flagging.',
      settings: [
        { id: 'ambiguityScore', label: 'Auto-Flag Ambiguity Score', value: localConfig.ambiguityScore, type: 'range' },
        { id: 'strictness', label: 'Cross-Reference Strictness', value: localConfig.strictness, type: 'select', options: ['Loose', 'Medium', 'High', 'Absolute Match'] },
        { id: 'evidenceReq', label: 'Evidence Quote Requirements', value: localConfig.evidenceReq, type: 'select', options: ['Draft', 'Single Sentence', 'Multi-Contextual'] },
      ]
    },
    {
      id: 'security',
      title: 'Defense-Grade Security',
      icon: Shield,
      description: 'Manage data encryption, residency, and sovereign cloud configurations.',
      settings: [
        { label: 'Data Residency', value: 'India Central (Sovereign)', type: 'text', readOnly: true },
        { label: 'Encryption Protocol', value: 'AES-256-GCM (HSM Backed)', type: 'text', readOnly: true },
        { id: 'approvalFlow', label: 'Multi-Level Approval Flow', value: localConfig.approvalFlow, type: 'toggle' },
        { id: 'auditRollup', label: 'Automatic Audit Roll-up', value: localConfig.auditRollup, type: 'select', options: ['Hourly', 'Daily', 'On-Close'] }
      ]
    }
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <SettingsIcon className="w-6 h-6 text-slate-500" /> System Configuration
          </h1>
          <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">
            Global Environment Controls • CRPF Secure Instance
          </p>
        </div>
        <div className="flex gap-3">
          <AnimatePresence>
            {showSuccess && (
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded text-[10px] font-bold uppercase tracking-widest"
              >
                <CheckCircle2 className="w-3 h-3" /> System Synchronized
              </motion.div>
            )}
          </AnimatePresence>
          <button 
            onClick={handleSave}
            className="flex items-center gap-2 px-6 py-2.5 bg-slate-900 text-white rounded text-[11px] font-bold uppercase tracking-widest hover:bg-slate-800 transition-colors shadow-lg shadow-slate-200"
          >
            {isSaving ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5" />
            )}
            {isSaving ? 'Synchronizing...' : 'Apply Changes'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        {/* Left Column: Categorized Settings */}
        <div className="xl:col-span-8 space-y-8">
          {sections.map((section) => (
            <section key={section.id} className="bg-white rounded-sm border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex items-center gap-4">
                <div className="bg-slate-50 p-2.5 rounded-sm border border-slate-200">
                  <section.icon className="w-5 h-5 text-slate-600" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-900 uppercase tracking-tight">{section.title}</h2>
                  <p className="text-[11px] text-slate-500 font-medium">{section.description}</p>
                </div>
              </div>
              <div className="p-6 space-y-6">
                {section.settings.map((setting) => (
                  <div key={setting.label} className="grid grid-cols-2 gap-8 items-center">
                    <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wide">
                      {setting.label}
                    </label>
                    <div className="justify-self-end w-full max-w-[240px]">
                      {setting.type === 'select' && (
                        <select 
                          value={setting.value as string}
                          onChange={(e) => setLocalConfig(prev => ({ ...prev, [setting.id!]: e.target.value }))}
                          className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-1.5 text-xs font-medium outline-none focus:border-orange-500"
                        >
                          {setting.options?.map(opt => <option key={opt}>{opt}</option>)}
                        </select>
                      )}
                      {setting.type === 'toggle' && (
                        <button 
                          onClick={() => setLocalConfig(prev => ({ ...prev, [setting.id!]: !setting.value }))}
                          className={cn(
                            "w-10 h-5 rounded-full transition-colors relative",
                            setting.value ? "bg-emerald-500" : "bg-slate-300"
                          )}
                        >
                          <div className={cn(
                            "absolute top-1 w-3 h-3 bg-white rounded-full transition-transform",
                            setting.value ? "translate-x-6" : "translate-x-1"
                          )} />
                        </button>
                      )}
                      {setting.type === 'range' && (
                        <div className="flex items-center gap-3">
                          <input 
                            type="range" 
                            className="flex-1 accent-orange-500" 
                            value={setting.value as number}
                            min={setting.min ?? 0}
                            max={setting.max ?? 100}
                            step={setting.step ?? 1}
                            onChange={(e) => setLocalConfig(prev => ({ ...prev, [setting.id!]: parseFloat(e.target.value) }))}
                          />
                          <span className="font-mono text-[10px] font-bold text-slate-900">
                             {setting.id === 'temperature' ? setting.value : `${setting.value}%`}
                          </span>
                        </div>
                      )}
                      {setting.type === 'text' && (
                        <input 
                          type="text" 
                          value={setting.value as string} 
                          readOnly={setting.readOnly}
                          className={cn(
                            "w-full border rounded px-3 py-1.5 text-xs font-mono",
                            setting.readOnly ? "bg-slate-100 border-slate-200 text-slate-500" : "bg-white border-slate-300"
                          )}
                        />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>

        {/* Right Column: Admin & Status */}
        <div className="xl:col-span-4 space-y-6">
          {/* Admin Section */}
          <div className="bg-slate-900 rounded-sm p-6 text-white shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Shield className="w-24 h-24" />
            </div>
            
            <div className="relative z-10 space-y-4">
              <div className="flex items-center gap-3 mb-2">
                <Lock className="w-5 h-5 text-orange-500" />
                <h3 className="font-bold text-sm uppercase tracking-widest">Admin Control Panel</h3>
              </div>
              
              {!isAdmin ? (
                <div className="space-y-4">
                  <p className="text-[11px] text-slate-400 font-medium italic">
                    Administrative credentials required to modify root system parameters and user access levels.
                  </p>
                  <button 
                    onClick={() => setShowAdminLogin(true)}
                    className="w-full bg-white/10 hover:bg-white/20 text-white border border-white/20 py-2.5 rounded text-[11px] font-bold uppercase tracking-widest transition-all"
                  >
                    Unlock Admin Mode
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2 text-emerald-400">
                      <UserCheck className="w-4 h-4" />
                      <span className="text-[11px] font-bold uppercase tracking-widest">Authenticated: Superintendent</span>
                    </div>
                    {adminView !== 'main' && (
                      <button 
                        onClick={() => setAdminView('main')}
                        className="text-[10px] font-bold text-slate-400 hover:text-white uppercase"
                      >
                        Back
                      </button>
                    )}
                  </div>
                  
                  <div className="space-y-2 pt-2 border-t border-white/10">
                    <AnimatePresence mode="wait">
                      {adminView === 'main' && (
                        <motion.div 
                          key="main"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="space-y-1"
                        >
                          <button 
                            onClick={() => setAdminView('matrix')}
                            className="w-full text-left px-3 py-2 text-[10px] font-bold text-slate-400 hover:text-white uppercase transition-colors flex items-center justify-between group"
                          >
                            User Access Matrix <ChevronRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                          </button>
                          <button 
                            onClick={() => setAdminView('logs')}
                            className="w-full text-left px-3 py-2 text-[10px] font-bold text-slate-400 hover:text-white uppercase transition-colors flex items-center justify-between group"
                          >
                            System Audit Logs <ChevronRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                          </button>
                          <button 
                            className="w-full text-left px-3 py-2 text-[10px] font-bold text-red-400 hover:text-red-300 uppercase transition-colors mt-2" 
                            onClick={() => { setIsAdmin(false); setAdminView('main'); }}
                          >
                            Terminate Session
                          </button>
                        </motion.div>
                      )}

                      {adminView === 'matrix' && (
                        <motion.div 
                          key="matrix"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="space-y-3"
                        >
                          <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 border-b border-white/5 pb-2">Access Control Matrix</h4>
                          <div className="space-y-2">
                            {permissions.map((p) => (
                              <div key={p.id} className="space-y-1.5 p-2 bg-white/5 rounded">
                                <span className="text-[10px] font-bold text-slate-300 block">{p.action}</span>
                                <div className="flex gap-2">
                                  {(['admin', 'officer', 'viewer'] as const).map(role => (
                                    <button
                                      key={role}
                                      onClick={() => togglePermission(p.id, role)}
                                      className={cn(
                                        "px-1.5 py-0.5 rounded text-[8px] font-bold uppercase transition-colors",
                                        p[role] ? "bg-emerald-500/20 text-emerald-400" : "bg-red-500/10 text-red-400/50"
                                      )}
                                    >
                                      {role}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      )}

                      {adminView === 'logs' && (
                        <motion.div 
                          key="logs"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="space-y-3"
                        >
                          <div className="flex items-center justify-between mb-2 border-b border-white/5 pb-2">
                            <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">System Audit Log</h4>
                            <div className="flex items-center gap-1.5">
                               <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                               <span className="text-[8px] font-bold text-emerald-500">LIVE</span>
                            </div>
                          </div>
                          <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1 custom-scrollbar">
                             {auditLogs.map(log => (
                               <div key={log.id} className="text-[9px] font-mono border-l border-white/10 pl-2 space-y-0.5">
                                  <div className="flex justify-between text-slate-500 italic">
                                     <span>{log.user}</span>
                                     <span>{new Date(log.timestamp).toLocaleTimeString()}</span>
                                  </div>
                                  <div className={cn(
                                    "font-bold",
                                    log.level === 'security' ? "text-orange-400" : "text-slate-300"
                                  )}>
                                    {'>'} {log.action}
                                  </div>
                                </div>
                             ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Infrastructure Health */}
          <div className="bg-white rounded-sm border border-slate-200 p-6 space-y-4">
            <h3 className="font-bold text-[10px] uppercase tracking-[0.2em] text-slate-400">Infrastructure Health</h3>
            <div className="space-y-3">
              {[
                { label: 'Sovereign Cloud', status: 'Online', icon: Globe },
                { label: 'HSM Cryptography', status: 'Active', icon: Key },
                { label: 'Persistent Journal', status: 'Synced', icon: History }
              ].map(item => (
                <div key={item.label} className="flex items-center justify-between">
                   <div className="flex items-center gap-2">
                     <item.icon className="w-3.5 h-3.5 text-slate-400" />
                     <span className="text-[11px] font-bold text-slate-600">{item.label}</span>
                   </div>
                   <span className="text-[9px] font-bold text-emerald-600 uppercase bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                     {item.status}
                   </span>
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 bg-orange-50 border border-orange-100 rounded-sm flex gap-3">
            <AlertTriangle className="w-5 h-5 text-orange-500 shrink-0" />
            <p className="text-[10px] text-orange-800 font-medium leading-relaxed">
              <strong>Warning:</strong> Changes to the Sovereign Cloud data residency settings require a physical bypass key and DG level authorization.
            </p>
          </div>
        </div>
      </div>

      {/* Admin Login Modal */}
      <AnimatePresence>
        {showAdminLogin && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white w-full max-w-md rounded-sm border border-slate-200 shadow-2xl overflow-hidden"
            >
              <div className="p-6 bg-slate-900 text-white flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <Fingerprint className="w-6 h-6 text-orange-500" />
                  <h3 className="font-bold text-sm uppercase tracking-[0.2em]">High-Security Access</h3>
                </div>
                <button onClick={() => setShowAdminLogin(false)} className="text-slate-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleAdminLogin} className="p-8 space-y-6">
                <div className="space-y-4 text-center">
                   <div className="w-16 h-16 bg-slate-50 border border-slate-200 rounded-full flex items-center justify-center mx-auto">
                      <Lock className="w-8 h-8 text-slate-400" />
                   </div>
                   <p className="text-xs text-slate-500 font-medium">Please enter your Level 4 Administrative Token to unlock root configuration.</p>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Secure Admin Token</label>
                  <input 
                    type="password" 
                    value={adminKey}
                    onChange={(e) => setAdminKey(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full bg-slate-50 border border-slate-200 rounded px-4 py-3 text-sm font-mono outline-none focus:border-orange-500 transition-colors"
                    autoFocus
                  />
                </div>
                <button 
                  type="submit"
                  className="w-full bg-slate-900 text-white rounded py-3 text-[11px] font-bold uppercase tracking-widest hover:bg-slate-800 transition-all shadow-lg shadow-slate-200"
                >
                  Verify Credentials
                </button>
                <p className="text-[9px] text-slate-400 text-center uppercase tracking-tighter">
                  This session will be logged under audit trace #USR-9912-SYS
                </p>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Loader2({ className }: { className?: string }) {
  return <SettingsIcon className={cn("animate-spin", className)} />;
}

function X({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M18 6 6 18"/><path d="m6 6 12 12"/>
    </svg>
  );
}
