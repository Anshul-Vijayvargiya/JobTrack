import React, { useEffect, useState } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import { Plus, Menu, X, LogOut } from 'lucide-react';
import {
  authApi,
  applicationsApi,
  interviewsApi,
  followUpsApi,
  resumesApi,
  getRecordId,
  extractErrorMessage,
} from './services/api';
import { deriveNextActions, getTodayISO } from './utils/nextActions';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import SearchFilterBar from './components/SearchFilterBar';
import ApplicationTable from './components/ApplicationTable';
import ApplicationForm from './components/ApplicationForm';
import ApplicationDetails from './components/ApplicationDetails';
import InterviewTracker from './components/InterviewTracker';
import FollowUpTracker from './components/FollowUpTracker';
import ResumeTracker from './components/ResumeTracker';
import Analytics from './components/Analytics';
import NextActions from './components/NextActions';
import Modal from './components/Modal';
import ConfirmDialog from './components/ConfirmDialog';
import ToastContainer from './components/ToastContainer';
import LoadingSkeleton from './components/LoadingSkeleton';
import Logo from './components/Logo';
import AuthScreen from './components/AuthScreen';
import GmailSettings from './components/GmailSettings';
import EmailDetections from './components/EmailDetections';

function App() {
  const navigate = useNavigate();

  const [applications, setApplications] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [followUps, setFollowUps] = useState([]);
  const [resumes, setResumes] = useState([]);
  const [user, setUser] = useState(null);

  const [dbConnected, setDbConnected] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [toasts, setToasts] = useState([]);

  // Applications page controls
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortOrder, setSortOrder] = useState('newest');
  const [showAddAppModal, setShowAddAppModal] = useState(false);
  const [viewingApp, setViewingApp] = useState(null);
  const [editingApp, setEditingApp] = useState(null);
  const [deletingApp, setDeletingApp] = useState(null);

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const dismissToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const addToast = (message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  // Restore the saved session and load only this user's records.
  useEffect(() => {
    let mounted = true;

    if (!localStorage.getItem('careertrack-token')) return undefined;
    setLoading(true);

    async function loadInitialData() {
      try {
        const session = await authApi.me();
        if (!mounted) return;
        setUser(session.user);
        const [appsData, interviewsData, followUpsData, resumesData] = await Promise.all([
          applicationsApi.getAll(), interviewsApi.getAll(), followUpsApi.getAll(), resumesApi.getAll(),
        ]);
        if (!mounted) return;
        setApplications(appsData);
        setInterviews(interviewsData);
        setFollowUps(followUpsData);
        setResumes(resumesData);
        setDbConnected(true);
      } catch {
        localStorage.removeItem('careertrack-token');
        if (mounted) {
          setUser(null);
          setDbConnected(false);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadInitialData();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!user) return;
    const params = new URLSearchParams(window.location.search);
    const gmailResult = params.get('gmail');
    if (!gmailResult) return;
    if (gmailResult === 'connected') addToast('Gmail connected successfully.');
    else addToast(gmailResult === 'denied' ? 'Google authorization was cancelled.' : 'Could not connect Gmail. Check OAuth settings and try again.', 'error');
    window.history.replaceState({}, '', `${window.location.pathname}${window.location.hash}`);
  }, [user]);

  const handleAuthenticate = async (mode, credentials) => {
    if (mode === 'register') return authApi.register(credentials);
    const result = mode === 'verify'
      ? await authApi.verifyEmail(credentials)
      : await authApi.login(credentials);
    localStorage.setItem('careertrack-token', result.token);
    setUser(result.user);
    setLoading(true);
    try {
      const [appsData, interviewsData, followUpsData, resumesData] = await Promise.all([
        applicationsApi.getAll(), interviewsApi.getAll(), followUpsApi.getAll(), resumesApi.getAll(),
      ]);
      setApplications(appsData);
      setInterviews(interviewsData);
      setFollowUps(followUpsData);
      setResumes(resumesData);
      setDbConnected(true);
    } catch (error) {
      localStorage.removeItem('careertrack-token');
      setUser(null);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('careertrack-token');
    setUser(null);
    setApplications([]);
    setInterviews([]);
    setFollowUps([]);
    setResumes([]);
    setDbConnected(false);
  };

  const handleApprovedDetection = (application) => {
    setApplications((previous) => [application, ...previous]);
  };

  if (!user) return <AuthScreen onAuthenticate={handleAuthenticate} />;

  const showError = (err, fallback) => {
    const msg = extractErrorMessage(err, fallback);
    setErrorMessage(msg);
    addToast(msg, 'error');
  };

  // --- Applications CRUD ---
  const handleAddApplication = async (newAppData) => {
    setErrorMessage('');
    if (dbConnected) {
      try {
        const created = await applicationsApi.create(newAppData);
        setApplications((prev) => [created, ...prev]);
        setShowAddAppModal(false);
        addToast(`Added application for ${created.company}`);
        navigate('/applications');
        return true;
      } catch (err) {
        showError(err, 'Failed to add application.');
        return false;
      }
    }

    const localApp = {
      _id: `app-${Date.now()}`,
      ...newAppData,
    };
    setApplications((prev) => [localApp, ...prev]);
    setShowAddAppModal(false);
    addToast(`Added application for ${localApp.company}`);
    navigate('/applications');
    return true;
  };

  const handleUpdateApplication = async (updatedData) => {
    if (!editingApp) return false;
    const id = getRecordId(editingApp);
    setErrorMessage('');

    if (dbConnected) {
      try {
        const updated = await applicationsApi.update(id, updatedData);
        setApplications((prev) =>
          prev.map((app) => (getRecordId(app) === id ? updated : app))
        );
        setEditingApp(null);
        addToast(`Updated ${updated.company} application`);
        return true;
      } catch (err) {
        showError(err, 'Failed to update application.');
        return false;
      }
    }

    setApplications((prev) =>
      prev.map((app) =>
        getRecordId(app) === id ? { ...app, ...updatedData } : app
      )
    );
    setEditingApp(null);
    addToast(`Updated ${updatedData.company} application`);
    return true;
  };

  const handleStatusChange = async (id, newStatus) => {
    setErrorMessage('');
    if (dbConnected) {
      try {
        const updated = await applicationsApi.updateStatus(id, newStatus);
        setApplications((prev) =>
          prev.map((app) => (getRecordId(app) === id ? updated : app))
        );
        addToast(`Status updated to ${newStatus}`, 'info');
      } catch (err) {
        showError(err, 'Failed to update application status.');
      }
      return;
    }

    setApplications((prev) =>
      prev.map((app) =>
        getRecordId(app) === id ? { ...app, status: newStatus } : app
      )
    );
    addToast(`Status updated to ${newStatus}`, 'info');
  };

  const handleConfirmDeleteApp = async () => {
    if (!deletingApp) return;
    const id = getRecordId(deletingApp);
    const companyName = deletingApp.company;
    setErrorMessage('');

    if (dbConnected) {
      try {
        await applicationsApi.remove(id);
        setApplications((prev) =>
          prev.filter((app) => getRecordId(app) !== id)
        );
        setDeletingApp(null);
        addToast(`Deleted ${companyName} application`, 'info');
      } catch (err) {
        showError(err, 'Failed to delete application.');
      }
      return;
    }

    setApplications((prev) => prev.filter((app) => getRecordId(app) !== id));
    setDeletingApp(null);
    addToast(`Deleted ${companyName} application`, 'info');
  };

  // --- Interviews CRUD ---
  const handleAddInterview = async (data) => {
    setErrorMessage('');
    if (dbConnected) {
      try {
        const created = await interviewsApi.create(data);
        setInterviews((prev) => [...prev, created]);
        addToast(`Scheduled interview with ${created.company}`);
        return true;
      } catch (err) {
        showError(err, 'Failed to add interview.');
        return false;
      }
    }

    setInterviews((prev) => [...prev, { _id: `int-${Date.now()}`, ...data }]);
    addToast(`Scheduled interview with ${data.company}`);
    return true;
  };

  const handleUpdateInterview = async (id, data) => {
    setErrorMessage('');
    if (dbConnected) {
      try {
        const updated = await interviewsApi.update(id, data);
        setInterviews((prev) =>
          prev.map((item) => (getRecordId(item) === id ? updated : item))
        );
        addToast(`Updated interview for ${updated.company}`);
        return true;
      } catch (err) {
        showError(err, 'Failed to update interview.');
        return false;
      }
    }

    setInterviews((prev) =>
      prev.map((item) =>
        getRecordId(item) === id ? { ...item, ...data } : item
      )
    );
    addToast(`Updated interview for ${data.company}`);
    return true;
  };

  const handleDeleteInterview = async (id) => {
    setErrorMessage('');
    if (dbConnected) {
      try {
        await interviewsApi.remove(id);
        setInterviews((prev) => prev.filter((item) => getRecordId(item) !== id));
        addToast('Interview removed', 'info');
        return true;
      } catch (err) {
        showError(err, 'Failed to delete interview.');
        return false;
      }
    }

    setInterviews((prev) => prev.filter((item) => getRecordId(item) !== id));
    addToast('Interview removed', 'info');
    return true;
  };

  // --- Follow-ups CRUD ---
  const handleAddFollowUp = async (data) => {
    setErrorMessage('');
    if (dbConnected) {
      try {
        const created = await followUpsApi.create(data);
        setFollowUps((prev) => [...prev, created]);
        addToast(`Reminder added for ${created.company}`);
        return true;
      } catch (err) {
        showError(err, 'Failed to add follow-up reminder.');
        return false;
      }
    }

    setFollowUps((prev) => [...prev, { _id: `fol-${Date.now()}`, ...data }]);
    addToast(`Reminder added for ${data.company}`);
    return true;
  };

  const handleUpdateFollowUp = async (id, data) => {
    setErrorMessage('');
    if (dbConnected) {
      try {
        const updated = await followUpsApi.update(id, data);
        setFollowUps((prev) =>
          prev.map((item) => (getRecordId(item) === id ? updated : item))
        );
        addToast(`Updated reminder for ${updated.company}`);
        return true;
      } catch (err) {
        showError(err, 'Failed to update follow-up reminder.');
        return false;
      }
    }

    setFollowUps((prev) =>
      prev.map((item) =>
        getRecordId(item) === id ? { ...item, ...data } : item
      )
    );
    addToast(`Updated reminder for ${data.company}`);
    return true;
  };

  const handleToggleFollowUpStatus = async (id, nextStatus) => {
    setErrorMessage('');
    if (dbConnected) {
      try {
        const updated = await followUpsApi.updateStatus(id, nextStatus);
        setFollowUps((prev) =>
          prev.map((item) => (getRecordId(item) === id ? updated : item))
        );
        addToast(
          nextStatus === 'Completed'
            ? 'Reminder marked as completed'
            : 'Reminder reopened'
        );
      } catch (err) {
        showError(err, 'Failed to update reminder status.');
      }
      return;
    }

    setFollowUps((prev) =>
      prev.map((item) =>
        getRecordId(item) === id ? { ...item, status: nextStatus } : item
      )
    );
    addToast(
      nextStatus === 'Completed'
        ? 'Reminder marked as completed'
        : 'Reminder reopened'
    );
  };

  const handleDeleteFollowUp = async (id) => {
    setErrorMessage('');
    if (dbConnected) {
      try {
        await followUpsApi.remove(id);
        setFollowUps((prev) => prev.filter((item) => getRecordId(item) !== id));
        addToast('Reminder deleted', 'info');
        return true;
      } catch (err) {
        showError(err, 'Failed to delete follow-up reminder.');
        return false;
      }
    }

    setFollowUps((prev) => prev.filter((item) => getRecordId(item) !== id));
    addToast('Reminder deleted', 'info');
    return true;
  };

  // --- Resumes CRUD ---
  const handleUploadResume = async ({
    versionName,
    description,
    skills,
    uploadDate,
    file,
  }) => {
    setErrorMessage('');
    if (dbConnected) {
      try {
        const formData = new FormData();
        formData.append('versionName', versionName);
        formData.append('description', description);
        formData.append('skills', skills);
        formData.append('uploadDate', uploadDate);
        formData.append('file', file);

        const created = await resumesApi.upload(formData);
        setResumes((prev) => [created, ...prev]);
        addToast(`Uploaded resume ${created.versionName}`);
        return true;
      } catch (err) {
        showError(err, 'Failed to upload resume PDF.');
        return false;
      }
    }

    const localBlobUrl = URL.createObjectURL(file);
    const parsedSkills = skills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const newResume = {
      _id: `res-${Date.now()}`,
      versionName,
      description,
      skills: parsedSkills,
      uploadDate,
      fileName: file.name,
      fileUrl: localBlobUrl,
      storageType: 'local',
    };
    setResumes((prev) => [newResume, ...prev]);
    addToast(`Uploaded resume ${versionName}`);
    return true;
  };

  const handleDeleteResume = async (id) => {
    setErrorMessage('');
    if (dbConnected) {
      try {
        await resumesApi.remove(id);
        setResumes((prev) => prev.filter((r) => getRecordId(r) !== id));
        addToast('Resume deleted', 'info');
        return true;
      } catch (err) {
        showError(err, 'Failed to delete resume.');
        return false;
      }
    }

    setResumes((prev) => prev.filter((r) => getRecordId(r) !== id));
    addToast('Resume deleted', 'info');
    return true;
  };

  // --- Filtered & Sorted Applications ---
  const filteredApplications = [...applications]
    .filter((app) => {
      const matchesStatus =
        statusFilter === 'All' || app.status === statusFilter;
      const query = searchTerm.trim().toLowerCase();
      const matchesSearch =
        query === '' ||
        app.company.toLowerCase().includes(query) ||
        app.role.toLowerCase().includes(query);
      return matchesStatus && matchesSearch;
    })
    .sort((a, b) =>
      sortOrder === 'oldest'
        ? a.appliedDate.localeCompare(b.appliedDate)
        : b.appliedDate.localeCompare(a.appliedDate)
    );

  const hasActiveFilters =
    searchTerm.trim() !== '' ||
    statusFilter !== 'All' ||
    sortOrder !== 'newest';

  const handleClearFilters = () => {
    setSearchTerm('');
    setStatusFilter('All');
    setSortOrder('newest');
  };

  const nextActions = deriveNextActions(applications, interviews, followUps);
  const today = getTodayISO();

  const sidebarCounts = {
    applications: applications.length,
    interviews: interviews.filter(
      (i) => i.result === 'Pending' && i.interviewDate >= today
    ).length,
    followUps: followUps.filter((f) => f.status === 'Pending').length,
    resumes: resumes.length,
    nextActions: nextActions.length,
  };

  return (
    <div className="app-layout">
      <header className="mobile-header">
        <Logo compact />
        <button
          type="button"
          className="menu-toggle"
          onClick={() => setSidebarOpen((prev) => !prev)}
          aria-expanded={sidebarOpen}
        >
          {sidebarOpen ? <X size={16} /> : <Menu size={16} />}
          {sidebarOpen ? 'Close' : 'Menu'}
        </button>
      </header>

      <Sidebar
        counts={sidebarCounts}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        user={user}
        onLogout={handleLogout}
      />

      <main className="main-content">
        <div className="content-container">
          {errorMessage && (
            <div className="error-banner" role="alert">
              <span>{errorMessage}</span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setErrorMessage('')}
              >
                Dismiss
              </button>
            </div>
          )}

          {loading ? (
            <LoadingSkeleton />
          ) : (
            <Routes>
              <Route
                path="/"
                element={
                  <Dashboard
                    applications={applications}
                    interviews={interviews}
                    followUps={followUps}
                    nextActions={nextActions}
                    onAddApplicationClick={() => setShowAddAppModal(true)}
                    onMarkFollowUpDone={(id) =>
                      handleToggleFollowUpStatus(id, 'Completed')
                    }
                  />
                }
              />

              <Route
                path="/applications"
                element={
                  <div>
                    <div className="page-header">
                      <div>
                        <h2>My Applications</h2>
                        <p className="page-subtitle">
                          Track every job application, resume version used, status, and notes.
                        </p>
                      </div>
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => setShowAddAppModal(true)}
                      >
                        <Plus size={16} />
                        Add Application
                      </button>
                    </div>

                    <SearchFilterBar
                      searchTerm={searchTerm}
                      onSearchChange={setSearchTerm}
                      statusFilter={statusFilter}
                      onStatusFilterChange={setStatusFilter}
                      sortOrder={sortOrder}
                      onSortOrderChange={setSortOrder}
                      filteredCount={filteredApplications.length}
                      totalCount={applications.length}
                      onClearFilters={handleClearFilters}
                    />

                    <ApplicationTable
                      applications={filteredApplications}
                      onStatusChange={handleStatusChange}
                      onView={(app) => setViewingApp(app)}
                      onEdit={(app) => setEditingApp(app)}
                      onDeleteRequest={(app) => setDeletingApp(app)}
                      onAddClick={() => setShowAddAppModal(true)}
                      hasActiveFilters={hasActiveFilters}
                    />
                  </div>
                }
              />

              <Route
                path="/interviews"
                element={
                  <InterviewTracker
                    interviews={interviews}
                    onAddInterview={handleAddInterview}
                    onUpdateInterview={handleUpdateInterview}
                    onDeleteInterview={handleDeleteInterview}
                  />
                }
              />

              <Route
                path="/followups"
                element={
                  <FollowUpTracker
                    followUps={followUps}
                    onAddFollowUp={handleAddFollowUp}
                    onUpdateFollowUp={handleUpdateFollowUp}
                    onToggleStatus={handleToggleFollowUpStatus}
                    onDeleteFollowUp={handleDeleteFollowUp}
                  />
                }
              />

              <Route
                path="/resumes"
                element={
                  <ResumeTracker
                    resumes={resumes}
                    applications={applications}
                    dbConnected={dbConnected}
                    onUploadResume={handleUploadResume}
                    onDeleteResume={handleDeleteResume}
                  />
                }
              />

              <Route
                path="/analytics"
                element={
                  <Analytics
                    applications={applications}
                    interviews={interviews}
                  />
                }
              />

              <Route
                path="/next-actions"
                element={<NextActions actions={nextActions} showPageHeader />}
              />

              <Route
                path="/email-detections"
                element={<EmailDetections applications={applications} onApproved={handleApprovedDetection} onToast={addToast} />}
              />

              <Route
                path="/settings"
                element={<GmailSettings onToast={addToast} />}
              />

            </Routes>
          )}
        </div>
      </main>

      {showAddAppModal && (
        <Modal
          title="Add Job Application"
          onClose={() => setShowAddAppModal(false)}
        >
          <ApplicationForm
            resumes={resumes}
            onSubmit={handleAddApplication}
            onCancel={() => setShowAddAppModal(false)}
            submitLabel="Add Application"
          />
        </Modal>
      )}

      {viewingApp && (
        <Modal
          title={`${viewingApp.company} — ${viewingApp.role}`}
          onClose={() => setViewingApp(null)}
        >
          <ApplicationDetails
            application={viewingApp}
            onEdit={(app) => {
              setViewingApp(null);
              setEditingApp(app);
            }}
            onClose={() => setViewingApp(null)}
          />
        </Modal>
      )}

      {editingApp && (
        <Modal
          title={`Edit Application: ${editingApp.company}`}
          onClose={() => setEditingApp(null)}
        >
          <ApplicationForm
            initialData={editingApp}
            resumes={resumes}
            onSubmit={handleUpdateApplication}
            onCancel={() => setEditingApp(null)}
            submitLabel="Save Changes"
          />
        </Modal>
      )}

      {deletingApp && (
        <ConfirmDialog
          title="Delete Application"
          message={
            <>
              Are you sure you want to delete your application for{' '}
              <strong>{deletingApp.role}</strong> at{' '}
              <strong>{deletingApp.company}</strong>?
            </>
          }
          onConfirm={handleConfirmDeleteApp}
          onCancel={() => setDeletingApp(null)}
        />
      )}

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default App;
