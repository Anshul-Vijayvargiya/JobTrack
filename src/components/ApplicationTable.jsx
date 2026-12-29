import React, { useEffect, useRef, useState } from 'react';
import {
  Briefcase,
  MoreVertical,
  Eye,
  Pencil,
  Trash2,
  Plus,
  ExternalLink,
} from 'lucide-react';
import { STATUS_OPTIONS } from '../data/constants';
import { getRecordId } from '../services/api';
import { getStatusClassName } from './StatusBadge';
import CompanyAvatar from './CompanyAvatar';

function ApplicationTable({
  applications,
  onStatusChange,
  onView,
  onEdit,
  onDeleteRequest,
  onAddClick,
  hasActiveFilters,
}) {
  const [openMenuId, setOpenMenuId] = useState(null);
  const menuContainerRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(e.target)
      ) {
        setOpenMenuId(null);
      }
    };

    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        setOpenMenuId(null);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleEscape);
    };
  }, []);

  if (applications.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">
          <Briefcase size={22} />
        </div>
        <h4>
          {hasActiveFilters
            ? 'No matching applications found'
            : 'No job applications yet'}
        </h4>
        <p>
          {hasActiveFilters
            ? 'Try adjusting your search keywords or clearing your status filter.'
            : 'Add your first job application to start tracking your search pipeline.'}
        </p>
        {!hasActiveFilters && (
          <button type="button" className="btn btn-primary" onClick={onAddClick}>
            <Plus size={16} />
            Add Application
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="table-wrapper" ref={menuContainerRef}>
      <table className="app-table">
        <thead>
          <tr>
            <th>Company</th>
            <th>Job Role</th>
            <th>Location &amp; Type</th>
            <th>Salary / CTC</th>
            <th>Applied Date</th>
            <th>Source</th>
            <th>Resume</th>
            <th>Status</th>
            <th style={{ textAlign: 'right' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {applications.map((app) => {
            const id = getRecordId(app);
            const isMenuOpen = openMenuId === id;

            return (
              <tr key={id}>
                <td>
                  <div className="company-cell">
                    <CompanyAvatar name={app.company} size="md" />
                    <div>
                      <div className="cell-company">{app.company}</div>
                      {app.jobLink && (
                        <a
                          href={app.jobLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="cell-subtext"
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '3px',
                          }}
                        >
                          Job post <ExternalLink size={11} />
                        </a>
                      )}
                    </div>
                  </div>
                </td>
                <td>
                  <div>{app.role}</div>
                  {app.experienceLevel && (
                    <div className="cell-subtext">{app.experienceLevel}</div>
                  )}
                </td>
                <td className="cell-muted">
                  <div>{app.location}</div>
                  {app.jobType && <div className="cell-subtext">{app.jobType}</div>}
                </td>
                <td className="cell-muted">{app.salary || '—'}</td>
                <td className="cell-muted">{app.appliedDate}</td>
                <td className="cell-muted">{app.jobSource || '—'}</td>
                <td className="cell-muted">{app.resumeUsed || '—'}</td>
                <td>
                  <select
                    className={`status-select ${getStatusClassName(app.status)}`}
                    value={app.status}
                    onChange={(e) => onStatusChange(id, e.target.value)}
                    aria-label={`Status for ${app.company} ${app.role}`}
                  >
                    {STATUS_OPTIONS.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </td>
                <td style={{ textAlign: 'right' }}>
                  <div className="action-menu-wrapper">
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label={`Actions for ${app.company} ${app.role}`}
                      aria-expanded={isMenuOpen}
                      onClick={() =>
                        setOpenMenuId((prev) => (prev === id ? null : id))
                      }
                    >
                      <MoreVertical size={17} />
                    </button>

                    {isMenuOpen && (
                      <div className="dropdown-menu" role="menu">
                        <button
                          type="button"
                          className="dropdown-item"
                          role="menuitem"
                          onClick={() => {
                            setOpenMenuId(null);
                            onView(app);
                          }}
                        >
                          <Eye size={15} />
                          View Details
                        </button>
                        <button
                          type="button"
                          className="dropdown-item"
                          role="menuitem"
                          onClick={() => {
                            setOpenMenuId(null);
                            onEdit(app);
                          }}
                        >
                          <Pencil size={15} />
                          Edit Application
                        </button>
                        <button
                          type="button"
                          className="dropdown-item danger"
                          role="menuitem"
                          onClick={() => {
                            setOpenMenuId(null);
                            onDeleteRequest(app);
                          }}
                        >
                          <Trash2 size={15} />
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default ApplicationTable;
