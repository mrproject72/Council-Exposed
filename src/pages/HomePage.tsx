import { Link } from 'react-router-dom';
import { Shield, Map, FileText, Users, AlertTriangle, TrendingUp, Database, ArrowRight } from 'lucide-react';
import { councils } from '../data/councils';
import { sampleReports, sampleActions } from '../data/community';

const HomePage = () => {
  const totalIssues = councils.reduce((sum, c) => sum + c.issues.total, 0);
  const criticalIssues = councils.reduce((sum, c) => sum + c.issues.critical, 0);
  const avgTaxRise = (councils.reduce((sum, c) => sum + c.councilTax.percentageChange, 0) / councils.length).toFixed(1);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/20 via-transparent to-red-900/20" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-900/10 via-transparent to-transparent" />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-32">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 text-sm mb-6">
              <AlertTriangle className="w-4 h-4" />
              <span>{criticalIssues} critical issues reported across UK councils</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold mb-4">
              <span className="bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-400 bg-clip-text text-transparent">
                CouncilWatch UK
              </span>
            </h1>

            <p className="text-2xl md:text-3xl font-semibold text-slate-200 mb-6">
              We are watching you!
            </p>

            <p className="text-xl text-slate-400 max-w-3xl mx-auto mb-10">
              People power and public servant accountability. We will use all the legal force we
              have to tackle illegal actions, corruption, improper spending, tax rises and demand
              transparency.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/map"
                className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-emerald-500 to-cyan-500 text-white font-semibold rounded-xl hover:from-emerald-600 hover:to-cyan-600 transition-all shadow-lg shadow-emerald-500/25"
              >
                <Map className="w-5 h-5" />
                Explore Council Map
              </Link>
              <Link
                to="/report"
                className="inline-flex items-center gap-2 px-8 py-4 bg-slate-800 border border-slate-700 text-slate-200 font-semibold rounded-xl hover:bg-slate-700 transition-all"
              >
                <FileText className="w-5 h-5" />
                Report an Issue
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="relative -mt-16 z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="glass-card rounded-2xl p-6 text-center">
            <div className="text-3xl font-bold text-emerald-400">{totalIssues.toLocaleString()}</div>
            <div className="text-sm text-slate-400 mt-1">Issues Reported</div>
          </div>
          <div className="glass-card rounded-2xl p-6 text-center">
            <div className="text-3xl font-bold text-red-400">{criticalIssues}</div>
            <div className="text-sm text-slate-400 mt-1">Critical Issues</div>
          </div>
          <div className="glass-card rounded-2xl p-6 text-center">
            <div className="text-3xl font-bold text-amber-400">{avgTaxRise}%</div>
            <div className="text-sm text-slate-400 mt-1">Avg Council Tax Rise</div>
          </div>
          <div className="glass-card rounded-2xl p-6 text-center">
            <div className="text-3xl font-bold text-cyan-400">{sampleActions.length}</div>
            <div className="text-sm text-slate-400 mt-1">Active Campaigns</div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <h2 className="text-3xl font-bold text-center mb-4">How CouncilWatch Works</h2>
        <p className="text-slate-400 text-center mb-16 max-w-2xl mx-auto">
          We combine open data, FOI requests, and community reporting to create the most 
          comprehensive council accountability platform in the UK.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="glass-card rounded-2xl p-8 hover:border-emerald-500/30 transition-all group">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center mb-4 group-hover:bg-emerald-500/20 transition-all">
              <Map className="w-6 h-6 text-emerald-400" />
            </div>
            <h3 className="text-xl font-semibold mb-3">Interactive Council Map</h3>
            <p className="text-slate-400">
              Explore every UK council on an interactive map. Color-coded by severity of issues, 
              with detailed spending breakdowns, council tax data, and MP information.
            </p>
          </div>

          <div className="glass-card rounded-2xl p-8 hover:border-red-500/30 transition-all group">
            <div className="w-12 h-12 rounded-xl bg-red-500/10 flex items-center justify-center mb-4 group-hover:bg-red-500/20 transition-all">
              <Shield className="w-6 h-6 text-red-400" />
            </div>
            <h3 className="text-xl font-semibold mb-3">Report & Track Issues</h3>
            <p className="text-slate-400">
              Report mismanagement, corruption, abandoned projects, or illegal actions. 
              Track investigation status and see community response with upvotes and comments.
            </p>
          </div>

          <div className="glass-card rounded-2xl p-8 hover:border-cyan-500/30 transition-all group">
            <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center mb-4 group-hover:bg-cyan-500/20 transition-all">
              <Users className="w-6 h-6 text-cyan-400" />
            </div>
            <h3 className="text-xl font-semibold mb-3">Organize Action</h3>
            <p className="text-slate-400">
              Join or create protests, legal challenges, petitions, and FOI campaigns. 
              Build community power to hold councils accountable.
            </p>
          </div>
        </div>
      </section>

      {/* Recent Critical Reports */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold">Critical Reports</h2>
          <Link to="/community" className="flex items-center gap-2 text-emerald-400 hover:text-emerald-300">
            View all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sampleReports.filter(r => r.severity === 'critical').slice(0, 3).map((report) => (
            <div key={report.id} className="glass-card rounded-xl p-6 hover:border-red-500/30 transition-all">
              <div className="flex items-center gap-2 mb-3">
                <span className="px-2 py-1 rounded-md bg-red-500/20 text-red-400 text-xs font-medium">
                  CRITICAL
                </span>
                <span className="text-xs text-slate-500">{report.submittedAt}</span>
              </div>
              <h3 className="font-semibold text-slate-200 mb-2 line-clamp-2">{report.title}</h3>
              <p className="text-sm text-slate-400 line-clamp-3 mb-4">{report.description}</p>
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>👍 {report.upvotes} • 💬 {report.comments}</span>
                <span className="text-emerald-400">{report.councilId}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Data Sources CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <div className="glass-card rounded-2xl p-8 md:p-12 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-900/20 to-cyan-900/20" />
          <div className="relative">
            <Database className="w-12 h-12 text-emerald-400 mx-auto mb-4" />
            <h2 className="text-3xl font-bold mb-4">Powered by Open Data</h2>
            <p className="text-slate-400 max-w-2xl mx-auto mb-6">
              All our data comes from verified public sources including WhatDoTheyKnow, data.gov.uk, 
              GOV.UK statistics, TheyWorkForYou, and the ONS Open Geography Portal. 
              We use Freedom of Information requests to fill gaps and ensure transparency.
            </p>
            <Link
              to="/data-sources"
              className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-xl hover:bg-emerald-500/20 transition-all"
            >
              <Database className="w-5 h-5" />
              View All Data Sources
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-slate-500 text-sm">
          <p>CouncilWatch UK — Holding local government accountable through transparency and community action.</p>
          <p className="mt-2">Data sourced from WhatDoTheyKnow, data.gov.uk, GOV.UK, TheyWorkForYou, ONS & CivAccount.</p>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;
