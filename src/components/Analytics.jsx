import React from 'react';
import {
  Briefcase,
  TrendingUp,
  Award,
  XCircle,
  BarChart3,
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
import CompanyAvatar from './CompanyAvatar';

const SOURCE_COLORS = ['#2b6777', '#52ab98', '#d97706', '#7c3aed', '#64748b'];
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

function Analytics({ applications, interviews }) {
  const totalApps = applications.length;

  const interviewStageApps = applications.filter(
    (app) => app.status === 'Interview' || app.status === 'Selected'
  ).length;
  const uniqueInterviewCompanies = new Set([
    ...applications
      .filter((a) => a.status === 'Interview' || a.status === 'Selected')
      .map((a) => a.company.toLowerCase()),
    ...interviews.map((i) => i.company.toLowerCase()),
  ]).size;

  const reachedInterviewCount = Math.max(
    interviewStageApps,
    uniqueInterviewCompanies
  );
  const selectedCount = applications.filter((a) => a.status === 'Selected').length;
  const rejectedCount = applications.filter((a) => a.status === 'Rejected').length;

  const interviewConversionRate =
    totalApps > 0 ? Math.round((reachedInterviewCount / totalApps) * 100) : 0;
  const selectionRate =
    totalApps > 0 ? Math.round((selectedCount / totalApps) * 100) : 0;
  const rejectionRate =
    totalApps > 0 ? Math.round((rejectedCount / totalApps) * 100) : 0;

  // 1. Applications per month
  const monthCountsMap = {};
  applications.forEach((app) => {
    if (!app.appliedDate) return;
    const monthKey = app.appliedDate.slice(0, 7);
    monthCountsMap[monthKey] = (monthCountsMap[monthKey] || 0) + 1;
  });

  const monthlyData = Object.keys(monthCountsMap)
    .sort()
    .map((key) => ({
      month: formatMonthLabel(key),
      applications: monthCountsMap[key],
    }));

  // 2. Applications by job source
  const sourceCountsMap = {};
  applications.forEach((app) => {
    const src = app.jobSource || 'Other';
    sourceCountsMap[src] = (sourceCountsMap[src] || 0) + 1;
  });

  const sourceData = Object.entries(sourceCountsMap).map(([name, value]) => ({
    name,
    value,
  }));

  // 3. Status distribution
  const statusMap = {};
  applications.forEach((app) => {
    statusMap[app.status] = (statusMap[app.status] || 0) + 1;
  });
  const statusData = Object.entries(statusMap).map(([status, count]) => ({
    status,
    count,
  }));

  // 4. Company-wise application status summary
  const companyMap = {};
  applications.forEach((app) => {
    const company = app.company;
    if (!companyMap[company]) {
      companyMap[company] = {
        company,
        roles: [],
        statuses: [],
        count: 0,
      };
    }
    companyMap[company].count += 1;
    companyMap[company].roles.push(app.role);
    companyMap[company].statuses.push(app.status);
  });

  const companyRows = Object.values(companyMap).sort((a, b) =>
    a.company.localeCompare(b.company)
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Analytics</h2>
          <p className="page-subtitle">
            Track monthly application volume, interview conversion, selection, and rejection rates.
          </p>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Total Applications</span>
            <span className="kpi-icon-badge kpi-icon-blue">
              <Briefcase size={18} />
            </span>
          </div>
          <div className="kpi-value">{totalApps}</div>
          <div className="kpi-meta">{companyRows.length} unique companies</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Interview Conversion</span>
            <span className="kpi-icon-badge kpi-icon-amber">
              <TrendingUp size={18} />
            </span>
          </div>
          <div className="kpi-value">{interviewConversionRate}%</div>
          <div className="kpi-meta">
            {reachedInterviewCount} reached interview stage
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Selection Rate</span>
            <span className="kpi-icon-badge kpi-icon-emerald">
              <Award size={18} />
            </span>
          </div>
          <div className="kpi-value">{selectionRate}%</div>
          <div className="kpi-meta">{selectedCount} selected</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Rejection Rate</span>
            <span className="kpi-icon-badge kpi-icon-rose">
              <XCircle size={18} />
            </span>
          </div>
          <div className="kpi-value">{rejectionRate}%</div>
          <div className="kpi-meta">{rejectedCount} rejected</div>
        </div>
      </div>

      {totalApps === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <BarChart3 size={22} />
          </div>
          <h4>No analytics data yet</h4>
          <p>
            Add job applications to visualize monthly trends, conversion rates, and status distributions.
          </p>
        </div>
      ) : (
        <>
          <div className="charts-grid">
            <div className="chart-card">
              <h3>Applications per Month</h3>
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
              <h3>Status Distribution</h3>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusData}
                      dataKey="count"
                      nameKey="status"
                      cx="50%"
                      cy="48%"
                      innerRadius={56}
                      outerRadius={84}
                      paddingAngle={2}
                    >
                      {statusData.map((entry) => (
                        <Cell
                          key={entry.status}
                          fill={STATUS_CHART_COLORS[entry.status] || '#64748b'}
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

          <div className="charts-grid">
            <div className="chart-card">
              <h3>Applications by Job Source</h3>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={sourceData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="48%"
                      outerRadius={82}
                    >
                      {sourceData.map((entry, index) => (
                        <Cell
                          key={`cell-${entry.name}`}
                          fill={SOURCE_COLORS[index % SOURCE_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="chart-card">
              <h3>Status Breakdown (Count)</h3>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={statusData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="status" tick={{ fontSize: 11, fill: '#64748b' }} />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fontSize: 12, fill: '#64748b' }}
                    />
                    <Tooltip />
                    <Bar
                      dataKey="count"
                      name="Applications"
                      fill="#2b6777"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="section-box">
            <div className="section-header">
              <h3>Company-wise Application Status</h3>
            </div>
            <div className="table-wrapper">
              <table className="app-table">
                <thead>
                  <tr>
                    <th>Company</th>
                    <th>Role(s)</th>
                    <th>Applications</th>
                    <th>Current Status</th>
                  </tr>
                </thead>
                <tbody>
                  {companyRows.map((row) => (
                    <tr key={row.company}>
                      <td>
                        <div className="company-cell">
                          <CompanyAvatar name={row.company} size="sm" />
                          <span className="cell-company">{row.company}</span>
                        </div>
                      </td>
                      <td>{row.roles.join(', ')}</td>
                      <td className="cell-muted">{row.count}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                          {row.statuses.map((status, idx) => (
                            <StatusBadge
                              key={`${row.company}-${idx}`}
                              label={status}
                            />
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default Analytics;
