import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchCouncilReports, type Report as NostrReport } from '../lib/nostr';
import { loadRelayConfig } from '../lib/relayConfig';
import { checkRelays, type RelayStatus } from '../lib/relayStatus';
import { Users, FileText, Shield, MapPin, Calendar, ThumbsUp, MessageSquare } from 'lucide-react';
import CouncilSearch from '../components/CouncilSearch';
import {
  sampleReports,
  sampleActions,
  categoryLabels,
  severityLabels,
  Report,
  CommunityAction,
  Severity,
} from '../data/community';

const severityBadge: Record<Severity, string> = {
  critical: 'bg-red-500/20 text-red-400',
  major: 'bg-orange-500/20 text-orange-400',
  moderate: 'bg-amber-500/20 text-amber-400',
  minor: 'bg-green-500/20 text-green-400',
};

const actionBadge: Record<CommunityAction['type'], string> = {
  protest: 'bg-red-500/20 text-red-400',
  'legal-action': 'bg-purple-500/20 text-purple-400',
  petition: 'bg-blue-500/20 text-blue-400',
  meeting: 'bg-cyan-500/20 text-cyan-400',
  campaign: 'bg-emerald-500/20 text-emerald-400',
  'foi-request': 'bg-emerald-500/20 text-emerald-400',
};

const CommunityPage = () => {
  const [tab, setTab] = useState<'reports' | 'actions'>('reports');
  const [councilFilter, setCouncilFilter] = useState('all');
  const [councilLabel, setCouncilLabel] = useState('');
  const [severityFilter, setSeverityFilter] = useState<'all' | Severity>('all');
  const [liveReports, setLiveReports] = useState<NostrReport[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [feedError, setFeedError] = useState<string | null>(null);
  const [relayStatus, setRelayStatus] = useState<RelayStatus[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadRelayConfig()
      .then((cfg) => checkRelays(cfg.relays))
      .then((s) => { if (!cancelled) setRelayStatus(s); })
      .catch(() => { if (!cancelled) setRelayStatus(null); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (councilFilter === 'all') {
        setLiveReports(null);
        return;
      }
      setLoading(true);
      setFeedError(null);
      try {
        const cfg = await loadRelayConfig();
        const reports = await fetchCouncilReports(councilFilter, cfg.relays);
        if (!cancelled) setLiveReports(reports);
      } catch (err) {
        if (!cancelled) {
          setFeedError(err instanceof Error ? err.message : 'Failed to load feed');
          setLiveReports(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [councilFilter]);

  const reports = useMemo(
    () =>
      sampleReports.filter((r) => {
        if (councilFilter !== 'all' && r.councilId !== councilFilter) return false;
        if (severityFilter !== 'all' && r.severity !== severityFilter) return false;
        return true;
      }),
    [councilFilter, severityFilter]
  );

  const actions = useMemo(
    () => sampleActions.filter((a) => councilFilter === 'all' || a.councilId === councilFilter),
    [councilFilter]
  );

  return (
    <div className="min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <div className="w-16 h-16 rounded-2xl bg-cyan-500/10 flex items-center justify-center mx-auto mb-4">
            <Users className="w-8 h-8 text-cyan-400" />
          </div>
          <h1 className="text-3xl font-bold mb-2">Community</h1>
          <p className="text-slate-400 max-w-2xl mx-auto">
            Reports and organized actions from across the UK. Filter by council to see what is
            happening near you, then join or start an action.
          </p>
        </div>

        <div className="glass-card rounded-xl p-4 mb-8 flex flex-col sm:flex-row gap-4 sm:items-center">
          <div className="flex gap-2">
            {(['reports', 'actions'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  tab === t
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    : 'bg-slate-800 text-slate-400 border border-slate-700 hover:border-slate-600'
                }`}
              >
                {t === 'reports' ? 'Reports' : 'Actions'}
              </button>
            ))}
          </div>

          <div className="flex-1 flex flex-col sm:flex-row gap-3 sm:justify-end">
            <div className="sm:w-72">
              <CouncilSearch
                value={councilFilter === 'all' ? '' : councilFilter}
                onChange={(c) => {
                  setCouncilFilter(c?.code ?? 'all');
                  setCouncilLabel(c?.name ?? '');
                }}
                placeholder="All councils (search to filter)"
              />
            </div>

            {tab === 'reports' && (
              <select
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value as 'all' | Severity)}
                className="px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm focus:outline-none focus:border-emerald-500"
              >
                <option value="all">All severities</option>
                {Object.entries(severityLabels).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        {relayStatus && (
          <div className="flex flex-wrap items-center gap-2 mb-6 text-xs text-slate-500">
            <span>
              Relays: {relayStatus.filter((r) => r.connected).length}/{relayStatus.length} connected
            </span>
            <span className="flex items-center gap-1.5">
              {relayStatus.map((r) => (
                <span
                  key={r.url}
                  title={`${r.url} — ${r.connected ? (r.readable ? 'read/write' : 'read') : 'offline'}`}
                  className={`w-2.5 h-2.5 rounded-full ${
                    r.connected ? (r.readable ? 'bg-emerald-500' : 'bg-amber-500') : 'bg-red-500'
                  }`}
                />
              ))}
            </span>
          </div>
        )}

        {tab === 'reports' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {councilFilter === 'all' && (
              <p className="text-slate-400 text-sm col-span-full text-center py-8">Select a council above to load live reports.</p>
            )}
            {councilFilter !== 'all' && loading && (
              <p className="text-slate-400 text-sm col-span-full text-center py-8">Loading live reports...</p>
            )}
            {councilFilter !== 'all' && feedError && (
              <div role="alert" className="text-red-400 text-sm col-span-full">{feedError}</div>
            )}
            {councilFilter !== 'all' && !loading && !feedError && liveReports && liveReports.filter((r) => severityFilter === 'all' || r.severity === severityFilter).map((r: NostrReport) => (
              <div key={r.id} className="glass-card rounded-xl p-6 flex flex-col">
                <div className="flex items-center gap-2 mb-3">
                  <span className={`px-2 py-1 rounded-md text-xs font-medium ${severityBadge[r.severity as Severity]}`}>
                    {r.severity.toUpperCase()}
                  </span>
                  <span className="text-xs text-slate-500">{new Date(r.createdAt * 1000).toISOString().slice(0, 10)}</span>
                </div>
                <h3 className="font-semibold text-slate-200 mb-2 line-clamp-2">{r.title}</h3>
                <p className="text-sm text-slate-400 line-clamp-3 mb-4">{r.description}</p>
                <div className="mt-auto flex items-center justify-between text-xs text-slate-500">
                  <span className="text-emerald-400">{councilLabel}</span>
                </div>
                <div className="mt-3 text-xs text-slate-500">{categoryLabels[r.category as keyof typeof categoryLabels] ?? r.category}</div>
                {r.evidence && (
                  <a href={r.evidence} className="mt-2 text-xs text-cyan-400" target="_blank" rel="noreferrer">Evidence</a>
                )}
              </div>
            ))}
            {councilFilter !== 'all' && !loading && !feedError && liveReports && liveReports.filter((r) => severityFilter === 'all' || r.severity === severityFilter).length === 0 && (
              <p className="text-slate-500 text-sm col-span-full text-center py-8">
                No reports match these filters.
              </p>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {actions.map((action: CommunityAction) => (
              <div key={action.id} className="glass-card rounded-xl p-6">
                <div className="flex items-center gap-2 mb-3">
                  <span className={`px-2 py-1 rounded-md text-xs font-medium ${actionBadge[action.type]}`}>
                    {action.type.replace('-', ' ').toUpperCase()}
                  </span>
                  <span className="text-xs text-slate-500 flex items-center gap-1">
                    <Calendar className="w-3 h-3" /> {action.date}
                  </span>
                </div>
                <h3 className="font-semibold text-slate-200 mb-2">{action.title}</h3>
                <p className="text-sm text-slate-400 line-clamp-3 mb-4">{action.description}</p>
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> {action.location}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="w-3 h-3" /> {action.participants}
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-between text-xs">
                  <span className="text-emerald-400">{action.councilId}</span>
                  <span className="capitalize text-slate-400">{action.status}</span>
                </div>
              </div>
            ))}
            {actions.length === 0 && (
              <p className="text-slate-500 text-sm col-span-full text-center py-8">
                No actions match these filters.
              </p>
            )}
          </div>
        )}

        <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/report"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-red-500 to-orange-500 text-white font-semibold rounded-xl hover:from-red-600 hover:to-orange-600 transition-all"
          >
            <FileText className="w-5 h-5" /> Report an issue
          </Link>
          <Link
            to="/map"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-slate-800 border border-slate-700 text-slate-200 font-semibold rounded-xl hover:bg-slate-700 transition-all"
          >
            <Shield className="w-5 h-5" /> Explore council map
          </Link>
        </div>
      </div>
    </div>
  );
};

export default CommunityPage;