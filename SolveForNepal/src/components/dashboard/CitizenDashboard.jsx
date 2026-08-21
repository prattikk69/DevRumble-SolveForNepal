import React from 'react';
import {
  ClipboardList,
  Hourglass,
  RefreshCw,
  CheckCircle2,
  MapPin,
  Plus,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatCard } from './StatCard';
import { NearbyIssuesList } from './NearbyIssuesList';
import { RecentReportsList } from './RecentReportsList';

export const CitizenDashboard = () => {
  const { stats, setCurrentView, userLocation, setSelectedCategoryFilter } =
    useApp();

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div id="citizenDashboardView" className="flex flex-col gap-6 md:gap-8 max-w-[1280px] mx-auto">
      {/* Citizen Profile Greeting & Fast Actions */}
      <section
        id="dashboardGreetingSection"
        className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-5 md:p-6 rounded-xl border border-slate-200 shadow-xs"
      >
        <div id="citizenGreetingProfile" className="flex items-center gap-4">
          <div
            id="citizenAvatarFrame"
            className="w-12 h-12 md:w-14 md:h-14 rounded-full overflow-hidden shadow-xs border border-slate-200 flex-shrink-0"
          >
            <img
              src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&auto=format&fit=crop&q=80"
              alt="Citizen Avatar"
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-0.5">
              {getGreeting()}
            </p>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
              Citizen Portal
            </h1>
          </div>
        </div>

        <div id="citizenHeaderActions" className="flex items-center gap-3 w-full md:w-auto">
          <div
            id="citizenLocationBadge"
            className="hidden sm:flex items-center gap-2 bg-slate-50 px-3.5 py-2 rounded-lg text-xs font-medium text-slate-700 border border-slate-200"
          >
            <MapPin className="w-4 h-4 text-[#dc2626]" />
            <span>{userLocation || 'Kathmandu, Nepal'}</span>
          </div>

          <button
            id="dashboardReportActionBtn"
            onClick={() => setCurrentView('report-issue')}
            className="flex-1 md:flex-initial bg-[#dc2626] text-white px-5 py-2 rounded-lg font-medium text-xs md:text-sm shadow-sm hover:bg-[#b91c1c] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>+ Report Issue</span>
          </button>
        </div>
      </section>

      {/* 4 Metric KPI Bento Cards */}
      <section
        id="dashboardKpiGrid"
        className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4"
      >
        <StatCard
          id="kpiMyReportsCard"
          title="My Reports"
          count={stats.total}
          icon={ClipboardList}
          variant="surface"
          onClick={() => {
            setSelectedCategoryFilter('all');
            setCurrentView('my-reports');
          }}
        />
        <StatCard
          id="kpiPendingCard"
          title="Pending"
          count={stats.pending}
          icon={Hourglass}
          variant="pending"
          onClick={() => {
            setCurrentView('my-reports');
          }}
        />
        <StatCard
          id="kpiInProgressCard"
          title="In Progress"
          count={stats.inProgress}
          icon={RefreshCw}
          variant="inProgress"
          onClick={() => {
            setCurrentView('my-reports');
          }}
        />
        <StatCard
          id="kpiResolvedCard"
          title="Resolved"
          count={stats.resolved}
          icon={CheckCircle2}
          variant="resolved"
          onClick={() => {
            setCurrentView('my-reports');
          }}
        />
      </section>

      {/* Main Split Grid: Nearby Issues & Recent Reports */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
        <div className="lg:col-span-2">
          <NearbyIssuesList />
        </div>
        <div className="lg:col-span-1">
          <RecentReportsList />
        </div>
      </div>
    </div>
  );
};
