import React, { useState, useMemo } from 'react';
import { PatientRecord } from '../../types/patient';
import { PatientJourneyDrawer } from './PatientJourneyDrawer';
import { Search, ChevronLeft, ChevronRight, ArrowUpDown, ExternalLink } from 'lucide-react';

interface PatientExplorerViewProps { records: PatientRecord[]; }

export const PatientExplorerView: React.FC<PatientExplorerViewProps> = ({ records }) => {
  const [selected, setSelected] = useState<PatientRecord | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'retained' | 'dropped'>('all');
  const [sortField, setSortField] = useState<keyof PatientRecord>('risk_score');
  const [sortAsc, setSortAsc] = useState(false);
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 25;

  const filtered = useMemo(() => {
    return records
      .filter(r => {
        if (statusFilter === 'retained' && r.dropoff) return false;
        if (statusFilter === 'dropped' && !r.dropoff) return false;
        if (search.trim()) {
          const q = search.toLowerCase();
          return r.id.toLowerCase().includes(q) || r.disease.toLowerCase().includes(q) || r.drug.toLowerCase().includes(q) || r.insurance.toLowerCase().includes(q);
        }
        return true;
      })
      .sort((a, b) => {
        const va = a[sortField], vb = b[sortField];
        if (typeof va === 'number' && typeof vb === 'number') return sortAsc ? va - vb : vb - va;
        return sortAsc ? String(va).localeCompare(String(vb)) : String(vb).localeCompare(String(va));
      });
  }, [records, search, statusFilter, sortField, sortAsc]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const sort = (f: keyof PatientRecord) => {
    if (sortField === f) setSortAsc(!sortAsc);
    else { setSortField(f); setSortAsc(false); }
  };

  const riskColor = (score: number) => score > 70 ? '#f45a5a' : score > 40 ? '#f6a623' : '#38c775';
  const riskLabel = (score: number) => score > 70 ? 'High Risk' : score > 40 ? 'Medium Risk' : 'Low Risk';

  return (
    <div className="content-page animate-in">
      {/* Toolbar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
        <div className="search-box" style={{ flex: 1, minWidth: 240, maxWidth: 360 }}>
          <Search size={14} color="var(--text-muted)" />
          <input
            type="text"
            placeholder="Search patient ID, disease, drug…"
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
          />
        </div>

        <div style={{ display: 'flex', gap: 6 }}>
          {(['all', 'retained', 'dropped'] as const).map(s => (
            <button
              key={s}
              className={`btn btn-sm ${statusFilter === s ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => { setStatusFilter(s); setPage(1); }}
              style={{ textTransform: 'capitalize' }}
            >
              {s === 'all' ? `All (${records.length.toLocaleString()})` : s === 'retained' ? `Retained (${records.filter(r => !r.dropoff).length.toLocaleString()})` : `Dropped (${records.filter(r => r.dropoff).length.toLocaleString()})`}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th onClick={() => sort('id')} style={{ cursor: 'pointer' }}><div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>Patient ID <ArrowUpDown size={10} /></div></th>
                <th onClick={() => sort('disease')} style={{ cursor: 'pointer' }}><div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>Diagnosis & Drug <ArrowUpDown size={10} /></div></th>
                <th>Insurance & Copay</th>
                <th>Prior Auth</th>
                <th onClick={() => sort('days')} style={{ cursor: 'pointer' }}><div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>Days on Therapy <ArrowUpDown size={10} /></div></th>
                <th>Outcome</th>
                <th onClick={() => sort('risk_score')} style={{ cursor: 'pointer', textAlign: 'center' }}><div style={{ display: 'flex', alignItems: 'center', gap: 4, justifyContent: 'center' }}>Risk <ArrowUpDown size={10} /></div></th>
                <th style={{ textAlign: 'center' }}>View</th>
              </tr>
            </thead>
            <tbody>
              {paged.map(p => (
                <tr key={p.id} style={{ cursor: 'pointer' }} onClick={() => setSelected(p)}>
                  <td>
                    <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--brand-blue)', fontSize: 12 }}>{p.id}</span>
                  </td>
                  <td>
                    <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: 12.5 }}>{p.disease}</div>
                    <div style={{ color: 'var(--text-muted)', fontSize: 11 }}>{p.drug} · {p.severity}</div>
                  </td>
                  <td>
                    <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>{p.insurance}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{p.copay_cohort} (${p.copay})</div>
                  </td>
                  <td>
                    <span style={{
                      display: 'inline-block',
                      padding: '2px 8px',
                      borderRadius: 99,
                      fontSize: 11,
                      fontWeight: 700,
                      fontFamily: 'var(--font-mono)',
                      background: p.pa_stat === 'Approved' ? '#e6f7ef' : p.pa_stat === 'Denied' ? '#fff0f0' : p.pa_stat === 'Delayed' ? '#fff8e6' : 'var(--bg-surface)',
                      color: p.pa_stat === 'Approved' ? '#22a05e' : p.pa_stat === 'Denied' ? '#d43f3f' : p.pa_stat === 'Delayed' ? '#b07700' : 'var(--text-muted)',
                    }}>
                      {p.pa_stat}
                    </span>
                  </td>
                  <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--text-primary)' }}>
                    {p.days}d
                  </td>
                  <td>
                    {p.dropoff ? (
                      <div>
                        <span style={{ fontSize: 11, fontWeight: 700, color: '#d43f3f', background: '#fff0f0', padding: '2px 7px', borderRadius: 99 }}>Dropped Out</span>
                        {p.fill_fail && <div style={{ fontSize: 10.5, color: 'var(--text-muted)', marginTop: 2 }}>{p.fill_fail}</div>}
                      </div>
                    ) : (
                      <span style={{ fontSize: 11, fontWeight: 700, color: '#22a05e', background: '#e6f7ef', padding: '2px 7px', borderRadius: 99 }}>Retained</span>
                    )}
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <span style={{ fontSize: 11, fontWeight: 700, color: riskColor(p.risk_score), background: `${riskColor(p.risk_score)}18`, padding: '2px 8px', borderRadius: 99, whiteSpace: 'nowrap' }}>
                      {riskLabel(p.risk_score)}
                    </span>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <button
                      onClick={e => { e.stopPropagation(); setSelected(p); }}
                      style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-light)', borderRadius: 7, padding: '4px 7px', cursor: 'pointer', color: 'var(--brand-blue)', display: 'inline-flex', alignItems: 'center' }}
                    >
                      <ExternalLink size={13} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="pagination">
          <span>
            Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of <strong>{filtered.length.toLocaleString()}</strong> patients
          </span>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <button className="btn btn-ghost btn-sm" onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1} style={{ padding: '4px 8px' }}>
              <ChevronLeft size={14} />
            </button>
            <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-primary)', fontWeight: 700, fontSize: 12 }}>
              {page} / {totalPages}
            </span>
            <button className="btn btn-ghost btn-sm" onClick={() => setPage(Math.min(totalPages, page + 1))} disabled={page === totalPages} style={{ padding: '4px 8px' }}>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {selected && <PatientJourneyDrawer patient={selected} onClose={() => setSelected(null)} />}
    </div>
  );
};
