import React from 'react';
import { useRef, useState } from 'react';
import { ImagePlus, Send, X } from 'lucide-react';
import { uploadImage } from '../lib/api';

export default function Composer({ user, onPublish }) {
  const [text, setText] = useState(''); const [file, setFile] = useState(null); const [preview, setPreview] = useState('');
  const [busy, setBusy] = useState(false); const [error, setError] = useState(''); const picker = useRef(null);
  function choose(e) { const next = e.target.files?.[0]; if (!next) return; if (!next.type.startsWith('image/')) return setError('Please choose an image.'); if (next.size > 5 * 1024 * 1024) return setError('Image must be under 5 MB.'); setFile(next); setPreview(URL.createObjectURL(next)); setError(''); }
  async function publish() {
    if (!text.trim() && !file) return setError('Write something or add an image first.');
    setBusy(true); setError('');
    try { const imageUrl = file ? await uploadImage(file) : ''; await onPublish({ text, imageUrl }); setText(''); setFile(null); setPreview(''); if (picker.current) picker.current.value = ''; }
    catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  return <section className="composer panel"><div className="composer-top"><div className="avatar avatar-user">{user.username.slice(0,1).toUpperCase()}</div><div><strong>Share something, {user.username}</strong><p className="muted small">A thought, a moment, or something you found.</p></div></div>
    <textarea value={text} onChange={e => setText(e.target.value)} maxLength={2000} placeholder="What's on your mind today?" aria-label="Post text"/>
    {preview && <div className="image-preview"><img src={preview} alt="Selected upload preview"/><button className="icon-button preview-remove" onClick={() => { setFile(null); setPreview(''); }} aria-label="Remove image"><X size={16}/></button></div>}
    {error && <p className="form-error">{error}</p>}
    <div className="composer-bottom"><div className="composer-tools"><button className="tool-button" onClick={() => picker.current?.click()}><ImagePlus size={17}/> Add photo</button><input ref={picker} type="file" accept="image/*" hidden onChange={choose}/><span className="char-count">{text.length}/2000</span></div><button className="button button-dark publish-button" onClick={publish} disabled={busy}>{busy ? 'Publishing…' : 'Publish'} <Send size={15}/></button></div>
  </section>;
}
