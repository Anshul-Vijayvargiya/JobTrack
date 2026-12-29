import React, { useEffect, useState } from 'react';
import { AlertTriangle, Check, ExternalLink, Mail, Pencil, Trash2 } from 'lucide-react';
import { gmailApi, getRecordId } from '../services/api';

function EmailDetections({ applications, onApproved, onToast }) {
  const [detections, setDetections] = useState([]);
  const [filter, setFilter] = useState('pending_review');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true); setError('');
    try { setDetections(await gmailApi.detections(filter)); }
    catch (err) { setError(err?.response?.data?.message || 'Could not load email detections.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [filter]);

  const beginReview = (item) => {
    setEditing(getRecordId(item));
    setForm({ companyName: item.companyName || '', jobRole: item.jobRole || '', senderEmail: item.senderEmail || '', recipientEmail: item.recipientEmail || '', emailSubject: item.emailSubject || '', applicationDate: item.applicationDate || '', extractedDescription: item.extractedDescription || '' });
    setError('');
  };

  const change = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  const approve = async (item) => {
    const id = getRecordId(item);
    setBusyId(id); setError('');
    try {
      const updated = await gmailApi.updateDetection(id, form);
      const result = await gmailApi.approveDetection(id, { companyName: updated.companyName, jobRole: updated.jobRole });
      onApproved(result.application);
      setEditing(null);
      onToast(`Added ${result.application.company} to My Applications.`);
      await load();
    } catch (err) { setError(err?.response?.data?.message || 'Could not approve this detection.'); }
    finally { setBusyId(''); }
  };

  const discard = async (item) => {
    const id = getRecordId(item);
    setBusyId(id); setError('');
    try { await gmailApi.discardDetection(id); setEditing(null); onToast('Detection discarded.', 'info'); await load(); }
    catch (err) { setError(err?.response?.data?.message || 'Could not discard this detection.'); }
    finally { setBusyId(''); }
  };

  return (
    <section>
      <div className="page-header">
        <div><h2>Email Detections</h2><p className="page-subtitle">Review potential job applications found in your Gmail Sent folder.</p></div>
        <div className="gmail-filter-tabs" role="group" aria-label="Filter detections">
          {[['pending_review', 'Needs review'], ['approved', 'Approved'], ['discarded', 'Discarded']].map(([value, label]) => <button type="button" key={value} className={`tab-btn ${filter === value ? 'active' : ''}`} onClick={() => { setFilter(value); setEditing(null); }}>{label}</button>)}
        </div>
      </div>
      {error && <div className="error-banner" role="alert">{error}</div>}
      {loading ? <div className="section-box">Loading email detections…</div> : detections.length === 0 ? (
        <div className="section-box gmail-empty"><Mail size={24} /><h3>{filter === 'pending_review' ? 'No emails to review yet' : 'Nothing here yet'}</h3><p>Connect Gmail in Settings and choose Sync Now to look for likely job application emails.</p></div>
      ) : <div className="gmail-detection-list">
        {detections.map((item) => {
          const id = getRecordId(item);
          const isEditing = editing === id;
          return <article className="gmail-detection-card" key={id}>
            <div className="gmail-detection-top"><div><span className="gmail-detection-date">{new Date(`${item.applicationDate}T00:00:00`).toLocaleDateString()}</span><h3>{item.companyName || 'Company not identified'} <span className="gmail-role-divider">·</span> {item.jobRole || 'Role not identified'}</h3></div><span className={`gmail-confidence ${item.confidence >= .85 ? 'high' : ''}`}>{Math.round(item.confidence * 100)}% confidence</span></div>
            <div className="gmail-detection-meta"><span><Mail size={14} />From: {item.senderEmail || 'Unknown sender'}</span><span>To: {item.recipientEmail || 'Unknown recipient'}</span><span className="gmail-subject">Subject: {item.emailSubject || '(no subject)'}</span><span className={`detection-status status-${item.status}`}>{item.status === 'pending_review' ? 'Needs review' : item.status}</span></div>
            {item.status === 'pending_review' && item.reviewReason && <div className="gmail-duplicate-warning"><AlertTriangle size={15} />{item.reviewReason}</div>}
            {(item.possibleDuplicate || (form.companyName && form.jobRole && applications.some((app) => app.company?.toLowerCase() === form.companyName.trim().toLowerCase() && app.role?.toLowerCase() === form.jobRole.trim().toLowerCase()))) && <div className="gmail-duplicate-warning"><AlertTriangle size={15} />A similar company and role already exist in My Applications. Review before adding.</div>}
            {isEditing ? <div className="gmail-review-form">
              <div className="form-grid">
                <label className="form-group"><span className="form-label">Company name *</span><input className="form-control" name="companyName" value={form.companyName} onChange={change} maxLength={160} /></label>
                <label className="form-group"><span className="form-label">Job role *</span><input className="form-control" name="jobRole" value={form.jobRole} onChange={change} maxLength={160} /></label>
                <label className="form-group"><span className="form-label">Sender email</span><input className="form-control" name="senderEmail" type="email" value={form.senderEmail} onChange={change} /></label>
                <label className="form-group"><span className="form-label">Recipient email</span><input className="form-control" name="recipientEmail" type="email" value={form.recipientEmail} onChange={change} /></label>
                <label className="form-group"><span className="form-label">Application date</span><input className="form-control" name="applicationDate" type="date" value={form.applicationDate} onChange={change} /></label>
                <label className="form-group full-width"><span className="form-label">Email subject</span><input className="form-control" name="emailSubject" value={form.emailSubject} onChange={change} maxLength={500} /></label>
                <label className="form-group full-width"><span className="form-label">Job description (if found)</span><textarea className="form-control" name="extractedDescription" value={form.extractedDescription} onChange={change} maxLength={2000} rows={3} /></label>
              </div>
              <div className="gmail-review-actions"><button type="button" className="btn btn-secondary" onClick={() => setEditing(null)}>Cancel</button><button type="button" className="btn btn-primary" disabled={Boolean(busyId) || !form.companyName.trim() || !form.jobRole.trim()} onClick={() => approve(item)}><Check size={15} />{busyId === id ? 'Adding…' : 'Approve & Add to Applications'}</button></div>
            </div> : <div className="gmail-detection-actions">
              {item.status === 'pending_review' && <><button type="button" className="btn btn-secondary btn-sm" onClick={() => beginReview(item)}><Pencil size={14} />Review / Edit</button><button type="button" className="btn btn-danger-outline btn-sm" disabled={Boolean(busyId)} onClick={() => discard(item)}><Trash2 size={14} />Discard</button></>}
              <a className="gmail-open-message" href={`https://mail.google.com/mail/u/0/#all/${encodeURIComponent(item.gmailMessageId)}`} target="_blank" rel="noreferrer"><ExternalLink size={14} />Open email</a>
            </div>}
          </article>;
        })}
      </div>}
    </section>
  );
}

export default EmailDetections;
