import React from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  CalendarClock,
  Award,
  Clock,
  Plus,
  ArrowRight,
  CalendarCheck2,
  ListTodo,
  Video,
  CheckCircle2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import StatusBadge from './StatusBadge';
import NextActions from './NextActions';
import CompanyAvatar from './CompanyAvatar';
import { getRecordId } from '../services/api';
import { getTodayISO } from '../utils/nextActions';

const STATUS_CHART_COLORS = {
  Applied: '#2b6777',
  Shortlisted: '#4f46e5',
  Assessment: '#9333ea',
  Interview: '#d97706',
  Selected: '#287d6e',
  Rejected: '#dc2626',
  'On Hold': '#64748b',
};

function formatMonthLabel(yyyyMm) {
  const [year, month] = yyyyMm.split('-');
  const date = new Date(Number(year), Number(month) - 1, 1);
  if (Number.isNaN(date.getTime())) return yyyyMm;
  return date.toLocaleString('en-US', { month: 'short', year: '2-digit' });
}

function Dashboard({
  applications,
  interviews,
  followUps,
  nextActions,
  onAddApplicationClick,
  onMarkFollowUpDone,
}) {
  const today = getTodayISO();

  const totalCount = applications.length;
  const appliedCount = applications.filter((a) => a.status === 'Applied').length;
  const shortlistedCount = applications.filter(
    (a) => a.status === 'Shortlisted'
  ).length;
  const assessmentCount = applications.filter(
    (a) => a.status === 'Assessment'
  ).length;
  const interviewsScheduledCount = interviews.filter(
    (i) => i.result === 'Pending' && i.interviewDate >= today
  ).length;
  const selectedCount = applications.filter((a) => a.status === 'Selected').length;
  const rejectedCount = applications.filter((a) => a.status === 'Rejected').length;
  const onHoldCount = applications.filter((a) => a.status === 'On Hold').length;
  const pendingFollowUpCount = followUps.filter(
    (f) => f.status === 'Pending'
  ).length;

  const selectionRate =
    totalCount > 0 ? Math.round((selectedCount / totalCount) * 100) : 0;

  // Monthly Bar Chart Data
  const monthCountsMap = {};
  applications.forEach((app) => {
    if (!app.appliedDate) return;
    const key = app.appliedDate.slice(0, 7);
    monthCountsMap[key] = (monthCountsMap[key] || 0) + 1;
  });
  const monthlyData = Object.keys(monthCountsMap)
    .sort()
    .map((key) => ({
      month: formatMonthLabel(key),
      applications: monthCountsMap[key],
    }));

  // Status Donut Chart Data
  const statusCountsMap = {};
  applications.forEach((app) => {
    statusCountsMap[app.status] = (statusCountsMap[app.status] || 0) + 1;
  });
  const statusDonutData = Object.entries(statusCountsMap).map(
    ([name, value]) => ({
      name,
      value,
    })
  );

  const upcomingInterviews = [...interviews]
    .filter((i) => i.result === 'Pending' && i.interviewDate >= today)
    .sort((a, b) => a.interviewDate.localeCompare(b.interviewDate))
    .slice(0, 4);

  const pendingFollowUps = [...followUps]
    .filter((f) => f.status === 'Pending')
    .sort((a, b) => a.followUpDate.localeCompare(b.followUpDate))
    .slice(0, 4);

  const recentApplications = [...applications]
    .sort((a, b) => b.appliedDate.localeCompare(a.appliedDate))
    .slice(0, 5);

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Welcome back to JobTrack</h2>
          <p className="page-subtitle">
            {totalCount === 0
              ? 'Start by adding your first job application to track your progress.'
              : `Tracking ${totalCount} application${totalCount === 1 ? '' : 's'} with ${interviewsScheduledCount} upcoming interview${interviewsScheduledCount === 1 ? '' : 's'} and ${pendingFollowUpCount} pending reminder${pendingFollowUpCount === 1 ? '' : 's'}.`}
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={onAddApplicationClick}
        >
          <Plus size={16} />
          Add Application
        </button>
      </div>

      {/* Four KPI Cards with Icons */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Total Applications</span>
            <span className="kpi-icon-badge kpi-icon-blue">
              <Briefcase size={18} />
            </span>
          </div>
          <div className="kpi-value">{totalCount}</div>
          <div className="kpi-meta">
            {appliedCount} applied &middot; {shortlistedCount} shortlisted
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Interviews Scheduled</span>
            <span className="kpi-icon-badge kpi-icon-amber">
              <CalendarClock size={18} />
            </span>
          </div>
          <div className="kpi-value">{interviewsScheduledCount}</div>
          <div className="kpi-meta">
            {assessmentCount} in assessment
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Selected / Offers</span>
            <span className="kpi-icon-badge kpi-icon-emerald">
              <Award size={18} />
            </span>
          </div>
          <div className="kpi-value">{selectedCount}</div>
          <div className="kpi-meta">
            {selectionRate}% selection rate
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Pending &amp; On Hold</span>
            <span className="kpi-icon-badge kpi-icon-slate">
              <Clock size={18} />
            </span>
          </div>
          <div className="kpi-value">{onHoldCount + pendingFollowUpCount}</div>
          <div className="kpi-meta">
            {onHoldCount} on hold &middot; {rejectedCount} rejected
          </div>
        </div>
      </div>

      {/* Charts Row */}
      {totalCount > 0 && (
        <div className="charts-grid">
          <div className="chart-card">
            <h3>Monthly Applications</h3>
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 12, fill: '#64748b' }}
                  />
                  <Tooltip />
                  <Bar
                    dataKey="applications"
                    name="Applications"
                    fill="#2b6777"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="chart-card">
            <h3>Application Status Breakdown</h3>
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusDonutData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="48%"
                    innerRadius={56}
                    outerRadius={84}
                    paddingAngle={2}
                  >
                    {statusDonutData.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={STATUS_CHART_COLORS[entry.name] || '#64748b'}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Upcoming Interviews & Next Actions */}
      <div className="dashboard-two-col">
        <div className="section-box">
          <div className="section-header">
            <div className="section-header-title">
              <CalendarCheck2 size={17} color="#2b6777" />
              <h3>Upcoming Interviews</h3>
            </div>
            <Link to="/interviews" className="text-link-btn">
              Manage <ArrowRight size={14} />
            </Link>
          </div>

          {upcomingInterviews.length === 0 ? (
            <p className="cell-muted">
              No upcoming interviews scheduled yet.
            </p>
          ) : (
            <div className="item-list">
              {upcomingInterviews.map((item) => (
                <div key={getRecordId(item)} className="list-card">
                  <div className="company-cell">
                    <CompanyAvatar name={item.company} size="sm" />
                    <div>
                      <div className="list-card-title">
                        {item.company} &mdash; {item.role}
                      </div>
                      <div className="list-card-meta">
                        <StatusBadge label={item.round} />
                        <span>
                          {item.interviewDate}
                          {item.interviewTime ? ` · ${item.interviewTime}` : ''}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="list-card-right">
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
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="section-box">
          <div className="section-header">
            <div className="section-header-title">
              <ListTodo size={17} color="#2b6777" />
              <h3>Next Actions</h3>
            </div>
            <Link to="/next-actions" className="text-link-btn">
              View all <ArrowRight size={14} />
            </Link>
          </div>
          <NextActions actions={nextActions} limit={4} />
        </div>
      </div>

      {/* Pending Follow-ups if any */}
      {pendingFollowUps.length > 0 && (
        <div className="section-box">
          <div className="section-header">
            <h3>Pending Follow-up Reminders</h3>
            <Link to="/followups" className="text-link-btn">
              View all reminders <ArrowRight size={14} />
            </Link>
          </div>
          <div className="item-list">
            {pendingFollowUps.map((item) => {
              const isOverdue = item.followUpDate < today;
              const id = getRecordId(item);
              return (
                <div
                  key={id}
                  className={`list-card ${isOverdue ? 'overdue' : ''}`}
                >
                  <div className="company-cell">
                    <CompanyAvatar name={item.company} size="sm" />
                    <div>
                      <div className="list-card-title">{item.company}</div>
                      <div className="list-card-meta">
                        {item.hrName ? `${item.hrName} · ` : ''}
                        <span
                          className={`date-chip ${isOverdue ? 'overdue' : ''}`}
                        >
                          Due {item.followUpDate}
                          {isOverdue ? ' (Overdue)' : ''}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="list-card-right">
                    <button
                      type="button"
                      className="btn btn-success-outline btn-sm"
                      onClick={() => onMarkFollowUpDone(id)}
                    >
                      <CheckCircle2 size={14} />
                      Mark Done
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Recent Applications */}
      <div className="section-box">
        <div className="section-header">
          <h3>Recent Applications</h3>
          <Link to="/applications" className="text-link-btn">
            View all applications <ArrowRight size={14} />
          </Link>
        </div>

        {recentApplications.length === 0 ? (
          <div className="empty-state" style={{ border: 'none', padding: '24px 12px' }}>
            <div className="empty-state-icon">
              <Briefcase size={20} />
            </div>
            <h4>No applications yet</h4>
            <p>Add your first job application to see recent activity here.</p>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={onAddApplicationClick}
            >
              <Plus size={14} />
              Add Application
            </button>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="app-table">
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Job Role</th>
                  <th>Location</th>
                  <th>Salary / CTC</th>
                  <th>Applied Date</th>
                  <th>Source</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentApplications.map((app) => (
                  <tr key={getRecordId(app)}>
                    <td>
                      <div className="company-cell">
                        <CompanyAvatar name={app.company} size="sm" />
                        <span className="cell-company">{app.company}</span>
                      </div>
                    </td>
                    <td>{app.role}</td>
                    <td className="cell-muted">{app.location}</td>
                    <td className="cell-muted">{app.salary || '—'}</td>
                    <td className="cell-muted">{app.appliedDate}</td>
                    <td className="cell-muted">{app.jobSource || '—'}</td>
                    <td>
                      <StatusBadge label={app.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
