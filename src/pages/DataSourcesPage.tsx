import { Database, ExternalLink, RefreshCw, ShieldCheck, Layers } from 'lucide-react';
import { dataSources } from '../data/dataSources';

const DataSourcesPage = () => {
  return (
    <div className="min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 flex items-center justify-center mx-auto mb-4">
            <Database className="w-8 h-8 text-emerald-400" />
          </div>
          <h1 className="text-3xl font-bold mb-2">Data Sources</h1>
          <p className="text-slate-400 max-w-2xl mx-auto">
            Every figure on CouncilWatch UK comes from a verified public source. These are the
            FOI and open-data platforms we use, how often each is refreshed, and what it covers.
          </p>
        </div>

        <div className="glass-card rounded-xl p-4 mb-8 flex items-start gap-3 border border-emerald-500/20">
          <ShieldCheck className="w-5 h-5 text-emerald-400 mt-0.5 flex-shrink-0" />
          <p className="text-sm text-slate-300">
            <strong className="text-emerald-400">No invented data.</strong> If a source fails to
            load, we surface the error rather than substitute a plausible value. All figures are
            traceable to one of the sources below.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {dataSources.map((source) => (
            <div key={source.id} className="glass-card rounded-xl p-6 flex flex-col">
              <div className="flex items-start justify-between gap-3 mb-3">
                <h3 className="text-lg font-semibold text-slate-200">{source.name}</h3>
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-400 hover:text-emerald-300 flex-shrink-0"
                  aria-label={`Open ${source.name}`}
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>

              <p className="text-sm text-slate-400 mb-4">{source.description}</p>

              <div className="flex flex-wrap gap-2 mb-4">
                {source.dataType.map((t) => (
                  <span
                    key={t}
                    className="px-2 py-1 rounded-md bg-slate-800 text-slate-300 text-xs border border-slate-700"
                  >
                    {t}
                  </span>
                ))}
              </div>

              <div className="mt-auto space-y-2 text-xs text-slate-400">
                <div className="flex items-center gap-2">
                  <RefreshCw className="w-3 h-3 text-cyan-400" />
                  <span>{source.updateFrequency}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Layers className="w-3 h-3 text-purple-400" />
                  <span>{source.coverage}</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-3 h-3 text-emerald-400" />
                  <span>{source.license}</span>
                </div>
              </div>

              <p className="mt-4 text-xs text-slate-500 border-t border-slate-700/50 pt-3">
                {source.usage}
              </p>
            </div>
          ))}
        </div>

        <p className="text-center text-xs text-slate-500 mt-10">
          Integration status: catalogue and refresh plan defined. Live ingestion is in progress
          (see docs/PLAN.md).
        </p>
      </div>
    </div>
  );
};

export default DataSourcesPage;