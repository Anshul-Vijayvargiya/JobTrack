import React, { useState } from 'react';
import {
  STATUS_OPTIONS,
  JOB_TYPES,
  EXPERIENCE_LEVELS,
  JOB_SOURCES,
} from '../data/constants';
import { getRecordId } from '../services/api';

function getTodayDate() {
  return new Date().toISOString().split('T')[0];
}

function isValidHttpUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function ApplicationForm({
  initialData,
  resumes = [],
  onSubmit,
  onCancel,
  submitLabel,
}) {
  const [formData, setFormData] = useState({
    company: initialData?.company || '',
    role: initialData?.role || '',
    location: initialData?.location || '',
    jobType: initialData?.jobType || 'Full-time',
    experienceLevel: initialData?.experienceLevel || 'Fresher',
    salary: initialData?.salary || '',
    appliedDate: initialData?.appliedDate || getTodayDate(),
    jobSource: initialData?.jobSource || 'LinkedIn',
    jobLink: initialData?.jobLink || '',
    jobDescription: initialData?.jobDescription || '',
    resumeId: initialData?.resumeId || '',
    resumeUsed: initialData?.resumeUsed || '',
    status: initialData?.status || 'Applied',
    notes: initialData?.notes || '',
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleResumeSelect = (e) => {
    const selectedId = e.target.value;
    const matched = resumes.find((r) => getRecordId(r) === selectedId);
    setFormData((prev) => ({
      ...prev,
      resumeId: selectedId,
      resumeUsed: matched ? matched.versionName : '',
    }));
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.company.trim()) {
      newErrors.company = 'Company name is required.';
    }
    if (!formData.role.trim()) {
      newErrors.role = 'Job role is required.';
    }
    if (!formData.appliedDate) {
      newErrors.appliedDate = 'Applied date is required.';
    }
    if (formData.jobLink.trim() && !isValidHttpUrl(formData.jobLink.trim())) {
      newErrors.jobLink = 'Enter a valid URL starting with http:// or https://';
    }
    return newErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    onSubmit({
      company: formData.company.trim(),
      role: formData.role.trim(),
      location: formData.location.trim() || 'Not specified',
      jobType: formData.jobType,
      experienceLevel: formData.experienceLevel,
      salary: formData.salary.trim(),
      appliedDate: formData.appliedDate,
      jobSource: formData.jobSource,
      jobLink: formData.jobLink.trim(),
      jobDescription: formData.jobDescription.trim(),
      resumeId: formData.resumeId,
      resumeUsed: formData.resumeUsed.trim(),
      status: formData.status,
      notes: formData.notes.trim(),
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="form-grid">
        <div className="form-group">
          <label htmlFor="company" className="form-label">
            Company Name <span className="required-mark">*</span>
          </label>
          <input
            id="company"
            name="company"
            type="text"
            className="form-control"
            placeholder="e.g. Infosys"
            value={formData.company}
            onChange={handleChange}
          />
          {errors.company && <span className="form-error">{errors.company}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="role" className="form-label">
            Job Role <span className="required-mark">*</span>
          </label>
          <input
            id="role"
            name="role"
            type="text"
            className="form-control"
            placeholder="e.g. Frontend Developer"
            value={formData.role}
            onChange={handleChange}
          />
          {errors.role && <span className="form-error">{errors.role}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="location" className="form-label">
            Job Location
          </label>
          <input
            id="location"
            name="location"
            type="text"
            className="form-control"
            placeholder="e.g. Bengaluru, Remote"
            value={formData.location}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="jobType" className="form-label">
            Job Type
          </label>
          <select
            id="jobType"
            name="jobType"
            className="form-control"
            value={formData.jobType}
            onChange={handleChange}
          >
            {JOB_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="experienceLevel" className="form-label">
            Experience Level
          </label>
          <select
            id="experienceLevel"
            name="experienceLevel"
            className="form-control"
            value={formData.experienceLevel}
            onChange={handleChange}
          >
            {EXPERIENCE_LEVELS.map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="salary" className="form-label">
            Salary / CTC
          </label>
          <input
            id="salary"
            name="salary"
            type="text"
            className="form-control"
            placeholder="e.g. 4.5 LPA or 20,000/month"
            value={formData.salary}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="appliedDate" className="form-label">
            Applied Date <span className="required-mark">*</span>
          </label>
          <input
            id="appliedDate"
            name="appliedDate"
            type="date"
            className="form-control"
            value={formData.appliedDate}
            onChange={handleChange}
          />
          {errors.appliedDate && (
            <span className="form-error">{errors.appliedDate}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="jobSource" className="form-label">
            Job Source
          </label>
          <select
            id="jobSource"
            name="jobSource"
            className="form-control"
            value={formData.jobSource}
            onChange={handleChange}
          >
            {JOB_SOURCES.map((source) => (
              <option key={source} value={source}>
                {source}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="status" className="form-label">
            Application Status
          </label>
          <select
            id="status"
            name="status"
            className="form-control"
            value={formData.status}
            onChange={handleChange}
          >
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="resumeId" className="form-label">
            Resume Version Used
          </label>
          <select
            id="resumeId"
            name="resumeId"
            className="form-control"
            value={formData.resumeId}
            onChange={handleResumeSelect}
          >
            <option value="">-- Select uploaded resume --</option>
            {resumes.map((resume) => {
              const rId = getRecordId(resume);
              return (
                <option key={rId} value={rId}>
                  {resume.versionName}
                </option>
              );
            })}
          </select>
        </div>

        <div className="form-group full-width">
          <label htmlFor="jobLink" className="form-label">
            Job Application Link
          </label>
          <input
            id="jobLink"
            name="jobLink"
            type="url"
            className="form-control"
            placeholder="https://company.com/careers/job-id"
            value={formData.jobLink}
            onChange={handleChange}
          />
          {errors.jobLink && <span className="form-error">{errors.jobLink}</span>}
        </div>

        <div className="form-group full-width">
          <label htmlFor="jobDescription" className="form-label">
            Job Description
          </label>
          <textarea
            id="jobDescription"
            name="jobDescription"
            className="form-control"
            placeholder="Key responsibilities and required skills..."
            value={formData.jobDescription}
            onChange={handleChange}
          />
        </div>

        <div className="form-group full-width">
          <label htmlFor="notes" className="form-label">
            Notes
          </label>
          <textarea
            id="notes"
            name="notes"
            className="form-control"
            placeholder="Referral contact, assessment deadline, prep notes..."
            value={formData.notes}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary">
          {submitLabel || 'Save Application'}
        </button>
        {onCancel && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export default ApplicationForm;
