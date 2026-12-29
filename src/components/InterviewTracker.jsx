import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  ChevronLeft,
  ChevronRight,
  Video,
  MapPin,
  Plus,
  Pencil,
  Trash2,
  Eye,
  CalendarCheck2,
  X,
} from 'lucide-react';
import StatusBadge from './StatusBadge';
import Modal from './Modal';
import ConfirmDialog from './ConfirmDialog';
import InterviewForm from './InterviewForm';
import CompanyAvatar from './CompanyAvatar';
import { getRecordId } from '../services/api';
import { getTodayISO } from '../utils/nextActions';

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function buildMonthDays(year, monthIndex) {
  const firstDayOfWeek = new Date(year, monthIndex, 1).getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const cells = [];

  for (let i = 0; i < firstDayOfWeek; i += 1) {
    cells.push(null);
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    const yyyy = String(year);
    const mm = String(monthIndex + 1).padStart(2, '0');
    const dd = String(day).padStart(2, '0');
    cells.push({
      day,
      iso: `${yyyy}-${mm}-${dd}`,
    });
  }
  return cells;
}

function InterviewTracker({
  interviews,
  onAddInterview,
  onUpdateInterview,
  onDeleteInterview,
}) {
  const today = getTodayISO();
  const initialDate = new Date();

  const [activeTab, setActiveTab] = useState('upcoming');
  const [calendarYear, setCalendarYear] = useState(initialDate.getFullYear());
  const [calendarMonth, setCalendarMonth] = useState(initialDate.getMonth());
  const [selectedDate, setSelectedDate] = useState('');

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [viewingItem, setViewingItem] = useState(null);
  const [deletingItem, setDeletingItem] = useState(null);

  const isCompletedInterview = (item) =>
    item.result !== 'Pending' || item.interviewDate < today;

  const upcomingList = [...interviews]
    .filter((item) => !isCompletedInterview(item))
    .sort((a, b) => a.interviewDate.localeCompare(b.interviewDate));

  const completedList = [...interviews]
    .filter((item) => isCompletedInterview(item))
    .sort((a, b) => b.interviewDate.localeCompare(a.interviewDate));

  const baseList =
    activeTab === 'upcoming'
      ? upcomingList
      : activeTab === 'completed'
        ? completedList
        : [...interviews].sort((a, b) =>
            b.interviewDate.localeCompare(a.interviewDate)
          );

  const displayedList = selectedDate
    ? baseList.filter((item) => item.interviewDate === selectedDate)
    : baseList;

  const interviewDatesSet = new Set(interviews.map((i) => i.interviewDate));
  const calendarCells = buildMonthDays(calendarYear, calendarMonth);
  const monthLabel = new Date(calendarYear, calendarMonth, 1).toLocaleString(
    'en-US',
    { month: 'long', year: 'numeric' }
  );

  const handlePrevMonth = () => {
    if (calendarMonth === 0) {
      setCalendarYear((y) => y - 1);
      setCalendarMonth(11);
    } else {
      setCalendarMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (calendarMonth === 11) {
      setCalendarYear((y) => y + 1);
      setCalendarMonth(0);
    } else {
      setCalendarMonth((m) => m + 1);
    }
  };

  const handleAddSubmit = async (data) => {
    const ok = await onAddInterview(data);
    if (ok) setShowAddModal(false);
  };

  const handleEditSubmit = async (data) => {
    if (!editingItem) return;
    const ok = await onUpdateInterview(getRecordId(editingItem), data);
    if (ok) setEditingItem(null);
  };

  const handleConfirmDelete = async () => {
    if (!deletingItem) return;
    const ok = await onDeleteInterview(getRecordId(deletingItem));
    if (ok) setDeletingItem(null);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Interview Tracker</h2>
          <p className="page-subtitle">
            Schedule rounds, check your interview calendar, and track feedback and outcomes.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setShowAddModal(true)}
        >
          <Plus size={16} />
          Add Interview
        </button>
      </div>

      <div className="tabs-bar">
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
        <button
          type="button"
          className={`tab-btn ${activeTab === 'all' ? 'active' : ''}`}
          onClick={() => setActiveTab('all')}
        >
          All ({interviews.length})
        </button>

        {selectedDate && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setSelectedDate('')}
            style={{ marginLeft: 'auto' }}
          >
            <X size={14} />
            Date: {selectedDate}
          </button>
        )}
      </div>

      <div className="interview-layout">
        {/* Clean Mini Calendar */}
        <div className="calendar-card">
          <div className="calendar-header">
            <button
              type="button"
              className="icon-btn"
              onClick={handlePrevMonth}
              aria-label="Previous month"
            >
              <ChevronLeft size={16} />
            </button>
            <h3>{monthLabel}</h3>
            <button
              type="button"
              className="icon-btn"
              onClick={handleNextMonth}
              aria-label="Next month"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          <div className="calendar-weekdays">
            {WEEKDAYS.map((d) => (
              <span key={d}>{d}</span>
            ))}
          </div>

          <div className="calendar-grid">
            {calendarCells.map((cell, idx) => {
              if (!cell) {
                return (
                  <span
                    key={`empty-${idx}`}
                    className="calendar-day empty"
                  />
                );
              }
              const hasInterview = interviewDatesSet.has(cell.iso);
              const isToday = cell.iso === today;
              const isSelected = cell.iso === selectedDate;

              return (
                <button
                  key={cell.iso}
                  type="button"
                  className={`calendar-day ${isToday ? 'today' : ''} ${
                    isSelected ? 'selected' : ''
                  }`}
                  onClick={() =>
                    setSelectedDate((prev) =>
                      prev === cell.iso ? '' : cell.iso
                    )
                  }
                  title={
                    hasInterview
                      ? `Interview scheduled on ${cell.iso}`
                      : cell.iso
                  }
                >
                  <span>{cell.day}</span>
                  {hasInterview && <span className="calendar-dot" />}
                </button>
              );
            })}
          </div>

          <div
            className="cell-subtext"
            style={{ marginTop: '12px', textAlign: 'center' }}
          >
            Click a highlighted date to filter interviews.
          </div>
        </div>

        {/* Interview Cards */}
        <div>
          {displayedList.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">
                <CalendarCheck2 size={22} />
              </div>
              <h4>
                {selectedDate
                  ? `No interviews on ${selectedDate}`
                  : activeTab === 'upcoming'
                    ? 'No upcoming interviews scheduled'
                    : 'No interviews in this view'}
              </h4>
              <p>
                {selectedDate
                  ? 'Select another calendar date or clear the date filter.'
                  : 'Add an interview round to track meeting links, prep notes, and results.'}
              </p>
              {selectedDate ? (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setSelectedDate('')}
                >
                  Clear Date Filter
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setShowAddModal(true)}
                >
                  <Plus size={16} />
                  Add Interview
                </button>
              )}
            </div>
          ) : (
            <div className="cards-grid">
              {displayedList.map((item) => {
                const id = getRecordId(item);
                return (
                  <div key={id} className="info-card">
                    <div>
                      <div className="info-card-header">
                        <div className="company-cell">
                          <CompanyAvatar name={item.company} size="md" />
                          <div>
                            <div className="info-card-title">{item.company}</div>
                            <div className="info-card-subtitle">{item.role}</div>
                          </div>
                        </div>
                        <StatusBadge label={item.round} />
                      </div>

                      <div
                        className="list-card-meta"
                        style={{ marginTop: '14px', gap: '10px' }}
                      >
                        <span className="date-chip">
                          <Calendar size={13} />
                          {item.interviewDate}
                        </span>
                        {item.interviewTime && (
                          <span className="date-chip">
                            <Clock size={13} />
                            {item.interviewTime}
                          </span>
                        )}
                        <span className="date-chip">
                          {item.mode === 'Online' ? (
                            <Video size={13} />
                          ) : (
                            <MapPin size={13} />
                          )}
                          {item.mode}
                        </span>
                      </div>

                      {item.prepNotes && (
                        <p
                          className="info-card-body"
                          style={{ marginTop: '12px' }}
                        >
                          {item.prepNotes}
                        </p>
                      )}
                    </div>

                    <div className="info-card-footer">
                      <StatusBadge label={item.result} />

                      <div className="row-actions">
                        {item.meetingLink && (
                          <a
                            href={item.meetingLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-secondary btn-sm"
                          >
                            <Video size={13} />
                            Join
                          </a>
                        )}
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setViewingItem(item)}
                          title="View Details"
                        >
                          <Eye size={13} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setEditingItem(item)}
                          title="Edit Interview"
                        >
                          <Pencil size={13} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger-outline btn-sm"
                          onClick={() => setDeletingItem(item)}
                          title="Delete Interview"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {showAddModal && (
        <Modal
          title="Schedule / Add Interview"
          onClose={() => setShowAddModal(false)}
        >
          <InterviewForm
            onSubmit={handleAddSubmit}
            onCancel={() => setShowAddModal(false)}
            submitLabel="Add Interview"
          />
        </Modal>
      )}

      {editingItem && (
        <Modal
          title={`Edit Interview: ${editingItem.company}`}
          onClose={() => setEditingItem(null)}
        >
          <InterviewForm
            initialData={editingItem}
            onSubmit={handleEditSubmit}
            onCancel={() => setEditingItem(null)}
            submitLabel="Save Changes"
          />
        </Modal>
      )}

      {viewingItem && (
        <Modal
          title={`${viewingItem.company} — ${viewingItem.round} Interview`}
          onClose={() => setViewingItem(null)}
        >
          <div className="detail-list">
            <div>
              <div className="detail-item-label">Company</div>
              <div className="detail-item-value">{viewingItem.company}</div>
            </div>
            <div>
              <div className="detail-item-label">Job Role</div>
              <div className="detail-item-value">{viewingItem.role}</div>
            </div>
            <div>
              <div className="detail-item-label">Round</div>
              <div>
                <StatusBadge label={viewingItem.round} />
              </div>
            </div>
            <div>
              <div className="detail-item-label">Date &amp; Time</div>
              <div className="detail-item-value">
                {viewingItem.interviewDate}
                {viewingItem.interviewTime
                  ? ` at ${viewingItem.interviewTime}`
                  : ''}
              </div>
            </div>
            <div>
              <div className="detail-item-label">Mode</div>
              <div className="detail-item-value">{viewingItem.mode}</div>
            </div>
            <div>
              <div className="detail-item-label">Result</div>
              <div>
                <StatusBadge label={viewingItem.result} />
              </div>
            </div>
          </div>

          {viewingItem.meetingLink && (
            <div style={{ marginBottom: '14px' }}>
              <div className="detail-item-label">Meeting Link</div>
              <div className="detail-item-value">
                <a
                  href={viewingItem.meetingLink}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {viewingItem.meetingLink}
                </a>
              </div>
            </div>
          )}

          <div>
            <div className="detail-item-label">Preparation Notes</div>
            <div className="detail-notes-box">
              {viewingItem.prepNotes || 'No preparation notes added.'}
            </div>
          </div>

          <div>
            <div className="detail-item-label">Interview Feedback</div>
            <div className="detail-notes-box">
              {viewingItem.feedback || 'No feedback recorded yet.'}
            </div>
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                const item = viewingItem;
                setViewingItem(null);
                setEditingItem(item);
              }}
            >
              Edit Interview
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setViewingItem(null)}
            >
              Close
            </button>
          </div>
        </Modal>
      )}

      {deletingItem && (
        <ConfirmDialog
          title="Delete Interview"
          message={
            <>
              Are you sure you want to delete the{' '}
              <strong>{deletingItem.round}</strong> interview for{' '}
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

export default InterviewTracker;
