import React, { useState } from 'react';
import {
  INTERVIEW_ROUNDS,
  INTERVIEW_MODES,
  INTERVIEW_RESULTS,
} from '../data/constants';
import { getTodayISO } from '../utils/nextActions';

function isValidHttpUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function InterviewForm({ initialData, onSubmit, onCancel, submitLabel }) {
  const [formData, setFormData] = useState({
    company: initialData?.company || '',
    role: initialData?.role || '',
    round: initialData?.round || 'Technical',
    interviewDate: initialData?.interviewDate || getTodayISO(),
    interviewTime: initialData?.interviewTime || '',
    mode: initialData?.mode || 'Online',
    meetingLink: initialData?.meetingLink || '',
    prepNotes: initialData?.prepNotes || '',
    feedback: initialData?.feedback || '',
    result: initialData?.result || 'Pending',
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.company.trim()) {
      newErrors.company = 'Company name is required.';
    }
    if (!formData.role.trim()) {
      newErrors.role = 'Job role is required.';
    }
    if (!formData.interviewDate) {
      newErrors.interviewDate = 'Interview date is required.';
    }
    if (formData.meetingLink.trim() && !isValidHttpUrl(formData.meetingLink.trim())) {
      newErrors.meetingLink =
        'Enter a valid URL starting with http:// or https://';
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
      round: formData.round,
      interviewDate: formData.interviewDate,
      interviewTime: formData.interviewTime.trim(),
      mode: formData.mode,
      meetingLink: formData.meetingLink.trim(),
      prepNotes: formData.prepNotes.trim(),
      feedback: formData.feedback.trim(),
      result: formData.result,
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="form-grid">
        <div className="form-group">
          <label htmlFor="int-company" className="form-label">
            Company Name <span className="required-mark">*</span>
          </label>
          <input
            id="int-company"
            name="company"
            type="text"
            className="form-control"
            placeholder="e.g. TCS"
            value={formData.company}
            onChange={handleChange}
          />
          {errors.company && <span className="form-error">{errors.company}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="int-role" className="form-label">
            Job Role <span className="required-mark">*</span>
          </label>
          <input
            id="int-role"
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
          <label htmlFor="int-round" className="form-label">
            Interview Round
          </label>
          <select
            id="int-round"
            name="round"
            className="form-control"
            value={formData.round}
            onChange={handleChange}
          >
            {INTERVIEW_ROUNDS.map((round) => (
              <option key={round} value={round}>
                {round}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="int-mode" className="form-label">
            Interview Mode
          </label>
          <select
            id="int-mode"
            name="mode"
            className="form-control"
            value={formData.mode}
            onChange={handleChange}
          >
            {INTERVIEW_MODES.map((mode) => (
              <option key={mode} value={mode}>
                {mode}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="int-date" className="form-label">
            Interview Date <span className="required-mark">*</span>
          </label>
          <input
            id="int-date"
            name="interviewDate"
            type="date"
            className="form-control"
            value={formData.interviewDate}
            onChange={handleChange}
          />
          {errors.interviewDate && (
            <span className="form-error">{errors.interviewDate}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="int-time" className="form-label">
            Interview Time
          </label>
          <input
            id="int-time"
            name="interviewTime"
            type="time"
            className="form-control"
            value={formData.interviewTime}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="int-result" className="form-label">
            Interview Result
          </label>
          <select
            id="int-result"
            name="result"
            className="form-control"
            value={formData.result}
            onChange={handleChange}
          >
            {INTERVIEW_RESULTS.map((result) => (
              <option key={result} value={result}>
                {result}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="int-link" className="form-label">
            Meeting Link
          </label>
          <input
            id="int-link"
            name="meetingLink"
            type="url"
            className="form-control"
            placeholder="https://meet.google.com/..."
            value={formData.meetingLink}
            onChange={handleChange}
          />
          {errors.meetingLink && (
            <span className="form-error">{errors.meetingLink}</span>
          )}
        </div>

        <div className="form-group full-width">
          <label htmlFor="int-prep" className="form-label">
            Preparation Notes
          </label>
          <textarea
            id="int-prep"
            name="prepNotes"
            className="form-control"
            placeholder="Topics to revise, questions to ask..."
            value={formData.prepNotes}
            onChange={handleChange}
          />
        </div>

        <div className="form-group full-width">
          <label htmlFor="int-feedback" className="form-label">
            Interview Feedback
          </label>
          <textarea
            id="int-feedback"
            name="feedback"
            className="form-control"
            placeholder="How did the interview go? Questions asked, interviewer comments..."
            value={formData.feedback}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary">
          {submitLabel || 'Save Interview'}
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

export default InterviewForm;
