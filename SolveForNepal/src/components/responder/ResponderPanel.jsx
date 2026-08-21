import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  RotateCw,
  Shield,
  Upload,
  User,
  Wrench,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useApp } from '../../context/AppContext';
import { INITIAL_RESPONDERS } from '../../data/initialData';
import { StatusBadge } from '../common/StatusBadge';
import { SeverityBadge } from '../common/SeverityBadge';

export const ResponderPanel = () => {
  const { issues, updateIssueStatus, openIssueDetail, assignResponder } = useApp();

  const [activeTab, setActiveTab] = useState('pending');
  const [resolutionModalIssue, setResolutionModalIssue] = useState(null);
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [resolutionPhoto, setResolutionPhoto] = useState('');

  const activeResponder = INITIAL_RESPONDERS[0]; // Ramesh Shrestha (KMC Ward 10)

  const responderIssues = issues.filter((i) => {
    if (activeTab === 'pending') return i.status === 'pending';
    if (activeTab === 'assigned') return i.status === 'assigned';
    if (activeTab === 'in_progress') return i.status === 'in_progress';
    return true;
  });

  const handleStartWork = (issueId) => {
    updateIssueStatus(
      issueId,
      'in_progress',
      'Field team has arrived on site. Maintenance and cleanup initiated.'
    );
  };

  const handleCompleteResolution = (e) => {
    e.preventDefault();
    if (!resolutionModalIssue) return;

    updateIssueStatus(
      resolutionModalIssue.id,
      'resolved',
      resolutionNotes || 'Hazard cleared and verified by municipal crew.',
      resolutionPhoto || null
    );

    try {
      confetti({
        particleCount: 70,
        spread: 80,
        origin: { y: 0.6 },
      });
    } catch {
      // ignore
    }
    setResolutionModalIssue(null);
    setResolutionNotes('');
    setResolutionPhoto('');
  };

  const handleResolutionPhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setResolutionPhoto(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div
      id="responderPanelView"
      className="max-w-5xl mx-auto pb-12 animate-in fade-in duration-300"
    >
      {/* Officer ID Banner */}
      <div className="bg-slate-900 text-white p-6 md:p-8 rounded-xl shadow-xs mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border border-slate-800">
        <div className="flex items-center gap-4">
          <img
            src={activeResponder.avatar}
            alt={activeResponder.name}
            className="w-16 h-16 rounded-xl object-cover border border-slate-700"
          />
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-bold uppercase tracking-wider bg-white/10 px-2 py-0.5 rounded text-slate-200">
                Official Responder Desk
              </span>
              <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                On Duty
              </span>
            </div>
            <h1 className="text-xl md:text-2xl font-bold tracking-tight">
              {activeResponder.name}
            </h1>
            <p className="text-xs text-slate-400">{activeResponder.department}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 bg-slate-800/60 p-3 rounded-xl border border-slate-700">
          <div className="text-center px-3 border-r border-slate-700">
            <p className="text-lg font-bold">
              {issues.filter((i) => i.status === 'in_progress').length}
            </p>
            <p className="text-[10px] text-slate-400 uppercase">In Progress</p>
          </div>
          <div className="text-center px-3 border-r border-slate-700">
            <p className="text-lg font-bold">
              {issues.filter((i) => i.status === 'assigned').length}
            </p>
            <p className="text-[10px] text-slate-400 uppercase">Assigned</p>
          </div>
          <div className="text-center px-3">
            <p className="text-lg font-bold">
              {issues.filter((i) => i.status === 'resolved').length}
            </p>
            <p className="text-[10px] text-slate-400 uppercase">Resolved</p>
          </div>
        </div>
      </div>

      {/* Task Queue Tabs */}
      <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-xs mb-6 flex items-center justify-between overflow-x-auto">
        <div className="flex items-center gap-2 whitespace-nowrap">
          <button
            onClick={() => setActiveTab('pending')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'pending'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            New Requests (
            {issues.filter((i) => i.status === 'pending').length})
          </button>
          <button
            onClick={() => setActiveTab('assigned')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'assigned'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Assigned Queue (
            {issues.filter((i) => i.status === 'assigned').length})
          </button>
          <button
            onClick={() => setActiveTab('in_progress')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'in_progress'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Active Field Work (
            {issues.filter((i) => i.status === 'in_progress').length})
          </button>
          <button
            onClick={() => setActiveTab('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'all'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            All Reports ({issues.length})
          </button>
        </div>
      </div>

      {/* Responder Cards List */}
      <div className="space-y-4">
        {responderIssues.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center border border-slate-200 shadow-xs">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto mb-2" />
            <h3 className="text-base font-bold text-slate-900">
              No active tasks in this queue!
            </h3>
            <p className="text-xs text-slate-500">
              All assigned issues are up to date.
            </p>
          </div>
        ) : (
          responderIssues.map((issue) => (
            <div
              key={issue.id}
              className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 md:p-6 flex flex-col md:flex-row justify-between gap-5"
            >
              <div className="flex-1 space-y-3">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                    #{issue.trackingNumber}
                  </span>
                  <SeverityBadge severity={issue.severity} />
                  <StatusBadge status={issue.status} />
                </div>

                <div>
                  <h3
                    onClick={() => openIssueDetail(issue.id)}
                    className="text-base font-bold text-slate-900 hover:text-[#dc2626] cursor-pointer transition-colors"
                  >
                    {issue.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    {issue.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#dc2626]" />
                    {issue.locationName} ({issue.ward})
                  </span>
                  <span className="flex items-center gap-1">
                    <User className="w-3.5 h-3.5" />
                    Reporter: {issue.reporterName}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col justify-between gap-3 md:w-56 border-t md:border-t-0 md:border-l border-slate-100 pt-3 md:pt-0 md:pl-5">
                {issue.reporterPhone && (
                  <a
                    href={`tel:${issue.reporterPhone}`}
                    className="w-full flex items-center justify-center gap-1.5 py-2 px-3 bg-slate-50 hover:bg-slate-100 text-slate-800 rounded-lg text-xs font-medium border border-slate-200"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#dc2626]" />
                    <span>Call Citizen</span>
                  </a>
                )}

                {issue.status === 'pending' && (
                  <button
                    onClick={() => assignResponder(issue.id, INITIAL_RESPONDERS[0].id)}
                    className="w-full py-2.5 px-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-medium shadow-xs flex items-center justify-center gap-1.5"
                  >
                    <User className="w-3.5 h-3.5" />
                    <span>Assign Team</span>
                  </button>
                )}

                {issue.status === 'assigned' && (
                  <button
                    onClick={() => handleStartWork(issue.id)}
                    className="w-full py-2.5 px-3 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-medium shadow-xs flex items-center justify-center gap-1.5"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                    <span>Start Work</span>
                  </button>
                )}

                {issue.status === 'in_progress' && (
                  <button
                    onClick={() => setResolutionModalIssue(issue)}
                    className="w-full py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-medium shadow-xs flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Resolve Issue</span>
                  </button>
                )}

                <button
                  onClick={() => openIssueDetail(issue.id)}
                  className="text-xs text-[#dc2626] font-semibold hover:underline text-center"
                >
                  View Full History →
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Resolution Modal */}
      {resolutionModalIssue && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-xs">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">
                Submit Resolution Report
              </h3>
              <button
                onClick={() => setResolutionModalIssue(null)}
                className="text-slate-400 hover:bg-slate-100 p-1 rounded-md text-sm"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-500">
              Marking ticket <strong>#{resolutionModalIssue.trackingNumber}</strong> (
              {resolutionModalIssue.title}) as resolved.
            </p>

            <form onSubmit={handleCompleteResolution} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-900 mb-1">
                  Resolution Notes & Actions Taken *
                </label>
                <textarea
                  required
                  rows={3}
                  value={resolutionNotes}
                  onChange={(e) => setResolutionNotes(e.target.value)}
                  placeholder="e.g. Cleared 2 tons of waste, sanitized area with bleaching powder, and coordinated with local school."
                  className="w-full p-3 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#dc2626] text-slate-900 placeholder:text-slate-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-900 mb-1">
                  Post-Resolution Proof Photo (Optional)
                </label>
                <div className="flex flex-col gap-2">
                  <label className="w-full flex items-center justify-center gap-2 p-3 text-xs bg-slate-50 border border-slate-200 border-dashed rounded-lg cursor-pointer hover:bg-slate-100 text-slate-600 transition-colors">
                    <Upload className="w-4 h-4 text-slate-400" />
                    <span>Upload Proof Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleResolutionPhotoUpload}
                    />
                  </label>
                  {resolutionPhoto && (
                    <div className="mt-2 h-28 rounded-lg overflow-hidden border border-slate-200 relative">
                      <img
                        src={resolutionPhoto}
                        alt="Resolved evidence"
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => setResolutionPhoto('')}
                        className="absolute top-2 right-2 bg-black/50 text-white rounded-full p-1 hover:bg-black/70"
                      >
                        ✕
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setResolutionModalIssue(null)}
                  className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-lg border border-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 text-white text-xs font-medium rounded-lg shadow-xs hover:bg-emerald-700"
                >
                  Confirm Resolution
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
