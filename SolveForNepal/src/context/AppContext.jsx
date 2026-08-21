import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { collection, onSnapshot, addDoc, updateDoc, doc, setDoc, arrayUnion, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import {
  INITIAL_ISSUES,
  INITIAL_NOTIFICATIONS,
  INITIAL_RESPONDERS,
} from '../data/initialData';

const AppContext = createContext(null);

const STORAGE_KEY_ISSUES = 'solve_nepal_issues_v2';
const STORAGE_KEY_NOTIFS = 'solve_nepal_notifs_v2';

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

  // Firebase Auth State
  const [user, setUser] = useState(null);
  const [currentRole, setCurrentRole] = useState('citizen');
  const [loadingAuth, setLoadingAuth] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
          const role = userDoc.exists() ? userDoc.data().role : 'citizen';
          setUser({
            ...firebaseUser,
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            name: firebaseUser.displayName || (userDoc.exists() ? userDoc.data().name : 'User'),
            role: role
          });
          setCurrentRole(role);
          if (role === 'admin') {
            setPortal('admin');
            if (window.location.hash === '#/' || window.location.hash === '') {
              window.location.hash = '#/admin/overview';
            }
          }
        } catch (error) {
          console.error("Error fetching user role from Firestore:", error);
          setUser({
            ...firebaseUser,
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            name: firebaseUser.displayName || 'User',
            role: 'citizen'
          });
          setCurrentRole('citizen');
        }
      } else {
        setUser(null);
        setCurrentRole('citizen');
      }
      setLoadingAuth(false);
    });
    return () => unsubscribe();
  }, []);

  const logoutAdmin = async () => {
    await signOut(auth);
    setPortal('citizen');
    window.location.hash = '#/';
  };


  // Data State
  const [issues, setIssues] = useState([]);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (!user) return;
    const unsubscribeIssues = onSnapshot(collection(db, 'issues'), (snapshot) => {
      const fetchedIssues = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
      setIssues(fetchedIssues.sort((a, b) => new Date(b.reportedAt) - new Date(a.reportedAt)));
    }, (error) => {
      console.error("Error fetching issues:", error);
    });
    
    const unsubscribeNotifs = onSnapshot(collection(db, 'users', user.uid, 'notifications'), (snapshot) => {
      const fetchedNotifs = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
      setNotifications(fetchedNotifs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)));
    }, (error) => {
      console.error("Error fetching notifications:", error);
    });
    
    return () => {
      unsubscribeIssues();
      unsubscribeNotifs();
    };
  }, [user]);

  // Selected Detail & Map Pin State
  const [selectedIssueId, setSelectedIssueId] = useState(null);
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('all');
  const [userLocation, setUserLocation] = useState('Baneshwor, Kathmandu');
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);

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
  const addNewIssue = async (issueInput) => {
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const trackingPrefix =
      (issueInput.municipality || '').includes('Lalitpur') ? 'LMC' : 'KMC';
    const trackingNumber = `${trackingPrefix}-2025-${randomSuffix}`;

    const newIssue = {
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
      reporterName: user?.name || 'Citizen User',
      reporterId: user?.uid || '',
      reporterPhone: issueInput.reporterPhone || '+977 9841234567',
      images:
        issueInput.images && issueInput.images.length > 0
          ? issueInput.images
          : [
              'https://images.unsplash.com/photo-1530587191325-3db32d826c18?w=800&auto=format&fit=crop&q=80',
            ],
      upvotes: 1,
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
          timestamp: new Date().toISOString(),
          isCompleted: true,
          isCurrent: true,
          notes: 'Received via Sajilo Nepal Citizen Portal with GPS validation.',
        },
        { step: 2, label: 'Ward Desk Review', status: 'under_review', isCompleted: false },
        { step: 3, label: 'Dispatched to Officer', status: 'assigned', isCompleted: false },
        { step: 4, label: 'Field Resolution', status: 'in_progress', isCompleted: false },
        { step: 5, label: 'Resolution Verified', status: 'resolved', isCompleted: false },
      ],
      activityLogs: [
        {
          id: `log-${Date.now()}`,
          title: 'Ticket Created',
          timestamp: new Date().toISOString(),
          author: user?.name || 'Citizen',
          details: 'Reported with attached photographic proof and coordinates.',
        },
      ],
    };

    const docRef = await addDoc(collection(db, 'issues'), newIssue);

    // Create confirmation notification
    if (user?.uid) {
      await addDoc(collection(db, 'users', user.uid, 'notifications'), {
        title: 'Ticket Submitted Successfully',
        message: `Your report #${trackingNumber} (${newIssue.title}) has been registered.`,
        timestamp: new Date().toISOString(),
        isRead: false,
        type: 'status_change',
        relatedIssueId: docRef.id,
      });
    }

    return { ...newIssue, id: docRef.id };
  };

  const updateIssueStatus = async (
    issueId,
    newStatus,
    note,
    resolutionPhoto
  ) => {
    const targetIssue = issues.find((i) => i.id === issueId);
    if (!targetIssue) return;

    const updatedTimeline = targetIssue.timeline.map((step) => {
      if (newStatus === 'under_review' && step.step <= 2) {
        return { ...step, isCompleted: true, isCurrent: step.step === 2, timestamp: step.timestamp || new Date().toISOString(), notes: note || step.notes };
      }
      if (newStatus === 'assigned' && step.step <= 3) {
        return { ...step, isCompleted: true, isCurrent: step.step === 3, timestamp: step.timestamp || new Date().toISOString(), notes: note || step.notes };
      }
      if (newStatus === 'in_progress' && step.step <= 4) {
        return { ...step, isCompleted: true, isCurrent: step.step === 4, timestamp: step.timestamp || new Date().toISOString(), notes: note || step.notes };
      }
      if (newStatus === 'resolved') {
        return { ...step, isCompleted: true, isCurrent: step.step === 5, timestamp: step.timestamp || new Date().toISOString(), notes: note || step.notes };
      }
      return step;
    });

    const newLog = {
      id: `log-${Date.now()}`,
      title: `Status Changed to ${newStatus.replace('_', ' ').toUpperCase()}`,
      timestamp: new Date().toISOString(),
      author: user?.name || 'Municipal Officer',
      details: note || `Ticket updated to ${newStatus}.`,
    };

    const updateData = {
      status: newStatus,
      resolutionNotes: newStatus === 'resolved' ? note || targetIssue.resolutionNotes : targetIssue.resolutionNotes,
      resolutionPhoto: resolutionPhoto || targetIssue.resolutionPhoto,
      timeline: updatedTimeline,
      activityLogs: [newLog, ...targetIssue.activityLogs],
    };

    await updateDoc(doc(db, 'issues', issueId), updateData);

    if (targetIssue.reporterId) {
      await addDoc(collection(db, 'users', targetIssue.reporterId, 'notifications'), {
        title: `Status Update: ${targetIssue.trackingNumber}`,
        message: `Ticket "${targetIssue.title}" status changed to ${newStatus.replace('_', ' ').toUpperCase()}. ${note || ''}`,
        timestamp: new Date().toISOString(),
        isRead: false,
        type: newStatus === 'resolved' ? 'resolution' : 'status_change',
        relatedIssueId: issueId,
      });
    }
  };

  const assignResponder = async (issueId, responderId) => {
    const responder =
      INITIAL_RESPONDERS.find((r) => r.id === responderId) ||
      INITIAL_RESPONDERS[0];
      
    const newLog = {
      id: `log-${Date.now()}`,
      title: `Assigned to ${responder.name}`,
      timestamp: new Date().toISOString(),
      author: user?.name || 'Ward Command',
      details: `Assigned to ${responder.name} (${responder.department}).`,
    };

    await updateDoc(doc(db, 'issues', issueId), {
      status: 'assigned',
      assignedResponder: responder,
      activityLogs: arrayUnion(newLog)
    });
  };

  const upvoteIssue = async (issueId) => {
    const issue = issues.find(i => i.id === issueId);
    if (!issue) return;
    
    // In a real app we'd track who upvoted to prevent multiple upvotes.
    // For simplicity, we just increment/decrement.
    const willBeUpvoted = !issue.hasUpvoted;
    
    await updateDoc(doc(db, 'issues', issueId), {
      upvotes: willBeUpvoted ? issue.upvotes + 1 : issue.upvotes - 1,
      hasUpvoted: willBeUpvoted,
      impactScore: Math.min(100, issue.impactScore + (willBeUpvoted ? 2 : -2))
    });
  };

  const markNotificationRead = async (notifId) => {
    if (!user) return;
    await updateDoc(doc(db, 'users', user.uid, 'notifications', notifId), {
      isRead: true
    });
  };

  const markAllNotificationsRead = async () => {
    if (!user) return;
    notifications.forEach(async (n) => {
      if (!n.isRead) {
        await updateDoc(doc(db, 'users', user.uid, 'notifications', n.id), {
          isRead: true
        });
      }
    });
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
        user,
        loadingAuth,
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
