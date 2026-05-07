/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Shell } from './components/layout/Shell';
import { Dashboard } from './pages/Dashboard';
import { TenderDetails } from './pages/TenderDetails';
import { BidderEvaluation } from './pages/BidderEvaluation';
import { DocumentIngestion } from './pages/DocumentIngestion';
import { Settings } from './pages/Settings';
import { GlobalSearch } from './pages/GlobalSearch';

export default function App() {
  const [currentPath, setCurrentPath] = useState('/');
  const [view, setView] = useState<'dashboard' | 'tender' | 'evaluation' | 'ingest' | 'settings' | 'search'>('dashboard');
  const [selectedBidderId, setSelectedBidderId] = useState<string | undefined>(undefined);
  const [selectedTenderId, setSelectedTenderId] = useState<string | undefined>(undefined);

  const handleNavigate = (path: string) => {
    setCurrentPath(path);
    if (path === '/') setView('dashboard');
    else if (path === '/tenders') setView('tender');
    else if (path === '/settings') setView('settings');
    else if (path === '/search') setView('search');
  };

  return (
    <Shell activePath={currentPath} onNavigate={handleNavigate}>
      {view === 'dashboard' && (
        <Dashboard 
          onViewTender={(id) => {
            setSelectedTenderId(id);
            setView('tender');
          }}
          onStartExtraction={() => setView('ingest')}
        />
      )}
      {view === 'tender' && (
        <TenderDetails 
          tenderId={selectedTenderId}
          onBack={() => setView('dashboard')} 
          onEvaluate={(id) => {
            setSelectedBidderId(id);
            setView('evaluation');
          }}
        />
      )}
      {view === 'evaluation' && (
         <BidderEvaluation bidderId={selectedBidderId} onBack={() => setView('tender')} />
      )}
      {view === 'ingest' && (
         <DocumentIngestion 
           onBack={() => setView('tender')} 
           onComplete={(data) => {
             console.log("Data extracted:", data);
             setView('tender');
           }} 
         />
      )}
      {view === 'settings' && (
        <Settings />
      )}
      {view === 'search' && (
        <GlobalSearch />
      )}
    </Shell>
  );
}

