import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ListTodo, CheckCircle2 } from 'lucide-react';
import StatusBadge from './StatusBadge';
import CompanyAvatar from './CompanyAvatar';

function NextActions({ actions, limit, showPageHeader = false }) {
  const displayed = limit ? actions.slice(0, limit) : actions;

  return (
    <div>
      {showPageHeader && (
        <div className="page-header">
          <div>
            <h2>Next Actions</h2>
            <p className="page-subtitle">
              Automatically derived from your application statuses, scheduled interviews, and follow-up reminders.
            </p>
          </div>
          <Link to="/applications" className="btn btn-primary">
            Manage Applications
          </Link>
        </div>
      )}

      {displayed.length === 0 ? (
        showPageHeader ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <CheckCircle2 size={22} />
            </div>
            <h4>You are all caught up</h4>
            <p>
              Add an application, interview, or follow-up reminder to see suggested next actions here.
            </p>
            <Link to="/applications" className="btn btn-primary">
              Go to My Applications
            </Link>
          </div>
        ) : (
          <p className="cell-muted" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ListTodo size={16} />
            No pending actions right now.
          </p>
        )
      ) : (
        <div className="item-list">
          {displayed.map((item) => (
            <div key={item.id} className="list-card">
              <div className="company-cell">
                <CompanyAvatar name={item.company} size="sm" />
                <div>
                  <div className="list-card-title">
                    <span>{item.company}</span>
                    <ArrowRight size={14} className="action-arrow" />
                    <span>{item.action}</span>
                  </div>
                  <div className="list-card-meta">{item.detail}</div>
                </div>
              </div>

              <div className="list-card-right">
                <StatusBadge label={item.priority} />
                <Link
                  to={item.targetRoute}
                  className="btn btn-secondary btn-sm"
                >
                  Open
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default NextActions;
