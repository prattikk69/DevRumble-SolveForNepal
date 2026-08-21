import React, { useRef } from 'react';
import {
  ClipboardList,
  Hourglass,
  RefreshCw,
  CheckCircle2,
  MapPin,
  Plus,
  Upload,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatCard } from './StatCard';
import { NearbyIssuesList } from './NearbyIssuesList';
import { RecentReportsList } from './RecentReportsList';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../../firebase';

export const CitizenDashboard = () => {
  const { stats, setCurrentView, userLocation, setSelectedCategoryFilter, user, setUser } =
    useApp();
  const fileInputRef = useRef(null);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const handleAvatarUpload = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = reader.result;
        try {
          if (user?.uid) {
            await updateDoc(doc(db, 'users', user.uid), {
              avatar: base64String
            });
            // AppContext will not immediately update the `user` state if it doesn't listen to the doc, 
            // so we might need to manually update it locally or let a reload handle it.
            // Assuming AppContext only fetches on auth state change.
            setUser({ ...user, avatar: base64String });
          }
        } catch (error) {
          console.error("Error updating avatar:", error);
        }
      };
      reader.readAsDataURL(file);
    }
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
            className="w-16 h-16 rounded-full overflow-hidden shadow-xs border-2 border-indigo-100 flex-shrink-0 relative group cursor-pointer"
            onClick={() => fileInputRef.current?.click()}
          >
            <img
              src={user?.avatar || "https://ui-avatars.com/api/?name=" + (user?.name || "Citizen") + "&background=c7d2fe&color=3730a3"}
              alt="Citizen Avatar"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <Upload className="w-5 h-5 text-white" />
            </div>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*" 
              onChange={handleAvatarUpload} 
            />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-0.5">
              {getGreeting()}
            </p>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
              {user?.name || 'Citizen'}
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
            className="flex-1 md:flex-initial bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-bold text-xs md:text-sm shadow-md shadow-indigo-200 hover:bg-indigo-700 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
          >
            <Plus className="w-5 h-5" />
            <span>Report Issue</span>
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
