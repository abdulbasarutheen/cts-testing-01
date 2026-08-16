import React, { useState, useEffect, useMemo } from 'react';
import { PatientRecord, DatasetMeta, FilterState } from './types/patient';
import { fetchPatientDataset, INITIAL_FILTERS, filterRecords } from './data/dataLoader';
import { Navbar } from './components/layout/Navbar';
import { TabNavigation, TabKey } from './components/layout/TabNavigation';
import { FilterSidebar } from './components/filters/FilterSidebar';
import { ActiveFilterBar } from './components/filters/ActiveFilterBar';
import { KaplanMeierView } from './components/survival/KaplanMeierView';
import { RootCauseView } from './components/rootCause/RootCauseView';
import { FunnelView } from './components/funnel/FunnelView';
import { WhatIfSimulator } from './components/simulator/WhatIfSimulator';
import { PatientExplorerView } from './components/patients/PatientExplorerView';
import { ExecutiveInsightsView } from './components/insights/ExecutiveInsightsView';
import { ExportModal } from './components/common/ExportModal';
import { HeartPulse, AlertCircle } from 'lucide-react';

export function App() {
  const [meta, setMeta] = useState<DatasetMeta | null>(null);
  const [records, setRecords] = useState<PatientRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);
  const [activeTab, setActiveTab] = useState<TabKey>('survival');
  const [isExportOpen, setIsExportOpen] = useState<boolean>(false);

  useEffect(() => {
    async function load() {
      try {
        setIsLoading(true);
        const data = await fetchPatientDataset();
        setMeta(data.meta);
        setRecords(data.records);
        setIsLoading(false);
      } catch (err: any) {
        console.error('Failed to load dataset:', err);
        setError(err.message || 'Error loading patient journey dataset.');
        setIsLoading(false);
      }
    }
    load();
  }, []);

  const filteredRecords = useMemo(() => {
    if (records.length === 0) return [];
    return filterRecords(records, filters);
  }, [records, filters]);

  /* ---- Loading Screen ---- */
  if (isLoading) {
    return (
      <div style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        minHeight: '100vh', background: 'var(--bg-page)', gap: 16,
      }}>
        <div style={{
          width: 56, height: 56, background: 'linear-gradient(135deg, var(--brand-blue) 0%, var(--brand-blue-dark) 100%)',
          borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 4px 20px rgba(91,141,238,0.35)',
          animation: 'pulse 1.5s ease-in-out infinite',
        }}>
          <HeartPulse size={28} color="white" />
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 6 }}>
            Loading TherapyGuard
          </div>
          <div style={{ fontSize: 12.5, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
            Reading 50,000 patient journey records…
          </div>
        </div>
        <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.6} }`}</style>
      </div>
    );
  }

  /* ---- Error Screen ---- */
  if (error || !meta) {
    return (
      <div style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        minHeight: '100vh', background: 'var(--bg-page)', gap: 12, padding: 24,
      }}>
        <div style={{ background: 'var(--brand-red-light)', borderRadius: 12, padding: 16, color: 'var(--brand-red)' }}>
          <AlertCircle size={28} />
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 6 }}>
            Could not load patient dataset
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginBottom: 16 }}>
            {error || 'Unknown error'}
          </div>
          <button
            onClick={() => window.location.reload()}
            className="btn btn-primary"
            style={{ margin: '0 auto' }}
          >
            Reload
          </button>
        </div>
      </div>
    );
  }

  /* ---- Main App ---- */
  return (
    <div className="app-shell">
      {/* Top navigation bar */}
      <Navbar
        totalCount={records.length}
        filteredCount={filteredRecords.length}
        onOpenExport={() => setIsExportOpen(true)}
        isSidebarOpen={false}
        onToggleSidebar={() => {}}
      />

      {/* Tab bar */}
      <TabNavigation activeTab={activeTab} onSelectTab={setActiveTab} />

      {/* Active filter chips */}
      <ActiveFilterBar
        filters={filters}
        onFilterChange={setFilters}
        filteredCount={filteredRecords.length}
        totalCount={records.length}
      />

      <div className="app-body">
        {/* Left sidebar with filters */}
        <FilterSidebar
          meta={meta}
          filters={filters}
          onFilterChange={setFilters}
          filteredCount={filteredRecords.length}
          isOpen={true}
          onClose={() => {}}
        />

        {/* Main content */}
        <main className="app-main">
          {activeTab === 'survival'  && <KaplanMeierView records={filteredRecords} />}
          {activeTab === 'rootcause' && <RootCauseView records={filteredRecords} />}
          {activeTab === 'funnel'    && <FunnelView records={filteredRecords} />}
          {activeTab === 'simulator' && <WhatIfSimulator records={filteredRecords} />}
          {activeTab === 'patients'  && <PatientExplorerView records={filteredRecords} />}
          {activeTab === 'insights'  && <ExecutiveInsightsView records={filteredRecords} />}
        </main>
      </div>

      <ExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        filteredRecords={filteredRecords}
        filters={filters}
      />
    </div>
  );
}

export default App;
