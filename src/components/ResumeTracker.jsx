import React, { useState } from 'react';
import {
  FileText,
  Upload,
  Eye,
  Download,
  Trash2,
  Calendar,
} from 'lucide-react';
import Modal from './Modal';
import ConfirmDialog from './ConfirmDialog';
import ResumeForm from './ResumeForm';
import StatusBadge from './StatusBadge';
import CompanyAvatar from './CompanyAvatar';
import { getRecordId, resumesApi } from '../services/api';

function ResumeTracker({
  resumes,
  applications,
  dbConnected,
  onUploadResume,
  onDeleteResume,
}) {
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [deletingResume, setDeletingResume] = useState(null);

  const getLinkedApplications = (resume) => {
    const resumeId = getRecordId(resume);
    return applications.filter(
      (app) =>
        app.resumeId === resumeId ||
        (app.resumeUsed && app.resumeUsed === resume.versionName)
    );
  };

  const handleUploadSubmit = async (payload) => {
    const ok = await onUploadResume(payload);
    if (ok) setShowUploadModal(false);
  };

  const handleConfirmDelete = async () => {
    if (!deletingResume) return;
    const ok = await onDeleteResume(getRecordId(deletingResume));
    if (ok) setDeletingResume(null);
  };

  const getViewUrl = (resume) => resume.fileUrl || '';

  const getDownloadHref = (resume) => {
    const id = getRecordId(resume);
    if (dbConnected && resume.storageType && resume.storageType !== 'none') {
      return resumesApi.getDownloadUrl(id);
    }
    return resume.fileUrl || '';
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Resume Tracker</h2>
          <p className="page-subtitle">
            Upload PDF versions, track included skills, and see which resume was used for each application.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setShowUploadModal(true)}
        >
          <Upload size={16} />
          Upload Resume PDF
        </button>
      </div>

      {resumes.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <FileText size={22} />
          </div>
          <h4>No resumes uploaded yet</h4>
          <p>
            Upload your tailored resume PDF versions to attach them to your job applications.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setShowUploadModal(true)}
          >
            <Upload size={16} />
            Upload Resume PDF
          </button>
        </div>
      ) : (
        <div className="cards-grid">
          {resumes.map((resume) => {
            const id = getRecordId(resume);
            const linkedApps = getLinkedApplications(resume);
            const viewUrl = getViewUrl(resume);
            const downloadHref = getDownloadHref(resume);

            return (
              <div key={id} className="info-card">
                <div>
                  <div className="info-card-header">
                    <div className="company-cell">
                      <span className="kpi-icon-badge kpi-icon-blue">
                        <FileText size={17} />
                      </span>
                      <div>
                        <div className="info-card-title">
                          {resume.versionName}
                        </div>
                        <div
                          className="info-card-subtitle"
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '5px',
                          }}
                        >
                          <Calendar size={12} />
                          {resume.uploadDate}
                          {resume.fileName ? ` · ${resume.fileName}` : ''}
                        </div>
                      </div>
                    </div>
                  </div>

                  {resume.description && (
                    <p
                      className="info-card-body"
                      style={{ marginTop: '12px' }}
                    >
                      {resume.description}
                    </p>
                  )}

                  {resume.skills && resume.skills.length > 0 && (
                    <div className="skill-tags" style={{ marginTop: '12px' }}>
                      {resume.skills.map((skill, idx) => (
                        <span key={`${id}-skill-${idx}`} className="skill-tag">
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}

                  <div style={{ marginTop: '14px' }}>
                    <div className="detail-item-label">
                      Used in {linkedApps.length} application
                      {linkedApps.length === 1 ? '' : 's'}
                    </div>
                    {linkedApps.length > 0 ? (
                      <div
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '6px',
                          marginTop: '6px',
                        }}
                      >
                        {linkedApps.map((app) => (
                          <div
                            key={getRecordId(app)}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              fontSize: '12.5px',
                              background: 'var(--bg-page)',
                              border: '1px solid var(--border-color)',
                              borderRadius: '8px',
                              padding: '6px 9px',
                              gap: '8px',
                            }}
                          >
                            <span className="company-cell">
                              <CompanyAvatar name={app.company} size="sm" />
                              <span>
                                <strong>{app.company}</strong> — {app.role}
                              </span>
                            </span>
                            <StatusBadge label={app.status} />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="cell-subtext">
                        Not linked to any applications yet.
                      </div>
                    )}
                  </div>
                </div>

                <div className="info-card-footer">
                  <div className="row-actions">
                    {viewUrl ? (
                      <a
                        href={viewUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-secondary btn-sm"
                      >
                        <Eye size={13} />
                        View
                      </a>
                    ) : (
                      <span className="cell-subtext">No PDF attached</span>
                    )}

                    {downloadHref && (
                      <a
                        href={downloadHref}
                        download={
                          resume.fileName || `${resume.versionName}.pdf`
                        }
                        className="btn btn-secondary btn-sm"
                      >
                        <Download size={13} />
                        Download
                      </a>
                    )}
                  </div>

                  <button
                    type="button"
                    className="btn btn-danger-outline btn-sm"
                    onClick={() => setDeletingResume(resume)}
                    title="Delete Resume"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showUploadModal && (
        <Modal
          title="Upload Resume Version (PDF)"
          onClose={() => setShowUploadModal(false)}
        >
          <ResumeForm
            onSubmit={handleUploadSubmit}
            onCancel={() => setShowUploadModal(false)}
          />
        </Modal>
      )}

      {deletingResume && (
        <ConfirmDialog
          title="Delete Resume Version"
          message={
            <>
              Are you sure you want to delete{' '}
              <strong>{deletingResume.versionName}</strong>?
            </>
          }
          onConfirm={handleConfirmDelete}
          onCancel={() => setDeletingResume(null)}
        />
      )}
    </div>
  );
}

export default ResumeTracker;
