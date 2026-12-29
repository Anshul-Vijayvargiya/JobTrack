import React, { useState } from 'react';
import { getTodayISO } from '../utils/nextActions';

function ResumeForm({ onSubmit, onCancel }) {
  const [versionName, setVersionName] = useState('');
  const [description, setDescription] = useState('');
  const [skills, setSkills] = useState('');
  const [uploadDate, setUploadDate] = useState(getTodayISO());
  const [file, setFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0] || null;
    if (selected) {
      const isPdf =
        selected.type === 'application/pdf' ||
        selected.name.toLowerCase().endsWith('.pdf');
      if (!isPdf) {
        setErrors((prev) => ({
          ...prev,
          file: 'Please select a valid PDF file (.pdf).',
        }));
        setFile(null);
        return;
      }
      if (selected.size > 5 * 1024 * 1024) {
        setErrors((prev) => ({
          ...prev,
          file: 'PDF size must be 5 MB or less.',
        }));
        setFile(null);
        return;
      }
      setErrors((prev) => ({ ...prev, file: '' }));
      setFile(selected);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!versionName.trim()) {
      newErrors.versionName = 'Resume version name is required.';
    }
    if (!file) {
      newErrors.file = 'Please attach a PDF file.';
    }
    if (!uploadDate) {
      newErrors.uploadDate = 'Upload date is required.';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        versionName: versionName.trim(),
        description: description.trim(),
        skills,
        uploadDate,
        file,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="form-grid">
        <div className="form-group">
          <label htmlFor="res-version" className="form-label">
            Resume Version Name <span className="required-mark">*</span>
          </label>
          <input
            id="res-version"
            type="text"
            className="form-control"
            placeholder="e.g. Frontend_React_v3"
            value={versionName}
            onChange={(e) => {
              setVersionName(e.target.value);
              if (errors.versionName) {
                setErrors((prev) => ({ ...prev, versionName: '' }));
              }
            }}
          />
          {errors.versionName && (
            <span className="form-error">{errors.versionName}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="res-date" className="form-label">
            Upload Date <span className="required-mark">*</span>
          </label>
          <input
            id="res-date"
            type="date"
            className="form-control"
            value={uploadDate}
            onChange={(e) => {
              setUploadDate(e.target.value);
              if (errors.uploadDate) {
                setErrors((prev) => ({ ...prev, uploadDate: '' }));
              }
            }}
          />
          {errors.uploadDate && (
            <span className="form-error">{errors.uploadDate}</span>
          )}
        </div>

        <div className="form-group full-width">
          <label htmlFor="res-skills" className="form-label">
            Skills Included
          </label>
          <input
            id="res-skills"
            type="text"
            className="form-control"
            placeholder="e.g. React, JavaScript, Node.js, MongoDB (comma-separated)"
            value={skills}
            onChange={(e) => setSkills(e.target.value)}
          />
          <span className="form-hint">
            Separate multiple skills with commas.
          </span>
        </div>

        <div className="form-group full-width">
          <label htmlFor="res-desc" className="form-label">
            Resume Description
          </label>
          <textarea
            id="res-desc"
            className="form-control"
            placeholder="What roles is this resume tailored for?"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="form-group full-width">
          <label htmlFor="res-file" className="form-label">
            Resume PDF File <span className="required-mark">*</span>
          </label>
          <input
            id="res-file"
            type="file"
            accept=".pdf,application/pdf"
            className="form-control"
            onChange={handleFileChange}
          />
          {file && (
            <span className="form-hint">
              Selected: {file.name} ({Math.round(file.size / 1024)} KB)
            </span>
          )}
          {errors.file && <span className="form-error">{errors.file}</span>}
        </div>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Uploading...' : 'Upload Resume'}
        </button>
        {onCancel && (
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export default ResumeForm;
