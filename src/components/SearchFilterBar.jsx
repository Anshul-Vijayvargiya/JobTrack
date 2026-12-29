import React from 'react';
import { Search, X } from 'lucide-react';
import { STATUS_OPTIONS } from '../data/constants';

function SearchFilterBar({
  searchTerm,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  sortOrder,
  onSortOrderChange,
  filteredCount,
  totalCount,
  onClearFilters,
}) {
  const hasActiveFilters =
    searchTerm.trim() !== '' ||
    statusFilter !== 'All' ||
    sortOrder !== 'newest';

  return (
    <div className="filter-bar">
      <div className="search-input-wrap">
        <Search size={16} className="search-input-icon" />
        <input
          type="text"
          className="search-input"
          placeholder="Search by company or job role..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label="Search applications by company or role"
        />
      </div>

      <select
        className="filter-select"
        value={statusFilter}
        onChange={(e) => onStatusFilterChange(e.target.value)}
        aria-label="Filter by status"
      >
        <option value="All">All Statuses</option>
        {STATUS_OPTIONS.map((status) => (
          <option key={status} value={status}>
            {status}
          </option>
        ))}
      </select>

      <select
        className="filter-select"
        value={sortOrder}
        onChange={(e) => onSortOrderChange(e.target.value)}
        aria-label="Sort by application date"
      >
        <option value="newest">Date: Newest First</option>
        <option value="oldest">Date: Oldest First</option>
      </select>

      {hasActiveFilters && (
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onClearFilters}
        >
          <X size={14} />
          Clear
        </button>
      )}

      <span className="filter-count">
        Showing {filteredCount} of {totalCount}
      </span>
    </div>
  );
}

export default SearchFilterBar;
