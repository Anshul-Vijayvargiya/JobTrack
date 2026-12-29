import React from 'react';
import StatusBadge from './StatusBadge';

function ApplicationDetails({ application, onEdit, onClose }) {
  if (!application) return null;

  return (
    <div>
      <div className="detail-list">
        <div>
          <div className="detail-item-label">Company Name</div>
          <div className="detail-item-value">{application.company}</div>
        </div>

        <div>
          <div className="detail-item-label">Job Role</div>
          <div className="detail-item-value">{application.role}</div>
        </div>

        <div>
          <div className="detail-item-label">Location</div>
          <div className="detail-item-value">{application.location}</div>
        </div>

        <div>
          <div className="detail-item-label">Job Type</div>
          <div className="detail-item-value">{application.jobType || '—'}</div>
        </div>

        <div>
          <div className="detail-item-label">Experience Level</div>
          <div className="detail-item-value">
            {application.experienceLevel || '—'}
          </div>
        </div>

        <div>
          <div className="detail-item-label">Salary / CTC</div>
          <div className="detail-item-value">{application.salary || '—'}</div>
        </div>

        <div>
          <div className="detail-item-label">Applied Date</div>
          <div className="detail-item-value">{application.appliedDate}</div>
        </div>

        <div>
          <div className="detail-item-label">Job Source</div>
          <div className="detail-item-value">{application.jobSource || '—'}</div>
        </div>

        {application.jobSource === 'Gmail' && (
          <>
            <div>
              <div className="detail-item-label">Sender email</div>
              <div className="detail-item-value">{application.senderEmail || '—'}</div>
            </div>
            <div>
              <div className="detail-item-label">Email recipient</div>
              <div className="detail-item-value">{application.recipientEmail || '—'}</div>
            </div>
            <div>
              <div className="detail-item-label">Email subject</div>
              <div className="detail-item-value">{application.emailSubject || '—'}</div>
            </div>
          </>
        )}

        <div>
          <div className="detail-item-label">Resume Version Used</div>
          <div className="detail-item-value">
            {application.resumeUsed || 'Not specified'}
          </div>
        </div>

        <div>
          <div className="detail-item-label">Application Status</div>
          <div>
            <StatusBadge label={application.status} />
          </div>
        </div>
      </div>

      {application.jobLink && (
        <div style={{ marginBottom: '14px' }}>
          <div className="detail-item-label">Job Application Link</div>
          <div className="detail-item-value">
            <a
              href={application.jobLink}
              target="_blank"
              rel="noopener noreferrer"
            >
              {application.jobLink}
            </a>
          </div>
        </div>
      )}

      <div>
        <div className="detail-item-label">Job Description</div>
        <div className="detail-notes-box">
          {application.jobDescription || 'No job description saved.'}
        </div>
      </div>

      <div>
        <div className="detail-item-label">Notes</div>
        <div className="detail-notes-box">
          {application.notes || 'No notes added yet.'}
        </div>
      </div>

      <div className="form-actions">
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => onEdit(application)}
        >
          Edit Application
        </button>
        <button type="button" className="btn btn-secondary" onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
}

export default ApplicationDetails;
