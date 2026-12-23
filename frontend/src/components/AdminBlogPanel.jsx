import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  Database,
  Eye,
  Image as ImageIcon,
  Lock,
  LogOut,
  MoveDown,
  MoveUp,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import { apiUrl, resolveMediaUrl } from '../utils/api.js';

const TOKEN_KEY = 'umt_admin_token';

function toSlug(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 160);
}

function createEmptyPost() {
  return {
    id: null,
    title: '',
    slug: '',
    category: 'Bottle Un-Scramblers',
    date: 'December 2026',
    readTime: '5 min read',
    author: 'Usha Machine Tools Engineering Team',
    image: '/assets/uns-1200.webp',
    relatedMachineId: 'uns-1200',
    metaDescription: '',
    excerpt: '',
    highlights: [''],
    sections: [
      {
        heading: 'Overview',
        paragraphs: [''],
        subHeading: '',
        bullets: [],
        table: null,
      },
    ],
    ctaBox: {
      heading: 'Ready to Upgrade Your Packaging Line?',
      text: 'Talk to our engineering team for container trials, CAD layouts, and speed recommendations.',
      phone: '+91 99309 31031',
      email: 'sales@umtpackaging.com',
      whatsapp: '+91 83800 96690',
    },
    status: 'published',
  };
}

function cloneForEditor(post) {
  return {
    id: post.id ?? null,
    title: post.title || '',
    slug: post.slug || '',
    category: post.category || 'Packaging Automation',
    date: post.date || 'December 2026',
    readTime: post.readTime || '5 min read',
    author: post.author || 'Usha Machine Tools Engineering Team',
    image: post.image || '/assets/uns-1200.webp',
    relatedMachineId: post.relatedMachineId || '',
    metaDescription: post.metaDescription || post.excerpt || '',
    excerpt: post.excerpt || '',
    highlights: Array.isArray(post.highlights) && post.highlights.length > 0 ? [...post.highlights] : [''],
    sections:
      Array.isArray(post.sections) && post.sections.length > 0
        ? post.sections.map((s) => ({
            heading: s.heading || '',
            paragraphs: Array.isArray(s.paragraphs) ? [...s.paragraphs] : s.body ? [s.body] : [],
            subHeading: s.subHeading || '',
            bullets: Array.isArray(s.bullets)
              ? s.bullets.map((b) => ({ label: b.label || '', text: b.text || '' }))
              : [],
            table: s.table
              ? {
                  headers: [...(s.table.headers || ['Column 1', 'Column 2'])],
                  rows: (s.table.rows || []).map((r) => [...r]),
                }
              : null,
          }))
        : [{ heading: 'Overview', paragraphs: [''], subHeading: '', bullets: [], table: null }],
    ctaBox: post.ctaBox
      ? { ...post.ctaBox }
      : {
          heading: 'Ready to Upgrade Your Packaging Line?',
          text: 'Talk to our engineering team for container trials, CAD layouts, and speed recommendations.',
          phone: '+91 99309 31031',
          email: 'sales@umtpackaging.com',
          whatsapp: '+91 83800 96690',
        },
    status: post.status === 'draft' ? 'draft' : 'published',
  };
}

export default function AdminBlogPanel({
  machines,
  onBlogsChanged,
  onOpenBlogSlug,
  onBackHome,
}) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || '');
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  const [dbStatus, setDbStatus] = useState(null);
  const [mysqlForm, setMysqlForm] = useState({
    serviceUri: '',
    host: '127.0.0.1',
    port: '3306',
    user: 'root',
    password: '',
    database: 'umt_packaging',
    ssl: 'auto',
  });
  const [connectingDb, setConnectingDb] = useState(false);
  const [adminBlogs, setAdminBlogs] = useState([]);
  const [assetsList, setAssetsList] = useState([]);
  const [loadingBlogs, setLoadingBlogs] = useState(false);

  const [draft, setDraft] = useState(createEmptyPost);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [notice, setNotice] = useState(null);
  const editorRef = useRef(null);

  const scrollToEditorOnMobile = () => {
    if (typeof window !== 'undefined' && window.innerWidth < 980) {
      requestAnimationFrame(() => {
        editorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  };

  const authHeaders = (extra = {}) => ({
    Authorization: `Bearer ${token}`,
    ...extra,
  });

  const loadAdminWorkspace = async (activeToken = token) => {
    if (!activeToken) return;
    setLoadingBlogs(true);
    try {
      const [blogsRes, assetsRes] = await Promise.all([
        fetch(apiUrl('/api/admin/blogs'), { headers: { Authorization: `Bearer ${activeToken}` } }),
        fetch(apiUrl('/api/admin/assets'), { headers: { Authorization: `Bearer ${activeToken}` } }),
      ]);

      if (blogsRes.status === 401) {
        localStorage.removeItem(TOKEN_KEY);
        setToken('');
        setAuthError('Session expired. Please sign in again.');
        return;
      }

      const blogsData = await blogsRes.json().catch(() => ({}));
      if (blogsData.db) setDbStatus(blogsData.db);

      if (blogsRes.ok && blogsData.ok) {
        const list = blogsData.blogs || [];
        setAdminBlogs(list);
        if (list.length > 0 && !draft.id) {
          setDraft(cloneForEditor(list[0]));
        }
      } else {
        setNotice({
          type: 'error',
          text: blogsData.error || 'Could not load blogs from MySQL.',
        });
      }

      const assetsData = await assetsRes.json().catch(() => ({}));
      if (assetsRes.ok && assetsData.ok) {
        setAssetsList(assetsData.images || []);
      }
    } catch (err) {
      setNotice({ type: 'error', text: err.message || 'Server connection error.' });
    } finally {
      setLoadingBlogs(false);
    }
  };

  useEffect(() => {
    if (token) {
      loadAdminWorkspace(token);
    }
  }, [token]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await fetch(apiUrl('/api/admin/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        const missingBackendMsg =
          !import.meta.env.VITE_API_BASE_URL && window.location.hostname !== 'localhost'
            ? 'Backend URL not linked on frontend. Set VITE_API_BASE_URL in Vercel Environment Variables and Redeploy.'
            : `Login failed (HTTP ${res.status}).`;
        setAuthError(data.error || missingBackendMsg);
        return;
      }
      localStorage.setItem(TOKEN_KEY, data.token);
      setToken(data.token);
      setDbStatus(data.db || null);
      setPassword('');
    } catch {
      setAuthError('Notification/Admin backend (port 5000) is not reachable.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch(apiUrl('/api/admin/logout'), { method: 'POST', headers: authHeaders() });
    } catch {
      // Ignore network errors on logout
    }
    localStorage.removeItem(TOKEN_KEY);
    setToken('');
    setAdminBlogs([]);
  };

  const handleReconnectDb = async () => {
    setNotice(null);
    const res = await fetch(apiUrl('/api/admin/db/reconnect'), {
      method: 'POST',
      headers: authHeaders(),
    });
    const data = await res.json().catch(() => ({}));
    if (data.db) setDbStatus(data.db);
    if (res.ok && data.ok) {
      setNotice({ type: 'success', text: 'Connected to MySQL and verified blogs table.' });
      await loadAdminWorkspace();
      onBlogsChanged?.();
    } else {
      setNotice({ type: 'error', text: data.error || 'Could not connect to MySQL.' });
    }
  };

  const handleConfigureMysql = async (e) => {
    e.preventDefault();
    setNotice(null);
    setConnectingDb(true);
    try {
      const res = await fetch(apiUrl('/api/admin/db/configure'), {
        method: 'POST',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(mysqlForm),
      });
      const data = await res.json().catch(() => ({}));
      if (data.db) setDbStatus(data.db);
      if (res.ok && data.ok) {
        setNotice({
          type: 'success',
          text: 'MySQL connected, saved to .env, and blogs initialized cleanly!',
        });
        await loadAdminWorkspace();
        onBlogsChanged?.();
      } else {
        setNotice({
          type: 'error',
          text: data.error || 'Could not connect to MySQL. Please verify password & MYSQL80 service.',
        });
      }
    } catch (err) {
      setNotice({ type: 'error', text: err.message || 'Could not reach backend server.' });
    } finally {
      setConnectingDb(false);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploading(true);
    setNotice(null);
    try {
      const form = new FormData();
      form.append('image', file);
      const res = await fetch(apiUrl('/api/admin/upload'), {
        method: 'POST',
        headers: authHeaders(),
        body: form,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setNotice({ type: 'error', text: data.error || 'Image upload failed.' });
        return;
      }
      setDraft((prev) => ({ ...prev, image: data.url }));
      setAssetsList((prev) => [
        { label: `Uploaded: ${data.filename}`, url: data.url, group: 'Uploaded' },
        ...prev,
      ]);
      setNotice({ type: 'success', text: `Uploaded "${data.filename}" cleanly.` });
    } catch (err) {
      setNotice({ type: 'error', text: err.message || 'Image upload failed.' });
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setNotice(null);
    if (!draft.title.trim()) {
      setNotice({ type: 'error', text: 'Please enter a blog title before saving.' });
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...draft,
        slug: draft.slug.trim() || toSlug(draft.title),
      };
      const isEdit = Boolean(draft.id);
      const res = await fetch(
        apiUrl(isEdit ? `/api/admin/blogs/${draft.id}` : '/api/admin/blogs'),
        {
          method: isEdit ? 'PUT' : 'POST',
          headers: authHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setNotice({ type: 'error', text: data.error || 'Failed to save blog in MySQL.' });
        return;
      }

      const saved = cloneForEditor(data.blog);
      setDraft(saved);
      setNotice({
        type: 'success',
        text: isEdit
          ? `Updated "${saved.title}" in MySQL.`
          : `Created "${saved.title}" in MySQL.`,
      });
      await loadAdminWorkspace();
      onBlogsChanged?.();
    } catch (err) {
      setNotice({ type: 'error', text: err.message || 'Failed to save blog.' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    setNotice(null);
    try {
      const res = await fetch(apiUrl(`/api/admin/blogs/${id}`), {
        method: 'DELETE',
        headers: authHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setNotice({ type: 'error', text: data.error || 'Failed to delete blog.' });
        return;
      }
      setConfirmDeleteId(null);
      setNotice({ type: 'success', text: 'Article deleted from MySQL.' });
      const remaining = adminBlogs.filter((b) => b.id !== id);
      setAdminBlogs(remaining);
      setDraft(remaining.length > 0 ? cloneForEditor(remaining[0]) : createEmptyPost());
      onBlogsChanged?.();
    } catch (err) {
      setNotice({ type: 'error', text: err.message || 'Delete request failed.' });
    }
  };

  // Highlight helpers
  const updateHighlight = (idx, value) => {
    setDraft((prev) => {
      const next = [...prev.highlights];
      next[idx] = value;
      return { ...prev, highlights: next };
    });
  };

  const addHighlight = () =>
    setDraft((prev) => ({ ...prev, highlights: [...prev.highlights, ''] }));

  const removeHighlight = (idx) =>
    setDraft((prev) => ({
      ...prev,
      highlights: prev.highlights.filter((_, i) => i !== idx),
    }));

  // Section helpers
  const updateSection = (sIdx, patch) => {
    setDraft((prev) => {
      const next = prev.sections.map((s, i) => (i === sIdx ? { ...s, ...patch } : s));
      return { ...prev, sections: next };
    });
  };

  const moveSection = (sIdx, dir) => {
    setDraft((prev) => {
      const target = sIdx + dir;
      if (target < 0 || target >= prev.sections.length) return prev;
      const next = [...prev.sections];
      [next[sIdx], next[target]] = [next[target], next[sIdx]];
      return { ...prev, sections: next };
    });
  };

  const addSection = () =>
    setDraft((prev) => ({
      ...prev,
      sections: [
        ...prev.sections,
        { heading: 'New Section Heading', paragraphs: [''], subHeading: '', bullets: [], table: null },
      ],
    }));

  const removeSection = (sIdx) =>
    setDraft((prev) => ({
      ...prev,
      sections: prev.sections.filter((_, i) => i !== sIdx),
    }));

  // Login Gate Screen
  if (!token) {
    return (
      <main className="subpage admin-login-main">
        <div className="container">
          <div className="admin-login-card">
            <div className="admin-login-card__head">
              <span className="admin-login-card__icon" aria-hidden="true">
                <Lock size={20} />
              </span>
              <div>
                <h1>Blog Admin Panel</h1>
                <p>MySQL Content Manager · Usha Machine Tools</p>
              </div>
            </div>

            <form onSubmit={handleLogin} className="form-grid" style={{ padding: '1.5rem' }}>
              <div className="field">
                <label htmlFor="admin-user">Admin Username</label>
                <input
                  id="admin-user"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="admin-pass">Password</label>
                <input
                  id="admin-pass"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  required
                />
              </div>

              {authError && (
                <div className="form-status form-status--error" role="alert">
                  {authError}
                </div>
              )}

              <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', alignItems: 'center' }}>
                <button type="submit" className="btn btn--primary" disabled={authLoading}>
                  <span>{authLoading ? 'Signing in...' : 'Sign In to Blog Admin'}</span>
                </button>
                <button
                  type="button"
                  className="btn btn--outline"
                  onClick={() => onBackHome('blogs')}
                >
                  <ArrowLeft size={15} aria-hidden="true" />
                  <span>Back to Blogs</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="subpage admin-panel-main">
      <div className="admin-topbar">
        <div className="container admin-topbar__inner">
          <div className="admin-topbar__left">
            <button
              type="button"
              className="btn btn--outline btn--xs"
              onClick={() => onBackHome('blogs')}
            >
              <ArrowLeft size={14} aria-hidden="true" />
              <span>View Live Blogs</span>
            </button>
            <div>
              <h1 className="admin-topbar__title">Blog CMS Admin Panel (MySQL)</h1>
              <div className="admin-db-pill" data-connected={dbStatus?.connected ? 'true' : 'false'}>
                <Database size={13} aria-hidden="true" />
                {dbStatus?.connected ? (
                  <span>
                    MySQL Connected · {dbStatus.database}.blogs ({adminBlogs.length} articles)
                  </span>
                ) : (
                  <span>
                    MySQL Not Connected ({dbStatus?.error || 'Check MYSQL_PASSWORD in .env'})
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="admin-topbar__actions">
            <button
              type="button"
              className="btn btn--outline btn--xs"
              onClick={handleReconnectDb}
              title="Reconnect MySQL & Initialize Schema"
            >
              <RefreshCw size={13} aria-hidden="true" />
              <span>Sync MySQL</span>
            </button>
            <button
              type="button"
              className="btn btn--dark btn--xs"
              onClick={handleLogout}
            >
              <LogOut size={13} aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>

      <div className="container admin-workspace">
        <aside className="admin-sidebar">
          <div className="admin-sidebar__head">
            <h2>All Articles ({adminBlogs.length})</h2>
            <button
              type="button"
              className="btn btn--primary btn--xs"
              onClick={() => {
                setDraft(createEmptyPost());
                setConfirmDeleteId(null);
                setNotice(null);
                scrollToEditorOnMobile();
              }}
            >
              <Plus size={14} aria-hidden="true" />
              <span>New Article</span>
            </button>
          </div>

          <div className="admin-post-list">
            {loadingBlogs ? (
              <div className="admin-empty">Loading articles from MySQL...</div>
            ) : adminBlogs.length === 0 ? (
              <div className="admin-empty">
                No blogs loaded. Connect MySQL or create your first article.
              </div>
            ) : (
              adminBlogs.map((item) => {
                const isSelected = draft.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`admin-post-item ${isSelected ? 'is-selected' : ''}`}
                    onClick={() => {
                      setDraft(cloneForEditor(item));
                      setConfirmDeleteId(null);
                      setNotice(null);
                      scrollToEditorOnMobile();
                    }}
                  >
                    <img
                      src={resolveMediaUrl(item.image)}
                      alt={item.title || 'Article thumbnail'}
                      className="admin-post-item__thumb"
                    />
                    <div className="admin-post-item__info">
                      <div className="admin-post-item__meta">
                        <span className="admin-status-badge" data-status={item.status}>
                          {item.status}
                        </span>
                        <span>{item.category}</span>
                      </div>
                      <strong>{item.title}</strong>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        <section ref={editorRef} className="admin-editor">
          {notice && (
            <div
              className={`form-status ${
                notice.type === 'success' ? 'form-status--success' : 'form-status--error'
              }`}
              style={{ marginBottom: '1rem' }}
              role="status"
            >
              {notice.type === 'success' && <CheckCircle2 size={16} aria-hidden="true" />}
              <span>{notice.text}</span>
            </div>
          )}

          {dbStatus && !dbStatus.connected && (
            <div className="admin-card" style={{ marginBottom: '1rem', borderColor: '#FECACA', background: '#FFFDFD' }}>
              <div className="admin-card__head">
                <h3 style={{ color: '#991B1B' }}>Connect Cloud (Aiven.io) or Local MySQL</h3>
              </div>
              <p style={{ margin: '0 0 0.85rem', fontSize: '0.85rem', color: 'var(--umt-ink-muted)' }}>
                Paste your <strong>Aiven.io Service URI</strong> (starts with <code>mysql://avnadmin:...</code>)
                or fill Host / Port / User / Password / Database below to connect and seed{' '}
                <code>blogs</code> automatically:
              </p>
              <form onSubmit={handleConfigureMysql} className="form-grid form-grid--2">
                <div className="field" style={{ gridColumn: '1 / -1' }}>
                  <label htmlFor="mysql-uri">Aiven.io Service URI (Quick Connect)</label>
                  <input
                    id="mysql-uri"
                    type="password"
                    value={mysqlForm.serviceUri}
                    onChange={(e) => setMysqlForm((p) => ({ ...p, serviceUri: e.target.value }))}
                    placeholder="mysql://avnadmin:PASSWORD@mysql-xxx.l.aivencloud.com:PORT/defaultdb?ssl-mode=REQUIRED"
                  />
                </div>
                <div className="field">
                  <label htmlFor="mysql-host">Host (or leave blank if URI used)</label>
                  <input
                    id="mysql-host"
                    type="text"
                    value={mysqlForm.host}
                    onChange={(e) => setMysqlForm((p) => ({ ...p, host: e.target.value }))}
                  />
                </div>
                <div className="field">
                  <label htmlFor="mysql-port">Port</label>
                  <input
                    id="mysql-port"
                    type="text"
                    value={mysqlForm.port}
                    onChange={(e) => setMysqlForm((p) => ({ ...p, port: e.target.value }))}
                  />
                </div>
                <div className="field">
                  <label htmlFor="mysql-user">User (e.g. avnadmin or root)</label>
                  <input
                    id="mysql-user"
                    type="text"
                    value={mysqlForm.user}
                    onChange={(e) => setMysqlForm((p) => ({ ...p, user: e.target.value }))}
                  />
                </div>
                <div className="field">
                  <label htmlFor="mysql-pass">Password</label>
                  <input
                    id="mysql-pass"
                    type="password"
                    value={mysqlForm.password}
                    onChange={(e) => setMysqlForm((p) => ({ ...p, password: e.target.value }))}
                    placeholder="Aiven password or local MySQL password"
                  />
                </div>
                <div className="field">
                  <label htmlFor="mysql-db">Database Name</label>
                  <input
                    id="mysql-db"
                    type="text"
                    value={mysqlForm.database}
                    onChange={(e) => setMysqlForm((p) => ({ ...p, database: e.target.value }))}
                    placeholder="defaultdb or umt_packaging"
                  />
                </div>
                <div className="field">
                  <label htmlFor="mysql-ssl">SSL / TLS Mode</label>
                  <select
                    id="mysql-ssl"
                    value={mysqlForm.ssl}
                    onChange={(e) => setMysqlForm((p) => ({ ...p, ssl: e.target.value }))}
                  >
                    <option value="auto">Auto (SSL on for Aiven / Cloud, off for localhost)</option>
                    <option value="true">Always Require SSL (Aiven.io)</option>
                    <option value="false">Disable SSL</option>
                  </select>
                </div>
                <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
                  <button type="submit" className="btn btn--primary btn--sm" disabled={connectingDb}>
                    <Database size={14} aria-hidden="true" />
                    <span>{connectingDb ? 'Connecting...' : 'Save to .env & Connect MySQL'}</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          <form onSubmit={handleSave} className="admin-editor-form">
            <div className="admin-editor-header">
              <div>
                <span className="eyebrow" style={{ marginBottom: '0.2rem' }}>
                  {draft.id ? `Editing Article #${draft.id}` : 'Creating New Article'}
                </span>
                <h2>{draft.title || 'Untitled Packaging Guide'}</h2>
              </div>

              <div className="admin-editor-header__btns">
                {draft.slug && draft.id && (
                  <button
                    type="button"
                    className="btn btn--outline btn--xs"
                    onClick={() => onOpenBlogSlug(draft.slug)}
                  >
                    <Eye size={14} aria-hidden="true" />
                    <span>View Article</span>
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </button>
                )}

                {draft.id &&
                  (confirmDeleteId === draft.id ? (
                    <div style={{ display: 'inline-flex', gap: '0.35rem' }}>
                      <button
                        type="button"
                        className="btn btn--primary btn--xs"
                        onClick={() => handleDelete(draft.id)}
                      >
                        Confirm Delete
                      </button>
                      <button
                        type="button"
                        className="btn btn--outline btn--xs"
                        onClick={() => setConfirmDeleteId(null)}
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="btn btn--outline btn--xs"
                      onClick={() => setConfirmDeleteId(draft.id)}
                    >
                      <Trash2 size={14} aria-hidden="true" />
                      <span>Delete</span>
                    </button>
                  ))}

                <button type="submit" className="btn btn--primary btn--sm" disabled={saving}>
                  <Save size={15} aria-hidden="true" />
                  <span>{saving ? 'Saving to MySQL...' : 'Save & Publish'}</span>
                </button>
              </div>
            </div>

            {/* 1. Core Fields */}
            <div className="admin-card">
              <h3>1. Headline, Slug &amp; Metadata</h3>
              <div className="form-grid form-grid--2">
                <div className="field" style={{ gridColumn: '1 / -1' }}>
                  <label htmlFor="blog-title">Article Title (H1) *</label>
                  <input
                    id="blog-title"
                    type="text"
                    value={draft.title}
                    onChange={(e) => {
                      const val = e.target.value;
                      setDraft((prev) => ({
                        ...prev,
                        title: val,
                        slug: !prev.id && (!prev.slug || prev.slug === toSlug(prev.title))
                          ? toSlug(val)
                          : prev.slug,
                      }));
                    }}
                    placeholder="e.g., Linear Bottle Un-Scrambler: How It Boosts Packaging Line Efficiency"
                    required
                  />
                </div>

                <div className="field">
                  <label htmlFor="blog-slug">URL Slug (/blogs/...)</label>
                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    <input
                      id="blog-slug"
                      type="text"
                      value={draft.slug}
                      onChange={(e) => setDraft((p) => ({ ...p, slug: e.target.value }))}
                      placeholder="auto-generated-from-title"
                    />
                    <button
                      type="button"
                      className="btn btn--outline btn--xs"
                      onClick={() => setDraft((p) => ({ ...p, slug: toSlug(p.title) }))}
                    >
                      Auto
                    </button>
                  </div>
                </div>

                <div className="field">
                  <label htmlFor="blog-category">Category</label>
                  <input
                    id="blog-category"
                    list="blog-category-options"
                    type="text"
                    value={draft.category}
                    onChange={(e) => setDraft((p) => ({ ...p, category: e.target.value }))}
                  />
                  <datalist id="blog-category-options">
                    <option value="Bottle Un-Scramblers" />
                    <option value="Secondary Packaging" />
                    <option value="Soap Billeting" />
                    <option value="Vision & Conveyors" />
                    <option value="Industry Guides" />
                  </datalist>
                </div>

                <div className="field">
                  <label htmlFor="blog-date">Display Date</label>
                  <input
                    id="blog-date"
                    type="text"
                    value={draft.date}
                    onChange={(e) => setDraft((p) => ({ ...p, date: e.target.value }))}
                  />
                </div>

                <div className="field">
                  <label htmlFor="blog-readtime">Read Time</label>
                  <input
                    id="blog-readtime"
                    type="text"
                    value={draft.readTime}
                    onChange={(e) => setDraft((p) => ({ ...p, readTime: e.target.value }))}
                  />
                </div>

                <div className="field">
                  <label htmlFor="blog-author">Author</label>
                  <input
                    id="blog-author"
                    type="text"
                    value={draft.author}
                    onChange={(e) => setDraft((p) => ({ ...p, author: e.target.value }))}
                  />
                </div>

                <div className="field">
                  <label htmlFor="blog-status">Visibility Status</label>
                  <select
                    id="blog-status"
                    value={draft.status}
                    onChange={(e) => setDraft((p) => ({ ...p, status: e.target.value }))}
                  >
                    <option value="published">Published (Visible on Website)</option>
                    <option value="draft">Draft (Hidden, Saved in MySQL)</option>
                  </select>
                </div>

                <div className="field" style={{ gridColumn: '1 / -1' }}>
                  <label htmlFor="blog-machine">Referenced Machine Link</label>
                  <select
                    id="blog-machine"
                    value={draft.relatedMachineId}
                    onChange={(e) => setDraft((p) => ({ ...p, relatedMachineId: e.target.value }))}
                  >
                    <option value="">None</option>
                    {machines.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.code} — {m.name} ({m.speedBadge})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* 2. Image Upload & Picker */}
            <div className="admin-card">
              <h3>2. Cover Image (Upload New File or Pick Existing)</h3>
              <div className="admin-image-row">
                <div className="admin-image-preview">
                  <img
                    src={resolveMediaUrl(draft.image || '/assets/uns-1200.webp')}
                    alt="Blog cover preview"
                  />
                </div>

                <div className="form-grid" style={{ flex: 1 }}>
                  <div className="field">
                    <label htmlFor="blog-image-url">Image Path / URL</label>
                    <input
                      id="blog-image-url"
                      type="text"
                      value={draft.image}
                      onChange={(e) => setDraft((p) => ({ ...p, image: e.target.value }))}
                      placeholder="/uploads/blogs/... or /assets/..."
                    />
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center' }}>
                    <label className="btn btn--dark btn--xs" style={{ cursor: 'pointer' }}>
                      <Upload size={14} aria-hidden="true" />
                      <span>{uploading ? 'Uploading...' : 'Upload New Image'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        style={{ display: 'none' }}
                        disabled={uploading}
                      />
                    </label>

                    <select
                      aria-label="Pick existing asset image"
                      value=""
                      onChange={(e) => {
                        if (e.target.value) setDraft((p) => ({ ...p, image: e.target.value }));
                      }}
                      className="admin-asset-select"
                    >
                      <option value="">Select Existing Photo...</option>
                      {assetsList.map((img) => (
                        <option key={img.url} value={img.url}>
                          {img.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* 3. Excerpt & SEO Description */}
            <div className="admin-card">
              <h3>3. Summary &amp; Google SEO Description</h3>
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="blog-excerpt">Card Excerpt / Lead Summary</label>
                  <textarea
                    id="blog-excerpt"
                    rows={2}
                    value={draft.excerpt}
                    onChange={(e) => setDraft((p) => ({ ...p, excerpt: e.target.value }))}
                  />
                </div>
                <div className="field">
                  <label htmlFor="blog-meta-desc">
                    SEO Meta Description ({(draft.metaDescription || '').length} / 155 chars)
                  </label>
                  <textarea
                    id="blog-meta-desc"
                    rows={2}
                    value={draft.metaDescription}
                    onChange={(e) => setDraft((p) => ({ ...p, metaDescription: e.target.value }))}
                  />
                </div>
              </div>
            </div>

            {/* 4. Key Takeaways */}
            <div className="admin-card">
              <div className="admin-card__head">
                <h3>4. Key Highlights (Card Bullets)</h3>
                <button
                  type="button"
                  className="btn btn--outline btn--xs"
                  onClick={addHighlight}
                >
                  <Plus size={13} aria-hidden="true" />
                  <span>Add Bullet</span>
                </button>
              </div>
              <div className="form-grid">
                {draft.highlights.map((hl, idx) => (
                  <div key={idx} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <input
                      type="text"
                      value={hl}
                      onChange={(e) => updateHighlight(idx, e.target.value)}
                      placeholder={`Key takeaway #${idx + 1}`}
                    />
                    <button
                      type="button"
                      className="btn btn--outline btn--xs"
                      onClick={() => removeHighlight(idx)}
                      aria-label="Remove highlight"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* 5. Full Sections Builder */}
            <div className="admin-card">
              <div className="admin-card__head">
                <h3>5. Article Sections (Headings, Text, Lists &amp; Tables)</h3>
                <button
                  type="button"
                  className="btn btn--primary btn--xs"
                  onClick={addSection}
                >
                  <Plus size={13} aria-hidden="true" />
                  <span>Add Section</span>
                </button>
              </div>

              <div className="admin-sections-stack">
                {draft.sections.map((sec, sIdx) => (
                  <div key={sIdx} className="admin-section-box">
                    <div className="admin-section-box__top">
                      <strong>Section {sIdx + 1}</strong>
                      <div style={{ display: 'flex', gap: '0.35rem' }}>
                        <button
                          type="button"
                          className="btn btn--outline btn--xs"
                          onClick={() => moveSection(sIdx, -1)}
                          disabled={sIdx === 0}
                          title="Move Up"
                        >
                          <MoveUp size={13} />
                        </button>
                        <button
                          type="button"
                          className="btn btn--outline btn--xs"
                          onClick={() => moveSection(sIdx, 1)}
                          disabled={sIdx === draft.sections.length - 1}
                          title="Move Down"
                        >
                          <MoveDown size={13} />
                        </button>
                        <button
                          type="button"
                          className="btn btn--outline btn--xs"
                          onClick={() => removeSection(sIdx)}
                          title="Delete Section"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>

                    <div className="form-grid">
                      <div className="field">
                        <label>Section Heading (H2)</label>
                        <input
                          type="text"
                          value={sec.heading}
                          onChange={(e) => updateSection(sIdx, { heading: e.target.value })}
                        />
                      </div>

                      <div className="field">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <label>Paragraphs</label>
                          <button
                            type="button"
                            className="btn btn--outline btn--xs"
                            onClick={() =>
                              updateSection(sIdx, { paragraphs: [...sec.paragraphs, ''] })
                            }
                          >
                            + Paragraph
                          </button>
                        </div>
                        {sec.paragraphs.map((para, pIdx) => (
                          <div key={pIdx} style={{ display: 'flex', gap: '0.45rem', marginTop: '0.35rem' }}>
                            <textarea
                              rows={3}
                              value={para}
                              onChange={(e) => {
                                const next = [...sec.paragraphs];
                                next[pIdx] = e.target.value;
                                updateSection(sIdx, { paragraphs: next });
                              }}
                            />
                            <button
                              type="button"
                              className="btn btn--outline btn--xs"
                              onClick={() =>
                                updateSection(sIdx, {
                                  paragraphs: sec.paragraphs.filter((_, i) => i !== pIdx),
                                })
                              }
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        ))}
                      </div>

                      <div className="field">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <label>Bullet List (Optional Sub-heading + Items)</label>
                          <button
                            type="button"
                            className="btn btn--outline btn--xs"
                            onClick={() =>
                              updateSection(sIdx, {
                                bullets: [...sec.bullets, { label: '', text: '' }],
                              })
                            }
                          >
                            + Bullet
                          </button>
                        </div>
                        {sec.bullets.length > 0 && (
                          <input
                            type="text"
                            value={sec.subHeading}
                            onChange={(e) => updateSection(sIdx, { subHeading: e.target.value })}
                            placeholder="Optional bullet list sub-heading"
                            style={{ marginTop: '0.35rem' }}
                          />
                        )}
                        {sec.bullets.map((b, bIdx) => (
                          <div key={bIdx} className="admin-bullet-row">
                            <input
                              type="text"
                              value={b.label}
                              placeholder="Bold label (optional)"
                              onChange={(e) => {
                                const next = [...sec.bullets];
                                next[bIdx] = { ...next[bIdx], label: e.target.value };
                                updateSection(sIdx, { bullets: next });
                              }}
                            />
                            <input
                              type="text"
                              value={b.text}
                              placeholder="Bullet point text"
                              onChange={(e) => {
                                const next = [...sec.bullets];
                                next[bIdx] = { ...next[bIdx], text: e.target.value };
                                updateSection(sIdx, { bullets: next });
                              }}
                            />
                            <button
                              type="button"
                              className="btn btn--outline btn--xs"
                              onClick={() =>
                                updateSection(sIdx, {
                                  bullets: sec.bullets.filter((_, i) => i !== bIdx),
                                })
                              }
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        ))}
                      </div>

                      <div className="field">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <label>Comparison Table (Optional)</label>
                          {sec.table ? (
                            <div style={{ display: 'flex', gap: '0.35rem' }}>
                              <button
                                type="button"
                                className="btn btn--outline btn--xs"
                                onClick={() =>
                                  updateSection(sIdx, {
                                    table: {
                                      headers: sec.table.headers,
                                      rows: [...sec.table.rows, sec.table.headers.map(() => '')],
                                    },
                                  })
                                }
                              >
                                + Row
                              </button>
                              <button
                                type="button"
                                className="btn btn--outline btn--xs"
                                onClick={() => updateSection(sIdx, { table: null })}
                              >
                                Remove Table
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              className="btn btn--outline btn--xs"
                              onClick={() =>
                                updateSection(sIdx, {
                                  table: {
                                    headers: ['Requirement / Parameter', 'Recommended Machine'],
                                    rows: [['', '']],
                                  },
                                })
                              }
                            >
                              + Add 2-Col Table
                            </button>
                          )}
                        </div>

                        {sec.table && (
                          <div className="admin-table-editor">
                            <div className="admin-table-row">
                              {sec.table.headers.map((h, hIdx) => (
                                <input
                                  key={hIdx}
                                  type="text"
                                  value={h}
                                  placeholder={`Header ${hIdx + 1}`}
                                  onChange={(e) => {
                                    const headers = [...sec.table.headers];
                                    headers[hIdx] = e.target.value;
                                    updateSection(sIdx, {
                                      table: { ...sec.table, headers },
                                    });
                                  }}
                                />
                              ))}
                            </div>
                            {sec.table.rows.map((row, rIdx) => (
                              <div key={rIdx} className="admin-table-row">
                                {row.map((cell, cIdx) => (
                                  <input
                                    key={cIdx}
                                    type="text"
                                    value={cell}
                                    placeholder={`Col ${cIdx + 1}`}
                                    onChange={(e) => {
                                      const rows = sec.table.rows.map((r, i) =>
                                        i === rIdx
                                          ? r.map((v, j) => (j === cIdx ? e.target.value : v))
                                          : r
                                      );
                                      updateSection(sIdx, {
                                        table: { ...sec.table, rows },
                                      });
                                    }}
                                  />
                                ))}
                                <button
                                  type="button"
                                  className="btn btn--outline btn--xs"
                                  onClick={() =>
                                    updateSection(sIdx, {
                                      table: {
                                        ...sec.table,
                                        rows: sec.table.rows.filter((_, i) => i !== rIdx),
                                      },
                                    })
                                  }
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 6. CTA Box */}
            <div className="admin-card">
              <h3>6. Bottom Call-to-Action Box</h3>
              <div className="form-grid form-grid--2">
                <div className="field" style={{ gridColumn: '1 / -1' }}>
                  <label>CTA Heading</label>
                  <input
                    type="text"
                    value={draft.ctaBox?.heading || ''}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        ctaBox: { ...(p.ctaBox || {}), heading: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="field" style={{ gridColumn: '1 / -1' }}>
                  <label>CTA Description</label>
                  <input
                    type="text"
                    value={draft.ctaBox?.text || ''}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        ctaBox: { ...(p.ctaBox || {}), text: e.target.value },
                      }))
                    }
                  />
                </div>
              </div>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}
