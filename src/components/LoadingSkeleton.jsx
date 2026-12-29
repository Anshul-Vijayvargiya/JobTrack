import React from 'react';

function LoadingSkeleton() {
  return (
    <div aria-label="Loading content" role="status">
      <div className="skeleton-header">
        <div className="skeleton-line skeleton-title" />
        <div className="skeleton-line skeleton-subtitle" />
      </div>

      <div className="kpi-grid">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="skeleton-card">
            <div className="skeleton-line" style={{ width: '55%', height: '13px' }} />
            <div
              className="skeleton-line"
              style={{ width: '35%', height: '28px', marginTop: '12px' }}
            />
          </div>
        ))}
      </div>

      <div className="charts-grid" style={{ marginTop: '20px' }}>
        <div className="skeleton-card" style={{ height: '260px' }} />
        <div className="skeleton-card" style={{ height: '260px' }} />
      </div>

      <div className="skeleton-card" style={{ marginTop: '20px', height: '200px' }} />
    </div>
  );
}

export default LoadingSkeleton;
