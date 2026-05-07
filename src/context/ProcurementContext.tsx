import React, { createContext, useContext, useState, ReactNode } from 'react';

export type SettingConfig = {
  vlmModel: string;
  vlmContextWindow: string;
  temperature: number;
  semanticReasoning: string;
  ocrThreshold: number;
  scanDepth: string;
  tableMode: string;
  legacyEnhancement: boolean;
  ambiguityScore: number;
  strictness: string;
  evidenceReq: string;
  approvalFlow: boolean;
  auditRollup: string;
};

type ProcurementState = {
  settings: SettingConfig;
  setSettings: (settings: SettingConfig) => void;
  extractedTenders: any[];
  addExtractedTender: (tender: any) => void;
  tenders: any[];
  addTender: (tender: any) => void;
  bidders: any[];
  addBidder: (bidder: any) => void;
  updateBidder: (id: string, updates: any) => void;
};

const ProcurementContext = createContext<ProcurementState | undefined>(undefined);

export function ProcurementProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SettingConfig>({
    vlmModel: 'Gemini 3.1 Pro (Sovereign)',
    vlmContextWindow: '1M Tokens',
    temperature: 0.1,
    semanticReasoning: 'Enhanced',
    ocrThreshold: 92,
    scanDepth: 'Recursive Layout Analysis',
    tableMode: 'Auto-Detect',
    legacyEnhancement: true,
    ambiguityScore: 85,
    strictness: 'High',
    evidenceReq: 'Multi-Contextual',
    approvalFlow: true,
    auditRollup: 'Daily'
  });

  const [extractedTenders, setExtractedTenders] = useState<any[]>([]);
  const [tenders, setTenders] = useState<any[]>([
    { id: '1', number: 'NIT-2024-CRPF-001', title: 'Construction of Barracks at Raipur', status: 'evaluating', bidders: 12, date: '2024-04-20', authority: 'CRPF' },
    { id: '2', number: 'NIT-2024-MOD-042', title: 'Supply of Tactical Boots', status: 'published', bidders: 8, date: '2024-04-18', authority: 'MOD' },
    { id: '3', number: 'NIT-2024-DRDO-882', title: 'IT Infrastructure Upgrade', status: 'completed', bidders: 15, date: '2024-04-10', authority: 'DRDO' },
    { id: '4', number: 'NIT-2024-PWD-112', title: 'Bridge Repair over Narmada - Jabalpur', status: 'published', bidders: 5, date: '2024-05-02', authority: 'PWD' },
    { id: '5', number: 'NIT-2024-CPWD-099', title: 'Solar Panel Installation for Govt. Buildings', status: 'evaluating', bidders: 18, date: '2024-05-05', authority: 'CPWD' },
    { id: '6', number: 'NIT-2024-NHAI-441', title: 'Toll Management System - Rajasthan', status: 'published', bidders: 9, date: '2024-05-06', authority: 'NHAI' }
  ]);
  const [bidders, setBidders] = useState<any[]>([
    {
       id: 'b1',
       companyName: 'Larsen & Toubro Ltd',
       technicalScore: 88,
       financialStrength: 'Strong',
       status: 'Verified',
       submissionDate: '2024-05-01'
    },
    {
       id: 'b2',
       companyName: 'Bharat Electronics Ltd',
       technicalScore: 92,
       financialStrength: 'Excellent',
       status: 'Shortlisted',
       submissionDate: '2024-05-03'
    },
    {
       id: 'b3',
       companyName: 'Shree Sai Constructions (Jabalpur)',
       technicalScore: 74,
       financialStrength: 'High',
       status: 'In Review',
       submissionDate: '2024-05-04'
    },
    {
       id: 'b4',
       companyName: 'Kalyan Infrastructure Pvt Ltd',
       technicalScore: 85,
       financialStrength: 'Verified',
       status: 'Verified',
       submissionDate: '2024-05-05'
    },
    {
       id: 'b5',
       companyName: 'Gajanan Electricals',
       technicalScore: 45,
       financialStrength: 'Weak',
       status: 'Ineligible',
       submissionDate: '2024-05-06'
    },
    {
       id: 'b6',
       companyName: 'Mehta Roadways & Logistics',
       technicalScore: 78,
       financialStrength: 'Stable',
       status: 'Verified',
       submissionDate: '2024-05-07'
    },
    {
       id: 'b7',
       companyName: 'Patel Earthmovers',
       technicalScore: 62,
       financialStrength: 'Moderate',
       status: 'In Review',
       submissionDate: '2024-05-07'
    },
    {
       id: 'b8',
       companyName: 'Venkateshwara Engineering',
       technicalScore: 81,
       financialStrength: 'Verified',
       status: 'Verified',
       submissionDate: '2024-05-08'
    },
    {
       id: 'b9',
       companyName: 'Deshmukh & Sons (Nasik)',
       technicalScore: 55,
       financialStrength: 'Good',
       status: 'In Review',
       submissionDate: '2024-05-08'
    },
    {
       id: 'b10',
       companyName: 'Bhartiya Security Services',
       technicalScore: 89,
       financialStrength: 'Very Strong',
       status: 'Shortlisted',
       submissionDate: '2024-05-09'
    },
    {
       id: 'b11',
       companyName: 'Anand Infrastructure Solutions',
       technicalScore: 72,
       financialStrength: 'Stable',
       status: 'Verified',
       submissionDate: '2024-05-09'
    },
    {
       id: 'b12',
       companyName: 'Krishna Tiles & Marbles',
       technicalScore: 94,
       financialStrength: 'Excellent',
       status: 'Shortlisted',
       submissionDate: '2024-05-10'
    },
    {
       id: 'b13',
       companyName: 'Rathi Steel Works',
       technicalScore: 68,
       financialStrength: 'Solid',
       status: 'Verified',
       submissionDate: '2024-05-10'
    }
  ]);

  const addExtractedTender = (tender: any) => {
    const newTender = { ...tender, id: Date.now().toString(), status: 'evaluating', bidders: 0, date: new Date().toISOString().split('T')[0] };
    setExtractedTenders(prev => [...prev, newTender]);
    setTenders(prev => [newTender, ...prev]);
  };

  const addTender = (tender: any) => {
    setTenders(prev => [{ ...tender, id: Date.now().toString() }, ...prev]);
  };

  const addBidder = (bidder: any) => {
    setBidders(prev => [...prev, { ...bidder, id: Date.now().toString() }]);
  };

  const updateBidder = (id: string, updates: any) => {
    setBidders(prev => prev.map(b => b.id === id ? { ...b, ...updates } : b));
  };

  return (
    <ProcurementContext.Provider value={{ 
      settings, 
      setSettings, 
      extractedTenders, 
      addExtractedTender,
      tenders,
      addTender,
      bidders,
      addBidder,
      updateBidder
    }}>
      {children}
    </ProcurementContext.Provider>
  );
}

export function useProcurement() {
  const context = useContext(ProcurementContext);
  if (context === undefined) {
    throw new Error('useProcurement must be used within a ProcurementProvider');
  }
  return context;
}
