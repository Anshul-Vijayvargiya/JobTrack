import React from 'react';

const STATUS_CLASS_MAP = {
  applied: 'status-applied',
  shortlisted: 'status-shortlisted',
  assessment: 'status-assessment',
  interview: 'status-interview',
  selected: 'status-selected',
  rejected: 'status-rejected',
  'on hold': 'status-on-hold',
  pending: 'status-pending',
  completed: 'status-completed',
  passed: 'status-selected',
  failed: 'status-rejected',
  urgent: 'status-rejected',
  high: 'status-interview',
  medium: 'status-applied',
  normal: 'status-on-hold',
  low: 'status-on-hold',
  hr: 'status-shortlisted',
  technical: 'status-applied',
  managerial: 'status-assessment',
};

export function getStatusClassName(value) {
  if (!value) return 'status-applied';
  return STATUS_CLASS_MAP[value.toLowerCase()] || 'status-applied';
}

function StatusBadge({ label }) {
  return (
    <span className={`status-badge ${getStatusClassName(label)}`}>
      {label}
    </span>
  );
}

export default StatusBadge;
