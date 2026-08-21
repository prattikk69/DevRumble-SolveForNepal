import React from 'react';
import {
  Building2,
  CheckCircle2,
  Clock,
  Download,
  Flame,
  Layers,
  MapPin,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CATEGORIES_DATA, KATHMANDU_WARDS } from '../../data/initialData';
import { exportIssuesToCSV } from '../../utils/exportUtils';
import { StatCard } from '../dashboard/StatCard';

export const MunicipalityOverview = () => {
  const { issues, stats, openIssueDetail } = useApp();

  const handleExportData = () => {
    exportIssuesToCSV(issues);
  };

  return (
    <div
      id="municipalityOverviewView"
      className="max-w-6xl mx-auto pb-12 space-y-6 animate-in fade-in duration-300"
    >
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 md:p-8 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-[#dc2626] uppercase tracking-wider mb-1">
            <Building2 className="w-4 h-4 text-[#dc2626]" />
            <span>Kathmandu Metropolitan Authority</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
            Municipal Command & Analytics
          </h1>
          <p className="text-xs md:text-sm text-slate-500 mt-1">
            Real-time urban governance, department response metrics, and ward
            heatmaps.
          </p>
        </div>

        <button
          onClick={handleExportData}
          className="bg-slate-900 text-white px-4 py-2 rounded-lg text-xs font-medium flex items-center gap-2 hover:bg-slate-800 shadow-xs"
        >
          <Download className="w-4 h-4" />
          <span>Export Grievance CSV</span>
        </button>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          id="statOverviewTotal"
          title="Total Registered"
          count={stats.total}
          icon={Layers}
          variant="surface"
        />
        <StatCard
          id="statOverviewResolution"
          title="Resolution Rate"
          count={`${stats.resolutionRate}%`}
          icon={TrendingUp}
          variant="resolved"
          subText="Target: 85%"
        />
        <StatCard
          id="statOverviewPending"
          title="Action Pending"
          count={stats.pending}
          icon={Clock}
          variant="pending"
        />
        <StatCard
          id="statOverviewCritical"
          title="Critical Alerts"
          count={stats.criticalAlerts}
          icon={Flame}
          variant="surface"
        />
      </div>

      {/* Grid: Category Breakdown & Ward Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Department Volume */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center justify-between">
            <span>Issues by Municipal Category</span>
            <span className="text-xs font-normal text-slate-400">Total Count</span>
          </h3>

          <div className="space-y-3">
            {CATEGORIES_DATA.map((cat) => {
              const count = issues.filter((i) => i.category === cat.id).length;
              const pct =
                issues.length > 0
                  ? Math.round((count / issues.length) * 100)
                  : 0;

              return (
                <div key={cat.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-800">{cat.name}</span>
                    <span className="text-slate-500 font-mono">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#dc2626] rounded-full transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Priority Action Required List */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center justify-between">
            <span>High Priority Attention Queue</span>
            <span className="text-xs text-[#dc2626] font-semibold">Urgent</span>
          </h3>

          <div className="divide-y divide-slate-100">
            {issues
              .filter(
                (i) => i.severity === 'critical' || i.severity === 'high'
              )
              .slice(0, 4)
              .map((issue) => (
                <div
                  key={issue.id}
                  onClick={() => openIssueDetail(issue.id)}
                  className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50 p-2 rounded-lg cursor-pointer transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono font-semibold text-slate-500">
                        #{issue.trackingNumber}
                      </span>
                      <span className="text-xs font-bold text-slate-900 truncate">
                        {issue.title}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 truncate mt-0.5">
                      {issue.locationName}
                    </p>
                  </div>

                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-red-50 text-[#dc2626] border border-red-200 uppercase whitespace-nowrap">
                    Impact: {issue.impactScore}
                  </span>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};
