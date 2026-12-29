import React from 'react';

function Logo({ compact = false }) {
  return (
    <div className="brand-lockup">
      <svg
        className="brand-icon"
        width={compact ? 28 : 34}
        height={compact ? 28 : 34}
        viewBox="0 0 36 36"
        fill="none"
        aria-hidden="true"
      >
        <rect width="36" height="36" rx="8" fill="#2b6777" />
        <path
          d="M14 11.5V10.5C14 9.67 14.67 9 15.5 9H20.5C21.33 9 22 9.67 22 10.5V11.5"
          stroke="#ffffff"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <rect
          x="8"
          y="11.5"
          width="20"
          height="15.5"
          rx="3"
          stroke="#ffffff"
          strokeWidth="2"
        />
        <path
          d="M13.5 19.5L16.5 22.5L22.5 16.5"
          stroke="#ffffff"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {compact ? (
        <span className="mobile-brand">JobTrack</span>
      ) : (
        <div className="brand-text">
          <h1>JobTrack</h1>
          <p>Personal Job Tracker</p>
        </div>
      )}
    </div>
  );
}

export default Logo;
