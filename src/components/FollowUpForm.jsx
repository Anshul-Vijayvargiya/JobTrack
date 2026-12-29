import React, { useState } from 'react';
import { REMINDER_STATUSES } from '../data/constants';
import { getTodayISO } from '../utils/nextActions';

function FollowUpForm({ initialData, onSubmit, onCancel, submitLabel }) {
  const [formData, setFormData] = useState({
    company: initialData?.company || '',
    hrName: initialData?.hrName || '',
    hrContact: initialData?.hrContact || '',
    followUpDate: initialData?.followUpDate || getTodayISO(),
    notes: initialData?.notes || '',
    status: initialData?.status || 'Pending',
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
    if (!formData.followUpDate) {
      newErrors.followUpDate = 'Follow-up date is required.';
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
      hrName: formData.hrName.trim(),
      hrContact: formData.hrContact.trim(),
      followUpDate: formData.followUpDate,
      notes: formData.notes.trim(),
      status: formData.status,
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="form-grid">
        <div className="form-group">
          <label htmlFor="fol-company" className="form-label">
            Company Name <span className="required-mark">*</span>
          </label>
          <input
            id="fol-company"
            name="company"
            type="text"
            className="form-control"
            placeholder="e.g. Accenture"
            value={formData.company}
            onChange={handleChange}
          />
          {errors.company && <span className="form-error">{errors.company}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="fol-date" className="form-label">
            Follow-up Date <span className="required-mark">*</span>
          </label>
          <input
            id="fol-date"
            name="followUpDate"
            type="date"
            className="form-control"
            value={formData.followUpDate}
            onChange={handleChange}
          />
          {errors.followUpDate && (
            <span className="form-error">{errors.followUpDate}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="fol-hrName" className="form-label">
            HR Name
          </label>
          <input
            id="fol-hrName"
            name="hrName"
            type="text"
            className="form-control"
            placeholder="e.g. Ananya Sharma"
            value={formData.hrName}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="fol-hrContact" className="form-label">
            HR Email / Contact
          </label>
          <input
            id="fol-hrContact"
            name="hrContact"
            type="text"
            className="form-control"
            placeholder="email@company.com or phone number"
            value={formData.hrContact}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="fol-status" className="form-label">
            Reminder Status
          </label>
          <select
            id="fol-status"
            name="status"
            className="form-control"
            value={formData.status}
            onChange={handleChange}
          >
            {REMINDER_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group full-width">
          <label htmlFor="fol-notes" className="form-label">
            Follow-up Notes
          </label>
          <textarea
            id="fol-notes"
            name="notes"
            className="form-control"
            placeholder="What to ask or mention in your follow-up..."
            value={formData.notes}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary">
          {submitLabel || 'Save Reminder'}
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

export default FollowUpForm;
