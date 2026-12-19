import React from 'react';
import { useCallback, useEffect, useState } from 'react';
import { Bell, Compass, Feather, LogOut, Menu, Search, Settings2, Sparkles, Users, X } from 'lucide-react';
import AuthScreen from './components/AuthScreen';
import Composer from './components/Composer';
import PostCard from './components/PostCard';
import { useAuth } from './context/AuthContext';
import { api } from './lib/api';

function initials(name='S') { return name.slice(0,1).toUpperCase(); }
function AppShell() {
  const { user, token, signOut } = useAuth();
  const [posts, setPosts] = useState([]); const [page, setPage] = useState(1); const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true); const [loadingMore, setLoadingMore] = useState(false); const [error, setError] = useState(''); const [query, setQuery] = useState(''); const [mobileNav, setMobileNav] = useState(false);
  const load = useCallback(async (nextPage=1, append=false) => {
    append ? setLoadingMore(true) : setLoading(true); setError('');
    try { const data = await api(`/posts?page=${nextPage}&limit=8`, { token }); setPosts(old => append ? [...old, ...data.posts] : data.posts); setPage(data.page); setPages(data.pages); }
    catch (err) { setError(err.message); } finally { setLoading(false); setLoadingMore(false); }
  }, [token]);
  useEffect(() => { load(1); }, [load]);
  async function publish(payload) { const data = await api('/posts', { token, method: 'POST', body: JSON.stringify(payload) }); setPosts(old => [data.post, ...old]); }
  async function like(id) { try { const data = await api(`/posts/${id}/like`, { token, method: 'POST' }); setPosts(old => old.map(p => p.id === id ? { ...p, ...data } : p)); } catch (e) { setError(e.message); } }
  async function comment(id, text) { const data = await api(`/posts/${id}/comments`, { token, method: 'POST', body: JSON.stringify({ text }) }); setPosts(old => old.map(p => p.id === id ? { ...p, ...data } : p)); }
  async function remove(id) { if (!window.confirm('Delete this post? This cannot be undone.')) return; try { await api(`/posts/${id}`, { token, method: 'DELETE' }); setPosts(old => old.filter(p => p.id !== id)); } catch (e) { setError(e.message); } }
  const visiblePosts = posts.filter(p => `${p.username} ${p.text}`.toLowerCase().includes(query.toLowerCase()));
  return <div className="app-shell">
    <header className="topbar"><button className="mobile-menu icon-button" onClick={() => setMobileNav(!mobileNav)} aria-label="Open navigation">{mobileNav ? <X/> : <Menu/>}</button><a className="brand" href="#top"><span className="brand-mark"><Compass size={19}/></span> socialsphere</a><div className="topbar-search"><Search size={17}/><input placeholder="Find a thought, a person…" value={query} onChange={e => setQuery(e.target.value)}/><kbd>⌘ K</kbd></div><div className="topbar-right"><button className="icon-button notification-button" aria-label="Notifications"><Bell size={19}/><i/></button><div className="top-user"><div className="avatar avatar-user">{initials(user.username)}</div><span>{user.username}</span></div><button className="icon-button logout-button" onClick={signOut} title="Sign out" aria-label="Sign out"><LogOut size={18}/></button></div></header>
    <div className="workspace" id="top"><aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}><div className="sidebar-label">YOUR SPACE</div><button className="nav-item active"><Compass size={18}/> <span>Explore</span></button><button className="nav-item" onClick={() => setQuery(user.username)}><Users size={18}/> <span>My circle</span></button><button className="nav-item" onClick={() => setQuery('')}><Feather size={18}/> <span>All conversations</span></button><div className="sidebar-divider"/><div className="sidebar-label">YOUR ACCOUNT</div><div className="sidebar-profile"><div className="avatar avatar-user">{initials(user.username)}</div><div><strong>{user.username}</strong><span>Member</span></div></div><button className="nav-item" onClick={signOut}><Settings2 size={18}/><span>Sign out</span></button><div className="sidebar-note"><Sparkles size={17}/><p>A little reminder: the best conversations start with curiosity.</p></div><div className="sidebar-footer">SOCIALSPHERE <span>·</span> MADE FOR PEOPLE</div></aside>
      <main className="feed-column"><div className="page-heading"><div><p className="eyebrow">THE COMMUNITY</p><h1>Good afternoon<span>, {user.username}.</span></h1><p className="muted">A few things worth your time today.</p></div><div className="date-note">YOUR FEED <span>↗</span></div></div>
        <Composer user={user} onPublish={publish}/>{error && <div className="notice-error">{error}<button onClick={() => setError('')}>Dismiss</button></div>}
        <div className="feed-heading"><div><h2>Latest conversations</h2><span>{posts.length} {posts.length === 1 ? 'post' : 'posts'} loaded</span></div><span className="sort-label">NEWEST FIRST <span>↓</span></span></div>
        {loading ? <div className="loading-state"><div className="loader"/><span>Finding the latest conversations…</span></div> : visiblePosts.length ? <div className="post-list">{visiblePosts.map(post => <PostCard key={post.id} post={post} currentUser={user} onLike={like} onComment={comment} onDelete={remove}/>)}</div> : <div className="empty-state"><div className="empty-icon"><Feather size={22}/></div><h3>{query ? 'Nothing found just yet.' : 'The first page is yours.'}</h3><p>{query ? 'Try another search, or clear the field to see every post.' : 'Share a thought or a moment. Your community starts with one post.'}</p></div>}
        {!loading && page < pages && <button className="load-more" disabled={loadingMore} onClick={() => load(page + 1, true)}>{loadingMore ? 'Loading…' : 'Load more conversations'}</button>}
        <footer className="feed-footer">A GOOD PLACE TO BE <span>·</span> TAKE WHAT YOU NEED, LEAVE SOMETHING KIND.</footer>
      </main>
      <aside className="right-rail"><section className="welcome-card"><p className="eyebrow">A NOTE FROM US</p><div className="welcome-art"><div className="art-circle circle-a"/><div className="art-circle circle-b"/><span>✳</span></div><h3>Make space<br/>for <em>good things.</em></h3><p>Share what matters. Find people who get it. Keep the internet a little more human.</p><div className="welcome-signature">THE SOCIALSPHERE TEAM</div></section><section className="guidelines"><p className="eyebrow">A FEW HOUSE RULES</p><div><span>01</span> Be curious, not unkind.</div><div><span>02</span> Give credit where it's due.</div><div><span>03</span> Make room for other voices.</div></section><div className="rail-footer">ABOUT <span>·</span> COMMUNITY <span>·</span> PRIVACY</div></aside>
    </div>
  </div>;
}
export default function App() { const { user, checking } = useAuth(); if (checking) return <div className="boot-screen"><div className="loader"/><span>Opening your space…</span></div>; return user ? <AppShell/> : <AuthScreen/>; }
