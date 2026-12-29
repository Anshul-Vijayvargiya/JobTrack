import React, { useState } from 'react';
import {
  BellRing,
  Calendar,
  AlertCircle,
  CheckCircle2,
  RotateCcw,
  Pencil,
  Trash2,
  Plus,
  User,
  Mail,
} from 'lucide-react';
import StatusBadge from './StatusBadge';
import Modal from './Modal';
import ConfirmDialog from './ConfirmDialog';
import FollowUpForm from './FollowUpForm';
import CompanyAvatar from './CompanyAvatar';
import { getRecordId } from '../services/api';
import { getTodayISO } from '../utils/nextActions';

function FollowUpTracker({
  followUps,
  onAddFollowUp,
  onUpdateFollowUp,
  onToggleStatus,
  onDeleteFollowUp,
}) {
  const [activeTab, setActiveTab] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deletingItem, setDeletingItem] = useState(null);

  const today = getTodayISO();

  const overdueList = [...followUps]
    .filter((f) => f.status === 'Pending' && f.followUpDate < today)
    .sort((a, b) => a.followUpDate.localeCompare(b.followUpDate));

  const upcomingList = [...followUps]
    .filter((f) => f.status === 'Pending' && f.followUpDate >= today)
    .sort((a, b) => a.followUpDate.localeCompare(b.followUpDate));

  const completedList = [...followUps]
    .filter((f) => f.status === 'Completed')
    .sort((a, b) => b.followUpDate.localeCompare(a.followUpDate));

  const displayedList =
    activeTab === 'overdue'
      ? overdueList
      : activeTab === 'upcoming'
        ? upcomingList
        : activeTab === 'completed'
          ? completedList
          : [...overdueList, ...upcomingList, ...completedList];

  const handleAddSubmit = async (data) => {
    const ok = await onAddFollowUp(data);
    if (ok) setShowAddModal(false);
  };

  const handleEditSubmit = async (data) => {
    if (!editingItem) return;
    const ok = await onUpdateFollowUp(getRecordId(editingItem), data);
    if (ok) setEditingItem(null);
  };

  const handleConfirmDelete = async () => {
    if (!deletingItem) return;
    const ok = await onDeleteFollowUp(getRecordId(deletingItem));
    if (ok) setDeletingItem(null);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Follow-up Reminders</h2>
          <p className="page-subtitle">
            Stay on top of HR check-ins, overdue reminders, and upcoming follow-ups.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setShowAddModal(true)}
        >
          <Plus size={16} />
          Add Reminder
        </button>
      </div>

      <div className="tabs-bar">
        <button
          type="button"
          className={`tab-btn ${activeTab === 'all' ? 'active' : ''}`}
          onClick={() => setActiveTab('all')}
        >
          All ({followUps.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'overdue' ? 'active' : ''}`}
          onClick={() => setActiveTab('overdue')}
        >
          Overdue ({overdueList.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'upcoming' ? 'active' : ''}`}
          onClick={() => setActiveTab('upcoming')}
        >
          Upcoming ({upcomingList.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'completed' ? 'active' : ''}`}
          onClick={() => setActiveTab('completed')}
        >
          Completed ({completedList.length})
        </button>
      </div>

      {displayedList.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <BellRing size={22} />
          </div>
          <h4>No follow-up reminders here</h4>
          <p>
            Create a follow-up reminder with HR contact details and a due date.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setShowAddModal(true)}
          >
            <Plus size={16} />
            Add Reminder
          </button>
        </div>
      ) : (
        <div className="item-list">
          {displayedList.map((item) => {
            const id = getRecordId(item);
            const isOverdue =
              item.status === 'Pending' && item.followUpDate < today;
            const isDueToday =
              item.status === 'Pending' && item.followUpDate === today;

            return (
              <div
                key={id}
                className={`list-card ${isOverdue ? 'overdue' : ''}`}
              >
                <div className="company-cell" style={{ flex: 1, minWidth: '240px' }}>
                  <CompanyAvatar name={item.company} size="md" />
                  <div>
                    <div className="list-card-title">
                      <span>{item.company}</span>
                      <span
                        className={`date-chip ${
                          isOverdue ? 'overdue' : isDueToday ? 'today' : ''
                        }`}
                      >
                        {isOverdue ? (
                          <AlertCircle size={12} />
                        ) : (
                          <Calendar size={12} />
                        )}
                        {item.followUpDate}
                        {isOverdue
                          ? ' · Overdue'
                          : isDueToday
                            ? ' · Due Today'
                            : ''}
                      </span>
                    </div>

                    <div className="list-card-meta">
                      {item.hrName && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <User size={12} />
                          {item.hrName}
                        </span>
                      )}
                      {item.hrContact && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <Mail size={12} />
                          {item.hrContact}
                        </span>
                      )}
                    </div>

                    {item.notes && (
                      <div
                        style={{
                          marginTop: '6px',
                          fontSize: '13px',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        {item.notes}
                      </div>
                    )}
                  </div>
                </div>

                <div className="list-card-right">
                  <StatusBadge label={item.status} />
                  <button
                    type="button"
                    className={`btn btn-sm ${
                      item.status === 'Pending'
                        ? 'btn-success-outline'
                        : 'btn-secondary'
                    }`}
                    onClick={() =>
                      onToggleStatus(
                        id,
                        item.status === 'Pending' ? 'Completed' : 'Pending'
                      )
                    }
                  >
                    {item.status === 'Pending' ? (
                      <>
                        <CheckCircle2 size={14} />
                        Mark Completed
                      </>
                    ) : (
                      <>
                        <RotateCcw size={14} />
                        Reopen
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setEditingItem(item)}
                    title="Edit reminder"
                  >
                    <Pencil size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger-outline btn-sm"
                    onClick={() => setDeletingItem(item)}
                    title="Delete reminder"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showAddModal && (
        <Modal
          title="Add Follow-up Reminder"
          onClose={() => setShowAddModal(false)}
        >
          <FollowUpForm
            onSubmit={handleAddSubmit}
            onCancel={() => setShowAddModal(false)}
            submitLabel="Add Reminder"
          />
        </Modal>
      )}

      {editingItem && (
        <Modal
          title={`Edit Follow-up: ${editingItem.company}`}
          onClose={() => setEditingItem(null)}
        >
          <FollowUpForm
            initialData={editingItem}
            onSubmit={handleEditSubmit}
            onCancel={() => setEditingItem(null)}
            submitLabel="Save Changes"
          />
        </Modal>
      )}

      {deletingItem && (
        <ConfirmDialog
          title="Delete Follow-up Reminder"
          message={
            <>
              Are you sure you want to delete the follow-up reminder for{' '}
              <strong>{deletingItem.company}</strong>?
            </>
          }
          onConfirm={handleConfirmDelete}
          onCancel={() => setDeletingItem(null)}
        />
      )}
    </div>
  );
}

export default FollowUpTracker;
