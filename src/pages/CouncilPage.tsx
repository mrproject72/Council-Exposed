import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { ArrowLeft, MapPin, Users, PoundSterling, TrendingUp, AlertTriangle, Building, FileText, ExternalLink, Shield } from 'lucide-react';
import { councils, getSeverityColor, getSeverityLabel } from '../data/councils';
import { sampleReports, sampleActions } from '../data/community';
import { loadCouncilTax, type CouncilTaxData } from '../services/councilTax';
import { loadMp, type MpData } from '../services/mp';

const COLORS = ['#10b981', '#06b6d4', '#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444', '#ec4899', '#6366f1'];

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');

const CouncilPage = () => {
  const { id } = useParams<{ id: string }>();
  const council = councils.find(c => c.id === id);
  const [tax, setTax] = useState<CouncilTaxData | null>(null);
  const [taxError, setTaxError] = useState<string | null>(null);
  const [mpData, setMpData] = useState<MpData | null>(null);
  const [mpError, setMpError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadCouncilTax()
      .then((d) => { if (!cancelled) setTax(d); })
      .catch((e) => { if (!cancelled) setTaxError(e instanceof Error ? e.message : 'Failed to load council tax'); });
    loadMp()
      .then((d) => { if (!cancelled) setMpData(d); })
      .catch((e) => { if (!cancelled) setMpError(e instanceof Error ? e.message : 'Failed to load MP'); });
    return () => { cancelled = true; };
  }, []);

  if (!council) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Council not found</h1>
          <Link to="/map" className="text-emerald-400 hover:text-emerald-300">← Back to map</Link>
        </div>
      </div>
    );
  }

  const councilReports = sampleReports.filter(r => r.councilId === council.id);
  const councilActions = sampleActions.filter(a => a.councilId === council.id);
  const severityColor = getSeverityColor(council.issues);
  const realTax = tax?.data[council.ladCode];
  const realMp = mpData?.data[council.ladCode];

  const pieData = council.budget.categories.map(cat => ({
    name: cat.name,
    value: cat.percentage,
    amount: cat.amount
  }));

  const barData = council.budget.categories.map(cat => ({
    name: cat.name.length > 12 ? cat.name.substring(0, 12) + '...' : cat.name,
    fullName: cat.name,
    amount: cat.amount / 1000000,
  }));

  return (
    <div className="min-h-screen pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link to="/map" className="p-2 glass-card rounded-lg hover:bg-slate-700 transition-all">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex-1">
            <h1 className="text-3xl font-bold">{council.name}</h1>
            <div className="flex items-center gap-4 text-sm text-slate-400 mt-1">
              <span className="flex items-center gap-1"><MapPin className="w-4 h-4" />{council.region}</span>
              <span className="flex items-center gap-1"><Building className="w-4 h-4" />{council.type}</span>
              <span className="flex items-center gap-1"><Users className="w-4 h-4" />{council.population.toLocaleString()} residents</span>
            </div>
          </div>
          <div 
            className="px-4 py-2 rounded-xl font-semibold text-white"
            style={{ backgroundColor: severityColor }}
          >
            {getSeverityLabel(council.issues)}
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="glass-card rounded-xl p-6">
            <div className="flex items-center gap-2 text-slate-400 text-sm mb-2">
              <PoundSterling className="w-4 h-4" /> Council Tax (Band D)
            </div>
            {realTax ? (
              <>
                <div className="text-2xl font-bold">£{realTax.bandD.toLocaleString()}</div>
                <div className="text-sm text-red-400 mt-1 flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" />
                  +{realTax.percentageChange}% from £{realTax.previousYear.toLocaleString()}
                </div>
                <a
                  href={tax!.source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-block text-[11px] text-slate-500 hover:text-emerald-400"
                >
                  Source: MHCLG, {tax!.year}
                </a>
              </>
            ) : taxError ? (
              <p className="text-sm text-red-400">Council tax data failed to load: {taxError}</p>
            ) : (
              <p className="text-sm text-slate-500">Council tax data not available for this council.</p>
            )}
          </div>

          <div className="glass-card rounded-xl p-6">
            <div className="flex items-center gap-2 text-slate-400 text-sm mb-2">
              <PoundSterling className="w-4 h-4" /> Total Budget
            </div>
            <div className="text-2xl font-bold">£{(council.budget.total / 1000000).toFixed(0)}M</div>
            <div className="text-sm text-slate-500 mt-1">
              £{Math.round(council.budget.total / council.population)} per resident
            </div>
          </div>

          <div className="glass-card rounded-xl p-6">
            <div className="flex items-center gap-2 text-slate-400 text-sm mb-2">
              <AlertTriangle className="w-4 h-4" /> Total Issues
            </div>
            <div className="text-2xl font-bold">{council.issues.total}</div>
            <div className="text-sm text-red-400 mt-1">
              {council.issues.critical} critical • {council.issues.major} major
            </div>
          </div>

          <div className="glass-card rounded-xl p-6">
            <div className="flex items-center gap-2 text-slate-400 text-sm mb-2">
              <Shield className="w-4 h-4" /> Your MP
            </div>
            {realMp ? (
              <>
                <div className="text-lg font-bold">{realMp.mp}</div>
                <div className="text-sm text-slate-400 mt-1">
                  {realMp.party} • {realMp.constituency}
                </div>
                <a
                  href={mpData!.source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-block text-[11px] text-slate-500 hover:text-emerald-400"
                >
                  Source: UK Parliament
                </a>
              </>
            ) : mpError ? (
              <p className="text-sm text-red-400">MP data failed to load: {mpError}</p>
            ) : (
              <p className="text-sm text-slate-500">MP data not available for this council.</p>
            )}
          </div>
        </div>

        {/* MP detail */}
        {realMp && (
          <div className="glass-card rounded-xl p-6 mb-8">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-emerald-400" />
              Your MP
            </h3>
            <div className="flex flex-col sm:flex-row gap-6">
              {realMp.memberId ? (
                <img
                  src={`https://members-api.parliament.uk/api/Members/${realMp.memberId}/Portrait?cropType=FullSize&webVersion=true`}
                  alt={realMp.mp}
                  className="w-24 h-24 rounded-xl object-cover bg-slate-800"
                />
              ) : null}
              <div className="flex-1">
                <p className="text-xl font-bold text-slate-100">{realMp.mp}</p>
                <p className="text-sm text-slate-400">
                  {realMp.party} · {realMp.constituency}
                </p>
                <div className="mt-2 space-y-1 text-sm text-slate-300">
                  {realMp.email && <p>{realMp.email}</p>}
                  {realMp.phone && <p>{realMp.phone}</p>}
                </div>
                <div className="mt-4 flex flex-wrap gap-3 text-sm">
                  {realMp.memberId && (
                    <>
                      <a href={`https://www.theyworkforyou.com/mp/${realMp.memberId}/${slug(realMp.mp)}/${slug(realMp.constituency)}`} target="_blank" rel="noopener noreferrer" className="text-emerald-400 hover:text-emerald-300">TheyWorkForYou</a>
                      <a href={`https://members.parliament.uk/member/${realMp.memberId}`} target="_blank" rel="noopener noreferrer" className="text-emerald-400 hover:text-emerald-300">Parliament profile</a>
                      <a href={`https://members.parliament.uk/member/${realMp.memberId}/voting`} target="_blank" rel="noopener noreferrer" className="text-emerald-400 hover:text-emerald-300">Voting record</a>
                      <a href={`https://members.parliament.uk/member/${realMp.memberId}/registeredinterests`} target="_blank" rel="noopener noreferrer" className="text-emerald-400 hover:text-emerald-300">Interests</a>
                    </>
                  )}
                  <a href="https://www.writetothem.com/" target="_blank" rel="noopener noreferrer" className="text-emerald-400 hover:text-emerald-300">Write to your MP</a>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Spending Pie Chart */}
          <div className="glass-card rounded-xl p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <PoundSterling className="w-5 h-5 text-emerald-400" />
              Budget Breakdown
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={110}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {pieData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: number, name: string) => [`${value}%`, name]}
                  contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                  itemStyle={{ color: '#e2e8f0' }}
                />
                <Legend 
                  wrapperStyle={{ fontSize: '11px' }}
                  formatter={(value) => <span className="text-slate-300">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Spending Bar Chart */}
          <div className="glass-card rounded-xl p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-cyan-400" />
              Spending by Category (£M)
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={barData} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis type="number" stroke="#94a3b8" fontSize={11} />
                <YAxis type="category" dataKey="name" stroke="#94a3b8" fontSize={10} width={100} />
                <Tooltip 
                  formatter={(value: number) => [`£${value.toFixed(0)}M`, 'Spending']}
                  contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                  itemStyle={{ color: '#e2e8f0' }}
                />
                <Bar dataKey="amount" fill="#10b981" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Issues Breakdown */}
        <div className="glass-card rounded-xl p-6 mb-8">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-400" />
            Issue Severity Breakdown
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-red-400">{council.issues.critical}</div>
              <div className="text-xs text-slate-400 mt-1">Critical</div>
              <div className="w-full bg-slate-800 rounded-full h-2 mt-2">
                <div className="bg-red-500 h-2 rounded-full" style={{ width: `${(council.issues.critical / council.issues.total) * 100}%` }} />
              </div>
            </div>
            <div className="bg-orange-500/10 border border-orange-500/20 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-orange-400">{council.issues.major}</div>
              <div className="text-xs text-slate-400 mt-1">Major</div>
              <div className="w-full bg-slate-800 rounded-full h-2 mt-2">
                <div className="bg-orange-500 h-2 rounded-full" style={{ width: `${(council.issues.major / council.issues.total) * 100}%` }} />
              </div>
            </div>
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-amber-400">{council.issues.moderate}</div>
              <div className="text-xs text-slate-400 mt-1">Moderate</div>
              <div className="w-full bg-slate-800 rounded-full h-2 mt-2">
                <div className="bg-amber-500 h-2 rounded-full" style={{ width: `${(council.issues.moderate / council.issues.total) * 100}%` }} />
              </div>
            </div>
            <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-green-400">{council.issues.minor}</div>
              <div className="text-xs text-slate-400 mt-1">Minor</div>
              <div className="w-full bg-slate-800 rounded-full h-2 mt-2">
                <div className="bg-green-500 h-2 rounded-full" style={{ width: `${(council.issues.minor / council.issues.total) * 100}%` }} />
              </div>
            </div>
          </div>
        </div>

        {/* Reports & Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Reports */}
          <div className="glass-card rounded-xl p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-red-400" />
              Recent Reports ({councilReports.length})
            </h3>
            {councilReports.length > 0 ? (
              <div className="space-y-3">
                {councilReports.map((report) => (
                  <div key={report.id} className="bg-slate-800/50 rounded-lg p-3 border border-slate-700/50">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                        report.severity === 'critical' ? 'bg-red-500/20 text-red-400' :
                        report.severity === 'major' ? 'bg-orange-500/20 text-orange-400' :
                        report.severity === 'moderate' ? 'bg-amber-500/20 text-amber-400' :
                        'bg-green-500/20 text-green-400'
                      }`}>
                        {report.severity.toUpperCase()}
                      </span>
                      <span className="text-xs text-slate-500">{report.submittedAt}</span>
                    </div>
                    <h4 className="text-sm font-medium text-slate-200">{report.title}</h4>
                    <div className="flex items-center gap-3 mt-2 text-xs text-slate-500">
                      <span>👍 {report.upvotes}</span>
                      <span>💬 {report.comments}</span>
                      <span className="capitalize">{report.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-slate-500 text-sm">No reports filed for this council yet.</p>
            )}
            <Link to="/report" className="mt-4 inline-flex items-center gap-2 text-sm text-emerald-400 hover:text-emerald-300">
              <FileText className="w-4 h-4" /> File a new report
            </Link>
          </div>

          {/* Actions */}
          <div className="glass-card rounded-xl p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-cyan-400" />
              Community Actions ({councilActions.length})
            </h3>
            {councilActions.length > 0 ? (
              <div className="space-y-3">
                {councilActions.map((action) => (
                  <div key={action.id} className="bg-slate-800/50 rounded-lg p-3 border border-slate-700/50">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                        action.type === 'protest' ? 'bg-red-500/20 text-red-400' :
                        action.type === 'legal-action' ? 'bg-purple-500/20 text-purple-400' :
                        action.type === 'petition' ? 'bg-blue-500/20 text-blue-400' :
                        action.type === 'foi-request' ? 'bg-emerald-500/20 text-emerald-400' :
                        'bg-slate-500/20 text-slate-400'
                      }`}>
                        {action.type.replace('-', ' ').toUpperCase()}
                      </span>
                      <span className="text-xs text-slate-500">{action.date}</span>
                    </div>
                    <h4 className="text-sm font-medium text-slate-200">{action.title}</h4>
                    <div className="flex items-center gap-3 mt-2 text-xs text-slate-500">
                      <span>👥 {action.participants} participants</span>
                      <span className="capitalize">{action.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-slate-500 text-sm">No community actions organized yet.</p>
            )}
            <Link to="/community" className="mt-4 inline-flex items-center gap-2 text-sm text-cyan-400 hover:text-cyan-300">
              <Shield className="w-4 h-4" /> Join or create action
            </Link>
          </div>
        </div>

        {/* External Data Links */}
        <div className="glass-card rounded-xl p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <ExternalLink className="w-5 h-5 text-slate-400" />
            Official Data Sources
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            <a href={`https://www.whatdotheyknow.com/body/${council.id}_council`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 p-3 bg-slate-800/50 rounded-lg border border-slate-700/50 hover:border-emerald-500/30 transition-all text-sm">
              <ExternalLink className="w-4 h-4 text-emerald-400" />
              <span>WhatDoTheyKnow - FOI Requests</span>
            </a>
            <a href={`https://www.theyworkforyou.com/mp/?constituency=${encodeURIComponent(council.constituency)}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 p-3 bg-slate-800/50 rounded-lg border border-slate-700/50 hover:border-emerald-500/30 transition-all text-sm">
              <ExternalLink className="w-4 h-4 text-cyan-400" />
              <span>TheyWorkForYou - MP Profile</span>
            </a>
            <a href={`https://www.gov.uk/government/statistical-data-sets/live-tables-on-local-government-finance`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 p-3 bg-slate-800/50 rounded-lg border border-slate-700/50 hover:border-emerald-500/30 transition-all text-sm">
              <ExternalLink className="w-4 h-4 text-amber-400" />
              <span>GOV.UK - Council Tax Data</span>
            </a>
            <a href={`https://www.data.gov.uk/dataset/b7e5bb16-dc43-44d3-979d-529fd7f5af13/council-spending-over-500`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 p-3 bg-slate-800/50 rounded-lg border border-slate-700/50 hover:border-emerald-500/30 transition-all text-sm">
              <ExternalLink className="w-4 h-4 text-purple-400" />
              <span>data.gov.uk - Spending Data</span>
            </a>
            <a href={`https://lginform.local.gov.uk/`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 p-3 bg-slate-800/50 rounded-lg border border-slate-700/50 hover:border-emerald-500/30 transition-all text-sm">
              <ExternalLink className="w-4 h-4 text-pink-400" />
              <span>LG Inform - Performance Data</span>
            </a>
            <a href={`https://www.civaccount.co.uk/`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 p-3 bg-slate-800/50 rounded-lg border border-slate-700/50 hover:border-emerald-500/30 transition-all text-sm">
              <ExternalLink className="w-4 h-4 text-blue-400" />
              <span>CivAccount - Budget Data</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CouncilPage;
