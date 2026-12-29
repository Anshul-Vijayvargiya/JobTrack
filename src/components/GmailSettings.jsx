import React, { useEffect, useState } from 'react';
import { CheckCircle2, ExternalLink, Mail, RefreshCw, Unplug } from 'lucide-react';
import { gmailApi } from '../services/api';

function GmailSettings({ onToast }) {
  const [status, setStatus] = useState(null);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');

  const loadStatus = async () => {
    try { setStatus(await gmailApi.status()); }
    catch (err) { setError(err?.response?.data?.message || 'Could not load Gmail connection status.'); }
  };

  useEffect(() => { loadStatus(); }, []);

  const connect = async () => {
    setBusy('connect'); setError('');
    try {
      const { url } = await gmailApi.authUrl();
      window.location.assign(url);
    } catch (err) {
      setError(err?.response?.data?.message || 'Could not start Google authorization.');
      setBusy('');
    }
  };

  const sync = async () => {
    setBusy('sync'); setError('');
    try {
      const result = await gmailApi.sync();
      await loadStatus();
      onToast(`Checked ${result.checked} sent emails; found ${result.detected} possible applications.${result.detected === 0 ? ' Check Email Detections; only recent sent emails are scanned.' : ''}`);
    } catch (err) { setError(err?.response?.data?.message || 'Gmail sync failed.'); }
    finally { setBusy(''); }
  };

  const disconnect = async () => {
    setBusy('disconnect'); setError('');
    try {
      await gmailApi.disconnect();
      await loadStatus();
      onToast('Gmail disconnected.', 'info');
    } catch (err) { setError(err?.response?.data?.message || 'Could not disconnect Gmail.'); }
    finally { setBusy(''); }
  };

  return (
    <section>
      <div className="page-header">
        <div><h2>Settings</h2><p className="page-subtitle">Manage your JobTrack integrations.</p></div>
      </div>
      <div className="section-box gmail-settings-card">
        <div className="gmail-settings-heading">
          <div className="gmail-icon"><Mail size={22} /></div>
          <div><h3>Gmail integration</h3><p>Find likely job application emails in Sent. JobTrack only reads email and never sends or changes messages.</p></div>
        </div>
        {error && <div className="auth-error gmail-settings-error" role="alert">{error}</div>}
        {status?.connected ? (
          <div className="gmail-connected-panel">
            <div className="gmail-connected-status"><CheckCircle2 size={19} /><div><strong>Connected to Gmail</strong><span>{status.email}</span></div></div>
            <p className="gmail-sync-time">{status.lastSyncAt ? `Last sync: ${new Date(status.lastSyncAt).toLocaleString()}` : 'No sync yet. Choose Sync Now to check recent sent emails.'}</p>
            <div className="gmail-actions">
              <button type="button" className="btn btn-primary" onClick={sync} disabled={Boolean(busy)}><RefreshCw size={15} />{busy === 'sync' ? 'Syncing…' : 'Sync Now'}</button>
              <button type="button" className="btn btn-danger-outline" onClick={disconnect} disabled={Boolean(busy)}><Unplug size={15} />{busy === 'disconnect' ? 'Disconnecting…' : 'Disconnect Gmail'}</button>
            </div>
          </div>
        ) : (
          <div className="gmail-connect-panel">
            <p>{status?.configured ? 'Connect your Google account to scan recent messages in Sent.' : 'Google OAuth is not configured yet. Add the Google OAuth credentials and token encryption key to server/.env, then restart the backend.'}</p>
            <button type="button" className="btn btn-primary" onClick={connect} disabled={!status?.configured || Boolean(busy)}><Mail size={15} />{busy === 'connect' ? 'Opening Google…' : 'Connect Gmail'}<ExternalLink size={14} /></button>
          </div>
        )}
        <div className="gmail-privacy-note"><strong>Read-only access</strong><span>JobTrack requests the Gmail read-only scope. Pending detections stay out of My Applications until you approve them.</span></div>
      </div>
    </section>
  );
}

export default GmailSettings;
