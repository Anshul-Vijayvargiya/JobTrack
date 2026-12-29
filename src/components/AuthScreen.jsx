import React, { useState } from 'react';
import { ArrowRight, BriefcaseBusiness, LockKeyhole, Mail, UserRound } from 'lucide-react';
import Logo from './Logo';

function AuthScreen({ onAuthenticate }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const isRegister = mode === 'register';
  const isVerify = mode === 'verify';

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const result = await onAuthenticate(mode, isVerify ? { email, code } : { name, email, password });
      if (mode === 'register') setMode('verify');
      if (result?.message) setError(result.message);
    } catch (err) {
      const timeoutMessage = isRegister
        ? 'Registration is taking longer than expected. The server may be waking up or the verification email may be delayed. Please wait and try again.'
        : 'Sign-in is taking longer than expected. Please try again.';
      setError(err?.response?.data?.message || (err?.code === 'ECONNABORTED' || err?.code === 'ETIMEDOUT' ? timeoutMessage : 'Could not sign in. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-brand"><Logo /></div>
        <div className="auth-intro">
          <span className="auth-kicker"><BriefcaseBusiness size={14} /> YOUR CAREER, IN FOCUS</span>
          <h1>{isVerify ? 'Verify your email' : isRegister ? 'Create your account' : 'Welcome back'}</h1>
          <p>{isVerify ? `Enter the 6-digit code sent to ${email}.` : isRegister ? 'Start organizing your job search in one place.' : 'Sign in to pick up where your job search left off.'}</p>
        </div>
        <form className="auth-form" onSubmit={handleSubmit}>
          {isRegister && (
            <label className="auth-field">
              <span>Your name</span>
              <span className="auth-input-wrap"><UserRound size={17} /><input autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Alex Morgan" required maxLength={80} /></span>
            </label>
          )}
          {!isVerify && <label className="auth-field">
            <span>Email address</span>
            <span className="auth-input-wrap"><Mail size={17} /><input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required /></span>
          </label>}
          {!isVerify && <label className="auth-field">
            <span>Password</span>
            <span className="auth-input-wrap"><LockKeyhole size={17} /><input type="password" autoComplete={isRegister ? 'new-password' : 'current-password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder={isRegister ? 'At least 8 characters' : 'Enter your password'} required minLength={isRegister ? 8 : undefined} maxLength={128} /></span>
          </label>}
          {isVerify && <label className="auth-field">
            <span>Verification code</span>
            <span className="auth-input-wrap"><Mail size={17} /><input inputMode="numeric" autoComplete="one-time-code" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="000000" required pattern="[0-9]{6}" /></span>
          </label>}
          {error && <div className="auth-error" role="alert">{error}</div>}
          <button className="btn btn-primary auth-submit" type="submit" disabled={submitting}>
            {submitting ? 'Please wait…' : isVerify ? 'Verify and continue' : isRegister ? 'Send verification code' : 'Sign in'}
            {!submitting && <ArrowRight size={16} />}
          </button>
        </form>
        {!isVerify && <p className="auth-switch">
          {isRegister ? 'Already have an account?' : 'New to JobTrack?'}{' '}
          <button type="button" onClick={() => { setMode(isRegister ? 'login' : 'register'); setError(''); }}>
            {isRegister ? 'Sign in' : 'Create an account'}
          </button>
        </p>}
        <p className="auth-security">Your job search data is private to your account.</p>
      </section>
    </main>
  );
}

export default AuthScreen;
