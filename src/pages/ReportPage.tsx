import { useState } from 'react';
import { FileText, AlertTriangle, Upload, Send, CheckCircle, Info } from 'lucide-react';
import { councils } from '../data/councils';
import { categoryLabels, severityLabels, ReportCategory, Severity } from '../data/community';
import {
  generateIdentity,
  nsecOf,
  buildReportEvent,
  signReportEvent,
  publishToRelays,
  type ReportInput,
} from '../lib/nostr';
import { loadRelayConfig } from '../lib/relayConfig';

const ReportPage = () => {
  const [formData, setFormData] = useState({
    council: '',
    title: '',
    description: '',
    category: '' as ReportCategory | '',
    severity: '' as Severity | '',
    evidence: '',
    name: '',
    email: '',
    anonymous: true,
  });
  const [submitted, setSubmitted] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [publishedNsec, setPublishedNsec] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPublishing(true);
    setError(null);
    setPublishedNsec(null);
    try {
      const cfg = await loadRelayConfig();
      const council = councils.find((c) => c.id === formData.council);
      if (!council) throw new Error('Select a council first');
      if (!formData.category || !formData.severity) {
        throw new Error('Choose a category and severity');
      }
      const identity = generateIdentity();
      const input: ReportInput = {
        councilLad: council.ladCode,
        category: formData.category as string,
        severity: formData.severity as string,
        title: formData.title,
        description: formData.description,
        evidence: formData.evidence || undefined,
      };
      const signed = signReportEvent(buildReportEvent(input, crypto.randomUUID()), identity.secretKey);
      const res = await publishToRelays(signed, cfg.relays);
      if (!formData.anonymous) {
        localStorage.setItem(
          'cw_identity',
          JSON.stringify({ publicKey: identity.publicKey, secretKey: Array.from(identity.secretKey) })
        );
        setPublishedNsec(nsecOf(identity));
      }
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Publish failed');
    } finally {
      setPublishing(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="glass-card rounded-2xl p-8 max-w-lg text-center">
          {publishedNsec && (
            <div className="mb-6 p-4 border border-amber-500/50 rounded-xl text-left">
              <p className="font-bold text-amber-400 mb-1">Save your key now.</p>
              <p className="text-sm text-slate-300 mb-2">
                This is the only way to edit or delete your report later. Store it somewhere safe.
              </p>
              <code className="break-all text-xs text-amber-300">{publishedNsec}</code>
            </div>
          )}
          <div className="w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-emerald-400" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Report Submitted</h2>
          <p className="text-slate-400 mb-6">
            Your report has been submitted successfully. Our team will review it and it will be 
            published within 24-48 hours. You'll receive updates on its status via email.
          </p>
          <div className="glass-card rounded-lg p-4 mb-6 text-left">
            <h3 className="text-sm font-semibold text-slate-300 mb-2">What happens next?</h3>
            <ol className="text-sm text-slate-400 space-y-2">
              <li>1. Report is reviewed by our moderation team</li>
              <li>2. Relevant FOI requests are filed if needed</li>
              <li>3. Report is published with severity assessment</li>
              <li>4. Community can upvote, comment, and organize action</li>
              <li>5. Council is notified and given right of reply</li>
            </ol>
          </div>
          <button
            onClick={() => setSubmitted(false)}
            className="px-6 py-3 bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 rounded-xl hover:bg-emerald-500/30 transition-all"
          >
            Submit Another Report
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="w-16 h-16 rounded-2xl bg-red-500/10 flex items-center justify-center mx-auto mb-4">
            <FileText className="w-8 h-8 text-red-400" />
          </div>
          <h1 className="text-3xl font-bold mb-2">Report a Council Issue</h1>
          <p className="text-slate-400 max-w-2xl mx-auto">
            Help hold your council accountable by reporting mismanagement, corruption, illegal actions, 
            or any concerning behavior. All reports are reviewed and verified before publication.
          </p>
        </div>

        {/* Info Banner */}
        <div className="glass-card rounded-xl p-4 mb-8 border border-emerald-500/20">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-emerald-400 mt-0.5 flex-shrink-0" />
            <div className="text-sm text-slate-300">
              <strong className="text-emerald-400">Your report matters.</strong> We cross-reference all reports with 
              publicly available data from WhatDoTheyKnow FOI requests, data.gov.uk spending records, and audit reports. 
              Evidence-based reports are prioritized. You can also file a formal FOI request through our platform.
            </div>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="glass-card rounded-xl p-6 space-y-6">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-400" />
              Issue Details
            </h2>

            {/* Council Selection */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Which council? *
              </label>
              <select
                required
                value={formData.council}
                onChange={(e) => setFormData({ ...formData, council: e.target.value })}
                className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-sm focus:outline-none focus:border-emerald-500"
              >
                <option value="">Select a council...</option>
                {councils.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Title *
              </label>
              <input
                type="text"
                required
                placeholder="Brief description of the issue"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Category *
              </label>
              <select
                required
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value as ReportCategory })}
                className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-sm focus:outline-none focus:border-emerald-500"
              >
                <option value="">Select category...</option>
                {Object.entries(categoryLabels).map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
            </div>

            {/* Severity */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Severity *
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {Object.entries(severityLabels).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setFormData({ ...formData, severity: key as Severity })}
                    className={`p-3 rounded-lg border text-left text-sm transition-all ${
                      formData.severity === key
                        ? key === 'critical' ? 'bg-red-500/20 border-red-500/50 text-red-400'
                          : key === 'major' ? 'bg-orange-500/20 border-orange-500/50 text-orange-400'
                          : key === 'moderate' ? 'bg-amber-500/20 border-amber-500/50 text-amber-400'
                          : 'bg-green-500/20 border-green-500/50 text-green-400'
                        : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Detailed Description *
              </label>
              <textarea
                required
                rows={6}
                placeholder="Provide as much detail as possible. Include dates, names (if public information), specific amounts, and any evidence you have. The more specific your report, the more likely it is to lead to action."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-sm focus:outline-none focus:border-emerald-500 resize-none"
              />
            </div>

            {/* Evidence */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Evidence / Links (optional)
              </label>
              <textarea
                rows={3}
                placeholder="Paste links to documents, news articles, FOI responses, or describe any evidence you have (documents, photos, emails, etc.)"
                value={formData.evidence}
                onChange={(e) => setFormData({ ...formData, evidence: e.target.value })}
                className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-sm focus:outline-none focus:border-emerald-500 resize-none"
              />
              <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                <Upload className="w-3 h-3" />
                <span>File uploads coming soon. For now, please paste links or describe documents.</span>
              </div>
            </div>
          </div>

          {/* Your Details */}
          <div className="glass-card rounded-xl p-6 space-y-6">
            <h2 className="text-lg font-semibold">Your Details</h2>

            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="anonymous"
                checked={formData.anonymous}
                onChange={(e) => setFormData({ ...formData, anonymous: e.target.checked })}
                className="w-4 h-4 rounded border-slate-700 bg-slate-800 text-emerald-500 focus:ring-emerald-500"
              />
              <label htmlFor="anonymous" className="text-sm text-slate-300">
                Submit anonymously (your name won't be published)
              </label>
            </div>

            {!formData.anonymous && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Name</label>
                  <input
                    type="text"
                    placeholder="Your name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Email</label>
                  <input
                    type="email"
                    placeholder="your@email.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>
            )}

            {formData.anonymous && (
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Email (for updates only - won't be published)
                </label>
                <input
                  type="email"
                  placeholder="your@email.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>
            )}
          </div>

          {/* Submit */}
          <div className="flex items-center justify-between">
            <p className="text-xs text-slate-500 max-w-md">
              By submitting, you confirm that the information provided is truthful to the best of your knowledge. 
              False reports may be removed and could result in account suspension.
            </p>
            <div className="flex flex-col items-end">
              {error && <div role="alert" className="text-red-400 text-sm mb-2">{error}</div>}
              <button
                type="submit"
                disabled={publishing}
                className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-red-500 to-orange-500 text-white font-semibold rounded-xl hover:from-red-600 hover:to-orange-600 transition-all shadow-lg shadow-red-500/25 disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                {publishing ? 'Publishing...' : 'Submit Report'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReportPage;
