import React from 'react';
import {
  LayoutDashboard,
  PlusCircle,
  MapPin,
  FileText,
  HelpCircle,
  Landmark,
  ShieldCheck,
  Lock,
  ArrowRight,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const Sidebar = ({ className = '', onNavigate }) => {
  const { currentView, setCurrentView, navigateToAdmin, adminAuth } = useApp();

  const citizenNavItems = [
    {
      id: 'dashboard',
      label: 'Citizen Dashboard',
      nepali: 'नागरिक ड्यासबोर्ड',
      icon: LayoutDashboard,
    },
    {
      id: 'report-issue',
      label: 'Report an Issue',
      nepali: 'समस्या दर्ता गर्नुहोस्',
      icon: PlusCircle,
      highlight: true,
    },
    {
      id: 'explore-map',
      label: 'Valley Live Map',
      nepali: 'काठमाडौँ उपत्यका नक्शा',
      icon: MapPin,
    },
    {
      id: 'my-reports',
      label: 'Community Reports',
      nepali: 'सार्वजनिक उजुरीहरू',
      icon: FileText,
    },
    {
      id: 'how-it-works',
      label: 'How It Works',
      nepali: 'प्रयोग विधि',
      icon: HelpCircle,
    },
  ];

  const handleNavClick = (viewId) => {
    setCurrentView(viewId);
    if (onNavigate) {
      onNavigate();
    }
  };

  const handleGoToAdmin = () => {
    navigateToAdmin('overview');
    if (onNavigate) {
      onNavigate();
    }
  };

  return (
    <aside
      id="desktopAppSidebar"
      className={`w-72 fixed top-0 bottom-0 left-0 bg-white border-r border-slate-200 flex flex-col justify-between p-4 z-40 select-none shadow-xs ${className}`}
    >
      {/* Brand Header */}
      <div className="space-y-6">
        <div
          id="sidebarBrandLogo"
          onClick={() => handleNavClick('dashboard')}
          className="flex items-center gap-3 px-2 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-[#dc2626] text-white flex items-center justify-center font-black text-xl shadow-xs group-hover:scale-105 transition-transform">
            <span>🇳🇵</span>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-base text-slate-900 tracking-tight">
                Sajilo Nepal
              </span>
            </div>
            <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
              Citizen Grievance Desk
            </p>
          </div>
        </div>

        {/* Public Citizen Navigation Items */}
        <nav id="sidebarNavContainer" className="space-y-1">
          {citizenNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                id={`sidebarNavItem-${item.id}`}
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-all text-left ${
                  isActive
                    ? 'bg-[#dc2626] text-white shadow-xs font-bold'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`w-4 h-4 flex-shrink-0 ${
                      isActive ? 'text-white' : 'text-slate-500'
                    }`}
                  />
                  <div className="truncate">
                    <p className="truncate leading-tight">{item.label}</p>
                    <p
                      className={`text-[10px] truncate ${
                        isActive ? 'text-white/80' : 'text-slate-400'
                      }`}
                    >
                      {item.nepali}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Ward Hotline & Municipal Admin Entry Footer */}
      <div className="space-y-3 pt-4 border-t border-slate-100">
        {/* Admin Portal Gateway Card */}
        <div
          id="adminGatewayFooterCard"
          onClick={handleGoToAdmin}
          className="bg-slate-900 text-white p-3 rounded-xl cursor-pointer hover:bg-slate-800 transition-all border border-slate-800 shadow-sm group"
        >
          <div className="flex items-center justify-between text-xs font-semibold mb-1">
            <span className="flex items-center gap-1.5 text-red-400 font-bold">
              {adminAuth?.isAuthenticated ? (
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
              ) : (
                <Lock className="w-3.5 h-3.5 text-red-400" />
              )}
              <span>Municipal Admin Portal</span>
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
          </div>
          <p className="text-[11px] text-slate-300">
            {adminAuth?.isAuthenticated
              ? `Signed in as ${adminAuth.adminUser?.name}`
              : 'Ward officer & dispatch login'}
          </p>
          <div className="text-[10px] text-slate-400 mt-1 font-mono">
            URL: #/admin
          </div>
        </div>

        {/* Kathmandu Hotline */}
        <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-900 mb-0.5">
            <span className="flex items-center gap-1.5">
              <Landmark className="w-3.5 h-3.5 text-[#dc2626]" />
              <span>Kathmandu Metro</span>
            </span>
            <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.2 rounded">
              Helpline 1184
            </span>
          </div>
          <p className="text-[10px] text-slate-400">
            Ward 10 Quick Response Unit Active
          </p>
        </div>
      </div>
    </aside>
  );
};
