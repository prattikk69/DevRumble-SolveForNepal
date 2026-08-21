import React, { useState } from 'react';
import {
  Users,
  Shield,
  Phone,
  CheckCircle2,
  Clock,
  Plus,
  Building2,
  Search,
  UserCheck,
  UserX,
  Mail,
  Zap,
  Droplets,
  Truck,
  Construction,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { INITIAL_RESPONDERS } from '../../data/initialData';

export const AdminRoster = () => {
  const { issues } = useApp();
  const [responders, setResponders] = useState(INITIAL_RESPONDERS);
  const [filterDept, setFilterDept] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const departments = [
    { id: 'all', name: 'All Departments' },
    { id: 'kmc', name: 'KMC Metropolitan Authority' },
    { id: 'nea', name: 'Nepal Electricity Authority (NEA)' },
    { id: 'kukl', name: 'KUKL Water & Sewage' },
  ];

  const filteredResponders = responders.filter((resp) => {
    const matchesSearch =
      resp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      resp.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
      resp.department.toLowerCase().includes(searchTerm.toLowerCase());

    if (filterDept === 'all') return matchesSearch;
    if (filterDept === 'kmc') return matchesSearch && resp.department.includes('KMC') || resp.department.includes('Kathmandu');
    if (filterDept === 'nea') return matchesSearch && resp.department.includes('Electricity') || resp.department.includes('NEA');
    if (filterDept === 'kukl') return matchesSearch && resp.department.includes('Water') || resp.department.includes('KUKL');
    return matchesSearch;
  });

  return (
    <div
      id="adminRosterView"
      className="max-w-6xl mx-auto pb-12 space-y-6 animate-in fade-in duration-300"
    >
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 md:p-8 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-[#dc2626] uppercase tracking-wider mb-1">
            <Users className="w-4 h-4" />
            <span>Field Personnel & Roster</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
            Municipal Responder Registry
          </h1>
          <p className="text-xs md:text-sm text-slate-500 mt-1">
            Manage deployed field squads across KMC, NEA, KUKL, and Ward Quick Response Units.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-bold text-slate-900">
              {responders.length} Officers Registered
            </p>
            <p className="text-[10px] text-emerald-600 font-semibold flex items-center justify-end gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              All Squads Available
            </p>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search officer name, role, ward..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#dc2626] text-slate-900"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          {departments.map((dept) => (
            <button
              key={dept.id}
              onClick={() => setFilterDept(dept.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                filterDept === dept.id
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {dept.name}
            </button>
          ))}
        </div>
      </div>

      {/* Responder Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredResponders.map((responder) => {
          // calculate live active tickets assigned to this responder
          const activeTasks = issues.filter(
            (i) =>
              (i.status === 'assigned' || i.status === 'in_progress') &&
              i.assignedResponder?.name === responder.name
          ).length;

          const resolvedTasks = issues.filter(
            (i) =>
              i.status === 'resolved' &&
              (i.assignedResponder?.name === responder.name || i.resolutionNotes?.includes(responder.name))
          ).length;

          return (
            <div
              key={responder.id}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:border-slate-300 transition-all flex flex-col justify-between space-y-4"
            >
              {/* Officer Header */}
              <div className="flex items-start gap-3">
                <img
                  src={responder.avatar}
                  alt={responder.name}
                  className="w-14 h-14 rounded-xl object-cover border border-slate-200"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-bold text-slate-500 uppercase bg-slate-100 px-1.5 py-0.5 rounded">
                      ID: {responder.id}
                    </span>
                    <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      On-Duty
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 mt-1 truncate">
                    {responder.name}
                  </h3>
                  <p className="text-xs text-[#dc2626] font-semibold">
                    {responder.role}
                  </p>
                </div>
              </div>

              {/* Department Info */}
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 space-y-1 text-xs">
                <p className="text-[11px] font-medium text-slate-600 line-clamp-2">
                  {responder.department}
                </p>
                <div className="pt-2 flex items-center justify-between text-[11px] text-slate-500 border-t border-slate-200/60">
                  <span className="flex items-center gap-1 font-mono">
                    <Phone className="w-3 h-3 text-slate-400" />
                    {responder.phone}
                  </span>
                </div>
              </div>

              {/* Caseload Metrics */}
              <div className="grid grid-cols-2 gap-2 text-center pt-1">
                <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                  <p className="text-sm font-bold text-slate-900">
                    {activeTasks || responder.activeTasksCount}
                  </p>
                  <p className="text-[10px] text-slate-400 font-semibold uppercase">
                    Active Tasks
                  </p>
                </div>
                <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                  <p className="text-sm font-bold text-emerald-600">
                    {resolvedTasks || responder.completedTasksCount}
                  </p>
                  <p className="text-[10px] text-slate-400 font-semibold uppercase">
                    Resolved
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                <a
                  href={`tel:${responder.phone}`}
                  className="flex-1 py-2 px-3 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 shadow-xs transition-colors"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call Officer</span>
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
