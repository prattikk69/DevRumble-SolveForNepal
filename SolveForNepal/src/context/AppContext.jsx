import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  INITIAL_ISSUES,
  INITIAL_NOTIFICATIONS,
  INITIAL_RESPONDERS,
} from '../data/initialData';

const AppContext = createContext(null);

const STORAGE_KEY_ISSUES = 'solve_nepal_issues_v2';
const STORAGE_KEY_NOTIFS = 'solve_nepal_notifs_v2';
const STORAGE_KEY_ROLE = 'solve_nepal_role_v2';
const STORAGE_KEY_ADMIN_AUTH = 'solve_nepal_admin_auth_v2';

// Known admin accounts for authenticating officers
const ADMIN_ACCOUNTS = [
  {
    email: 'admin@kathmandu.gov.np',
    password: 'nepal2025',
    name: 'Municipal Authority Officer',
    role: 'Super Admin',
    department: 'KMC Central Executive Office',
    badgeNumber: 'KMC-EXEC-001',
    avatar:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
  },
  {
    email: 'ramesh.ward10@kathmandu.gov.np',
    password: 'officer123',
    name: 'Ramesh Shrestha',
    role: 'Field Dispatcher',
    department: 'Ward 10 Quick Response Unit',
    badgeNumber: 'KMC-W10-042',
    avatar:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
  },
  {
    email: 'sunita.waste@kmc.gov.np',
    password: 'waste2025',
    name: 'Sunita Gurung',
    role: 'Sanitation Officer',
    department: 'Environment & Waste Dept',
    badgeNumber: 'KMC-ENV-018',
    avatar:
      'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop&q=80',
  },
];

export const AppProvider = ({ children }) => {
  // Check initial portal from URL
  const getInitialPortalFromURL = () => {
    if (typeof window === 'undefined') return 'citizen';
    const hash = window.location.hash.toLowerCase();
    const search = window.location.search.toLowerCase();
    const path = window.location.pathname.toLowerCase();

    if (
      hash.startsWith('#/admin') ||
      hash.startsWith('#admin') ||
      search.includes('portal=admin') ||
      search.includes('admin=true') ||
      path.startsWith('/admin')
    ) {
      return 'admin';
    }
    return 'citizen';
  };

  // Portal State: 'citizen' | 'admin'
  const [portal, setPortal] = useState(getInitialPortalFromURL);

  // Admin Subview: 'overview' | 'dispatch' | 'map' | 'roster' | 'settings' | 'issue-detail'
  const [adminView, setAdminView] = useState('overview');

  // Citizen Subview: 'dashboard' | 'explore-map' | 'report-issue' | 'my-reports' | 'issue-detail' | 'how-it-works'
  const [currentView, setCurrentView] = useState('dashboard');

  // Admin Authentication State
  const [adminAuth, setAdminAuth] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_ADMIN_AUTH);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.isAuthenticated && parsed?.adminUser) {
          return parsed;
        }
      }
    } catch {
      // fallback
    }
    return {
      isAuthenticated: false,
      adminUser: null,
    };
  });

  const [currentRole, setCurrentRole] = useState(() => {
    return localStorage.getItem(STORAGE_KEY_ROLE) || 'citizen';
  });

  // Data State
  const [issues, setIssues] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_ISSUES);
      return saved ? JSON.parse(saved) : INITIAL_ISSUES;
    } catch {
      return INITIAL_ISSUES;
    }
  });

  const [notifications, setNotifications] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_NOTIFS);
      return saved ? JSON.parse(saved) : INITIAL_NOTIFICATIONS;
    } catch {
      return INITIAL_NOTIFICATIONS;
    }
  });

  // Selected Detail & Map Pin State
  const [selectedIssueId, setSelectedIssueId] = useState(null);
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('all');
  const [userLocation, setUserLocation] = useState('Baneshwor, Kathmandu');
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);

  // Sync Data to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_ISSUES, JSON.stringify(issues));
    } catch (e) {
      console.error('Failed to sync issues:', e);
    }
  }, [issues]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_NOTIFS, JSON.stringify(notifications));
    } catch (e) {
      console.error('Failed to sync notifications:', e);
    }
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_ROLE, currentRole);
  }, [currentRole]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_ADMIN_AUTH, JSON.stringify(adminAuth));
    } catch (e) {
      console.error('Failed to sync admin auth:', e);
    }
  }, [adminAuth]);

  // URL Hash Synchronizer
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.toLowerCase();
      if (hash.startsWith('#/admin') || hash.startsWith('#admin')) {
        setPortal('admin');
        const parts = hash.split('/');
        if (parts[2] && ['overview', 'dispatch', 'map', 'roster', 'settings', 'issue-detail'].includes(parts[2])) {
          setAdminView(parts[2]);
        }
      } else {
        setPortal('citizen');
        if (hash === '#/explore-map' || hash === '#explore-map') setCurrentView('explore-map');
        else if (hash === '#/report-issue' || hash === '#report-issue') setCurrentView('report-issue');
        else if (hash === '#/my-reports' || hash === '#my-reports') setCurrentView('my-reports');
        else if (hash === '#/how-it-works' || hash === '#how-it-works') setCurrentView('how-it-works');
        else if (hash === '#/' || hash === '#' || hash === '') setCurrentView('dashboard');
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Update window hash when portal / views change cleanly
  const navigateToAdmin = useCallback((subview = 'overview') => {
    setPortal('admin');
    setAdminView(subview);
    window.location.hash = `#/admin/${subview}`;
  }, []);

  const navigateToCitizen = useCallback((subview = 'dashboard') => {
    setPortal('citizen');
    setCurrentView(subview);
    window.location.hash = subview === 'dashboard' ? '#/' : `#/${subview}`;
  }, []);

  // Admin Authentication Actions
  const loginAdmin = (email, password) => {
    const normalizedEmail = (email || '').trim().toLowerCase();
    const account = ADMIN_ACCOUNTS.find(
      (acc) =>
        acc.email.toLowerCase() === normalizedEmail &&
        acc.password === (password || '').trim()
    );

    if (account) {
      const authData = {
        isAuthenticated: true,
        adminUser: {
          email: account.email,
          name: account.name,
          role: account.role,
          department: account.department,
          badgeNumber: account.badgeNumber,
          avatar: account.avatar,
          token: `KMC-AUTH-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
          loginTime: new Date().toISOString(),
        },
      };
      setAdminAuth(authData);
      setCurrentRole('admin');
      return { success: true };
    } else {
      return {
        success: false,
        message: 'Invalid official credentials. Use demo email & password provided.',
      };
    }
  };

  const logoutAdmin = () => {
    setAdminAuth({
      isAuthenticated: false,
      adminUser: null,
    });
    setCurrentRole('citizen');
    try {
      localStorage.removeItem(STORAGE_KEY_ADMIN_AUTH);
    } catch {
      // ignore
    }
  };

  // Derived selected issue
  const selectedIssue =
    issues.find((issue) => issue.id === selectedIssueId) || null;

  // Global Statistics
  const stats = {
    total: issues.length,
    pending: issues.filter(
      (i) => i.status === 'pending' || i.status === 'under_review'
    ).length,
    inProgress: issues.filter(
      (i) => i.status === 'in_progress' || i.status === 'assigned'
    ).length,
    resolved: issues.filter((i) => i.status === 'resolved').length,
    criticalAlerts: issues.filter(
      (i) => i.severity === 'critical' && i.status !== 'resolved'
    ).length,
    resolutionRate:
      issues.length > 0
        ? Math.round(
            (issues.filter((i) => i.status === 'resolved').length /
              issues.length) *
              100
          )
        : 0,
  };

  // Actions
  const addNewIssue = (issueInput) => {
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const trackingPrefix =
      issueInput.municipality.includes('Lalitpur') ? 'LMC' : 'KMC';
    const trackingNumber = `${trackingPrefix}-2025-${randomSuffix}`;

    const newIssue = {
      id: `issue-${Date.now()}`,
      trackingNumber,
      title: issueInput.title,
      description: issueInput.description,
      category: issueInput.category,
      severity: issueInput.severity,
      status: 'pending',
      coordinates: issueInput.coordinates,
      locationName: issueInput.locationName,
      ward: issueInput.ward,
      municipality: issueInput.municipality,
      reportedAt: new Date().toISOString(),
      reporterName: issueInput.reporterName || 'Citizen User',
      reporterPhone: issueInput.reporterPhone || '+977 9841234567',
      images:
        issueInput.images && issueInput.images.length > 0
          ? issueInput.images
          : [
              'https://images.unsplash.com/photo-1530587191325-3db32d826c18?w=800&auto=format&fit=crop&q=80',
            ],
      upvotes: 1,
      hasUpvoted: true,
      impactScore:
        issueInput.severity === 'critical'
          ? 88
          : issueInput.severity === 'high'
          ? 72
          : issueInput.severity === 'medium'
          ? 54
          : 30,
      distanceKm: '0.6',
      timeline: [
        {
          step: 1,
          label: 'Report Submitted',
          status: 'pending',
          timestamp: 'Just now',
          isCompleted: true,
          isCurrent: true,
          notes: 'Received via Sajilo Nepal Citizen Portal with GPS validation.',
        },
        {
          step: 2,
          label: 'Ward Desk Review',
          status: 'under_review',
          isCompleted: false,
        },
        {
          step: 3,
          label: 'Dispatched to Officer',
          status: 'assigned',
          isCompleted: false,
        },
        {
          step: 4,
          label: 'Field Resolution',
          status: 'in_progress',
          isCompleted: false,
        },
        {
          step: 5,
          label: 'Resolution Verified',
          status: 'resolved',
          isCompleted: false,
        },
      ],
      activityLogs: [
        {
          id: `log-${Date.now()}`,
          title: 'Ticket Created',
          timestamp: 'Just now',
          author: issueInput.reporterName || 'Citizen',
          details: 'Reported with attached photographic proof and coordinates.',
        },
      ],
    };

    setIssues((prev) => [newIssue, ...prev]);

    // Create confirmation notification
    const newNotif = {
      id: `notif-${Date.now()}`,
      title: 'Ticket Submitted Successfully',
      message: `Your report #${trackingNumber} (${newIssue.title}) has been registered with ${newIssue.municipality}.`,
      timestamp: 'Just now',
      isRead: false,
      type: 'status_change',
      relatedIssueId: newIssue.id,
    };
    setNotifications((prev) => [newNotif, ...prev]);

    return newIssue;
  };

  const updateIssueStatus = (
    issueId,
    newStatus,
    note,
    resolutionPhoto
  ) => {
    setIssues((prev) =>
      prev.map((issue) => {
        if (issue.id !== issueId) return issue;

        const updatedTimeline = issue.timeline.map((step) => {
          if (newStatus === 'under_review' && step.step <= 2) {
            return {
              ...step,
              isCompleted: true,
              isCurrent: step.step === 2,
              timestamp: step.timestamp || 'Just now',
              notes: note || step.notes,
            };
          }
          if (newStatus === 'assigned' && step.step <= 3) {
            return {
              ...step,
              isCompleted: true,
              isCurrent: step.step === 3,
              timestamp: step.timestamp || 'Just now',
              notes: note || step.notes,
            };
          }
          if (newStatus === 'in_progress' && step.step <= 4) {
            return {
              ...step,
              isCompleted: true,
              isCurrent: step.step === 4,
              timestamp: step.timestamp || 'Just now',
              notes: note || step.notes,
            };
          }
          if (newStatus === 'resolved') {
            return {
              ...step,
              isCompleted: true,
              isCurrent: step.step === 5,
              timestamp: step.timestamp || 'Just now',
              notes: note || step.notes,
            };
          }
          return step;
        });

        const newLog = {
          id: `log-${Date.now()}`,
          title: `Status Changed to ${newStatus.replace('_', ' ').toUpperCase()}`,
          timestamp: 'Just now',
          author: adminAuth?.adminUser?.name || 'Municipal Officer',
          details: note || `Ticket updated to ${newStatus}.`,
        };

        return {
          ...issue,
          status: newStatus,
          resolutionNotes:
            newStatus === 'resolved' ? note || issue.resolutionNotes : issue.resolutionNotes,
          resolutionPhoto: resolutionPhoto || issue.resolutionPhoto,
          timeline: updatedTimeline,
          activityLogs: [newLog, ...issue.activityLogs],
        };
      })
    );

    // Notify citizen
    const targetIssue = issues.find((i) => i.id === issueId);
    if (targetIssue) {
      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          title: `Status Update: ${targetIssue.trackingNumber}`,
          message: `Ticket "${targetIssue.title}" status changed to ${newStatus
            .replace('_', ' ')
            .toUpperCase()}. ${note || ''}`,
          timestamp: 'Just now',
          isRead: false,
          type: newStatus === 'resolved' ? 'resolution' : 'status_change',
          relatedIssueId: issueId,
        },
        ...prev,
      ]);
    }
  };

  const assignResponder = (issueId, responderId) => {
    const responder =
      INITIAL_RESPONDERS.find((r) => r.id === responderId) ||
      INITIAL_RESPONDERS[0];

    setIssues((prev) =>
      prev.map((issue) => {
        if (issue.id !== issueId) return issue;
        return {
          ...issue,
          status: 'assigned',
          assignedResponder: responder,
          activityLogs: [
            {
              id: `log-${Date.now()}`,
              title: `Assigned to ${responder.name}`,
              timestamp: 'Just now',
              author: adminAuth?.adminUser?.name || 'Ward Command',
              details: `Assigned to ${responder.name} (${responder.department}).`,
            },
            ...issue.activityLogs,
          ],
        };
      })
    );
  };

  const upvoteIssue = (issueId) => {
    setIssues((prev) =>
      prev.map((issue) => {
        if (issue.id !== issueId) return issue;
        const willBeUpvoted = !issue.hasUpvoted;
        return {
          ...issue,
          upvotes: willBeUpvoted ? issue.upvotes + 1 : issue.upvotes - 1,
          hasUpvoted: willBeUpvoted,
          impactScore: Math.min(
            100,
            issue.impactScore + (willBeUpvoted ? 2 : -2)
          ),
        };
      })
    );
  };

  const markNotificationRead = (notifId) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notifId ? { ...n, isRead: true } : n))
    );
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const openIssueDetail = (issueId) => {
    setSelectedIssueId(issueId);
    if (portal === 'admin') {
      setAdminView('issue-detail');
    } else {
      setCurrentView('issue-detail');
    }
  };

  return (
    <AppContext.Provider
      value={{
        portal,
        setPortal,
        adminView,
        setAdminView,
        adminAuth,
        adminUser: adminAuth?.adminUser,
        loginAdmin,
        logoutAdmin,
        navigateToAdmin,
        navigateToCitizen,
        currentView,
        setCurrentView,
        currentRole,
        setCurrentRole,
        issues,
        notifications,
        selectedIssueId,
        setSelectedIssueId,
        selectedIssue,
        selectedCategoryFilter,
        setSelectedCategoryFilter,
        userLocation,
        setUserLocation,
        isNotificationOpen,
        setIsNotificationOpen,
        stats,
        addNewIssue,
        updateIssueStatus,
        assignResponder,
        upvoteIssue,
        markNotificationRead,
        markAllNotificationsRead,
        openIssueDetail,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
