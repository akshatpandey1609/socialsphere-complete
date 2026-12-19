import React from 'react';
import { useState } from 'react';
import { ArrowUpRight, Compass, LockKeyhole, Mail, UserRound } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';

export default function AuthScreen() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const { signIn } = useAuth();
  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  async function submit(e) {
    e.preventDefault(); setError(''); setBusy(true);
    try { const data = await api(`/auth/${mode}`, { method: 'POST', body: JSON.stringify(form) }); signIn(data); }
    catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  return <main className="auth-shell">
    <section className="auth-story"><div className="brand brand-light"><span className="brand-mark"><Compass size={19}/></span> socialsphere</div>
      <div className="story-copy"><p className="eyebrow">A SPACE TO SHARE</p><h1>Good things<br/>happen <em>together.</em></h1><p>A quieter corner of the internet for the things worth sharing — ideas, small wins, everyday moments.</p></div>
      <div className="story-foot"><span>Make room for real connection.</span><span>EST. 2026</span></div>
      <div className="story-orbit orbit-one"/><div className="story-orbit orbit-two"/><div className="story-orbit orbit-three"/>
    </section>
    <section className="auth-panel"><div className="auth-mobile-brand brand"><span className="brand-mark"><Compass size={19}/></span> socialsphere</div><div className="auth-card">
      <p className="eyebrow">{mode === 'login' ? 'WELCOME BACK' : 'YOUR NEXT CHAPTER'}</p><h2>{mode === 'login' ? 'Sign in to your space.' : 'Create your account.'}</h2><p className="muted">{mode === 'login' ? 'Pick up where you left off.' : 'It takes less than a minute to get started.'}</p>
      <form onSubmit={submit} className="auth-form">
        {mode === 'signup' && <label className="field"><span>Username</span><div className="input-wrap"><UserRound size={17}/><input name="username" value={form.username} onChange={update} placeholder="e.g. akshat.p" minLength="3" maxLength="24" required/></div></label>}
        <label className="field"><span>Email address</span><div className="input-wrap"><Mail size={17}/><input name="email" type="email" value={form.email} onChange={update} placeholder="you@example.com" required/></div></label>
        <label className="field"><span>Password</span><div className="input-wrap"><LockKeyhole size={17}/><input name="password" type="password" value={form.password} onChange={update} placeholder="At least 8 characters" minLength="8" required/></div></label>
        {error && <p className="form-error">{error}</p>}
        <button className="button button-dark button-wide" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'} <ArrowUpRight size={17}/></button>
      </form>
      <p className="auth-switch">{mode === 'login' ? 'New around here?' : 'Already have an account?'} <button onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError(''); }}> {mode === 'login' ? 'Create an account' : 'Sign in'}</button></p>
    </div><p className="auth-legal">By continuing, you agree to keep this space kind and respectful.</p></section>
  </main>;
}
