'use client';

import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Award, BriefcaseBusiness, CalendarDays, Check, CircleAlert, ExternalLink, Eye, EyeOff, FileText, GraduationCap, ImagePlus, LayoutDashboard, Link2, LockKeyhole, LogIn, LogOut, Mail, MapPin, Pencil, Save, Tag, Trash2, TrendingUp, UserRound, Wrench } from 'lucide-react';
import { adminRequest, signIn, uploadPortfolioFile } from '@/lib/portfolio-api';
import { profile as defaultProfile } from '@/lib/data';

const emptyAchievement = { title: '', issuer: '', description: '', achieved_on: '', image_url: '', credential_url: '' };
const emptyProject = { name: '', path: '~/projects/new-project', category: 'Project Development', description: '', impact: '', image_url: '', tools: '', link: '', featured: false };
const emptyCapability = { number: '', label: '', detail: '', deliverables: '' };
const baseProfile = { ...defaultProfile, heroImage: '/images/Formal.jpg', aboutImage: '/images/Fashion.jpg' };
const inputClass = 'mt-1 w-full rounded-lg border border-line bg-cyber-bg px-3.5 py-2.5 text-sm text-white placeholder-fog/50 outline-none transition focus:border-neon-cyan';

function FieldIcon({ label }) {
  const Icon = /email|url/i.test(label) ? Link2
    : /date/i.test(label) ? CalendarDays
      : /location/i.test(label) ? MapPin
        : /school/i.test(label) ? GraduationCap
          : /tool/i.test(label) ? Wrench
            : /impact/i.test(label) ? TrendingUp
              : /category/i.test(label) ? Tag
                : /name|title/i.test(label) ? UserRound
                  : FileText;
  return <Icon size={13} className="text-neon-cyan/80" aria-hidden="true" />;
}

export default function AdminPage() {
  const [token, setToken] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [tab, setTab] = useState('projects');
  const [projects, setProjects] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [capabilities, setCapabilities] = useState([]);
  const [profileDraft, setProfileDraft] = useState(baseProfile);
  const [projectDraft, setProjectDraft] = useState(emptyProject);
  const [achievementDraft, setAchievementDraft] = useState(emptyAchievement);
  const [capabilityDraft, setCapabilityDraft] = useState(emptyCapability);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const loadRows = useCallback(async activeToken => {
    const [projectRows, achievementRows, profileRows, capabilityRows] = await Promise.all([
      adminRequest(activeToken, 'portfolio_projects', { query: 'select=*&order=sort_order.asc,name.asc' }),
      adminRequest(activeToken, 'achievements', { query: 'select=*&order=achieved_on.desc.nullslast,created_at.desc' }),
      adminRequest(activeToken, 'portfolio_profile', { query: 'select=content&id=eq.1' }),
      adminRequest(activeToken, 'portfolio_capabilities', { query: 'select=*&order=sort_order.asc,number.asc' }),
    ]);
    setProjects(projectRows);
    setAchievements(achievementRows);
    setCapabilities(capabilityRows);
    if (profileRows[0]?.content) setProfileDraft(current => ({ ...current, ...profileRows[0].content }));
  }, []);

  useEffect(() => {
    const storedToken = window.sessionStorage.getItem('portfolio_admin_token');
    if (!storedToken) return;
    setToken(storedToken);
    loadRows(storedToken).catch(() => {
      window.sessionStorage.removeItem('portfolio_admin_token');
      setToken('');
    });
  }, [loadRows]);

  const handleLogin = async event => {
    event.preventDefault();
    setBusy(true); setError('');
    try {
      const session = await signIn(email, password);
      await loadRows(session.access_token);
      window.sessionStorage.setItem('portfolio_admin_token', session.access_token);
      setToken(session.access_token);
      setPassword('');
      setNotice('Signed in. Your portfolio content is ready to edit.');
    } catch (cause) {
      setError(cause.message || 'Could not sign in.');
    } finally { setBusy(false); }
  };

  const logout = () => {
    window.sessionStorage.removeItem('portfolio_admin_token');
    setToken(''); setProjects([]); setAchievements([]); setNotice('');
  };

  const uploadImage = async (event, kind) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setBusy(true); setError(''); setNotice('Uploading file…');
    try {
      const url = await uploadPortfolioFile(token, file);
      if (kind === 'project') setProjectDraft(current => ({ ...current, image_url: url }));
      else if (kind === 'achievement') setAchievementDraft(current => ({ ...current, image_url: url }));
      else if (kind === 'achievementPdf') setAchievementDraft(current => ({ ...current, credential_url: url }));
      else setProfileDraft(current => ({ ...current, [kind === 'profileHero' ? 'heroImage' : 'aboutImage']: url }));
      setNotice('Upload complete. Save the form to attach it to this item.');
    } catch (cause) { setError(cause.message || 'Upload failed.'); setNotice(''); }
    finally { setBusy(false); event.target.value = ''; }
  };

  const saveAchievement = async event => {
    event.preventDefault(); setBusy(true); setError(''); setNotice('');
    const body = { ...achievementDraft, achieved_on: achievementDraft.achieved_on || null };
    try {
      await adminRequest(token, 'achievements', {
        method: editing?.kind === 'achievement' ? 'PATCH' : 'POST',
        query: editing?.kind === 'achievement' ? `id=eq.${editing.id}` : 'select=*',
        body,
      });
      await loadRows(token); setAchievementDraft(emptyAchievement); setEditing(null); setNotice('Achievement saved.');
    } catch (cause) { setError(cause.message || 'Could not save achievement.'); }
    finally { setBusy(false); }
  };

  const saveProject = async event => {
    event.preventDefault(); setBusy(true); setError(''); setNotice('');
    const body = { ...projectDraft, tools: projectDraft.tools.split(',').map(tool => tool.trim()).filter(Boolean), sort_order: projectDraft.sort_order || 100 };
    try {
      await adminRequest(token, 'portfolio_projects', {
        method: editing?.kind === 'project' ? 'PATCH' : 'POST',
        query: editing?.kind === 'project' ? `id=eq.${editing.id}` : 'select=*',
        body,
      });
      await loadRows(token); setProjectDraft(emptyProject); setEditing(null); setNotice('Project saved.');
    } catch (cause) { setError(cause.message || 'Could not save project.'); }
    finally { setBusy(false); }
  };

  const saveProfile = async event => {
    event.preventDefault(); setBusy(true); setError(''); setNotice('');
    try {
      await adminRequest(token, 'portfolio_profile', { method: 'PATCH', query: 'id=eq.1', body: { content: profileDraft, updated_at: new Date().toISOString() } });
      setNotice('Profile saved. Refresh the public portfolio to see the updates.');
    } catch (cause) { setError(cause.message || 'Could not save profile.'); }
    finally { setBusy(false); }
  };

  const saveCapability = async event => {
    event.preventDefault(); setBusy(true); setError(''); setNotice('');
    const body = { ...capabilityDraft, deliverables: capabilityDraft.deliverables.split(',').map(item => item.trim()).filter(Boolean), sort_order: capabilityDraft.sort_order || 100 };
    try {
      await adminRequest(token, 'portfolio_capabilities', {
        method: editing?.kind === 'capability' ? 'PATCH' : 'POST',
        query: editing?.kind === 'capability' ? `id=eq.${editing.id}` : 'select=*',
        body,
      });
      await loadRows(token); setCapabilityDraft(emptyCapability); setEditing(null); setNotice('Skill saved.');
    } catch (cause) { setError(cause.message || 'Could not save skill.'); }
    finally { setBusy(false); }
  };

  const editProject = item => {
    setTab('projects'); setEditing({ kind: 'project', id: item.id });
    setProjectDraft({ ...item, tools: (item.tools || []).join(', ') });
    setNotice(''); setError(''); window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const editAchievement = item => {
    setTab('achievements'); setEditing({ kind: 'achievement', id: item.id });
    setAchievementDraft({ ...item, achieved_on: item.achieved_on || '' });
    setNotice(''); setError(''); window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const editCapability = item => {
    setTab('capabilities'); setEditing({ kind: 'capability', id: item.id });
    setCapabilityDraft({ ...item, deliverables: (item.deliverables || []).join(', ') });
    setNotice(''); setError(''); window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const removeRow = async (kind, id) => {
    if (!window.confirm('Delete this item from your portfolio?')) return;
    setBusy(true); setError(''); setNotice('');
    try {
      const table = kind === 'project' ? 'portfolio_projects' : kind === 'achievement' ? 'achievements' : 'portfolio_capabilities';
      await adminRequest(token, table, { method: 'DELETE', query: `id=eq.${id}` });
      await loadRows(token); setNotice('Item deleted.');
    } catch (cause) { setError(cause.message || 'Could not delete item.'); }
    finally { setBusy(false); }
  };

  if (!token) return (
    <main className="flex min-h-screen items-center justify-center bg-cyber-bg px-5 py-12 text-paper">
      <form onSubmit={handleLogin} className="w-full max-w-md rounded-2xl border border-line bg-cyber-card p-7 sm:p-9">
        <a href="/" className="inline-flex items-center gap-2 font-mono text-xs text-neon-cyan"><ArrowLeft size={14} /> BACK TO PORTFOLIO</a>
        <p className="mt-8 inline-flex items-center gap-2 font-mono text-xs tracking-widest text-neon-cyan"><LayoutDashboard size={15} /> PORTFOLIO ADMIN</p>
        <h1 className="mt-2 text-3xl font-bold text-white">Sign in</h1>
        <p className="mt-3 text-sm leading-6 text-fog">Use the admin account you created in Supabase Authentication.</p>
        <label className="mt-6 block text-sm text-fog">Email
          <span className="relative block"><Mail size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-fog/70" aria-hidden="true" /><input className={`${inputClass} pl-10`} type="email" autoComplete="username" placeholder="you@example.com" value={email} onChange={event => setEmail(event.target.value)} required /></span>
        </label>
        <label className="mt-4 block text-sm text-fog">Password
          <span className="relative block"><LockKeyhole size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-fog/70" aria-hidden="true" /><input className={`${inputClass} pl-10 pr-12`} type={showPassword ? 'text' : 'password'} autoComplete="current-password" placeholder="Enter your password" value={password} onChange={event => setPassword(event.target.value)} required /><button type="button" onClick={() => setShowPassword(value => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-2 text-fog transition hover:bg-white/5 hover:text-white">{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></span>
        </label>
        {error && <p className="mt-4 text-sm text-red-300">{error}</p>}
        <button disabled={busy} className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-neon-cyan px-4 py-3 text-sm font-semibold text-ink disabled:opacity-60"><LogIn size={17} />{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </main>
  );

  const field = (label, value, onChange, options = {}) => (
    <label className={`${options.wide ? 'sm:col-span-2' : ''} block text-xs font-medium text-fog`}>
      <span className="inline-flex items-center gap-1.5"><FieldIcon label={label} />{label}</span>
      {options.textarea ? <textarea className={`${inputClass} min-h-24 resize-y`} value={value ?? ''} onChange={event => onChange(event.target.value)} required={options.required} />
        : <input className={inputClass} value={value ?? ''} onChange={event => onChange(event.target.value)} type={options.type || 'text'} required={options.required} />}
    </label>
  );
  const imageField = (draft, setter, kind) => (
    <div className="sm:col-span-2">
      <label className="block text-xs font-medium text-fog">Image / preview URL
        <input className={inputClass} value={draft.image_url || ''} onChange={event => setter(current => ({ ...current, image_url: event.target.value }))} placeholder="Paste a public URL or upload an image" />
      </label>
      <label className="mt-2 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-line px-3 py-2 text-xs text-paper transition hover:border-neon-cyan/50">
        <ImagePlus size={15} /> Upload image
        <input className="sr-only" type="file" accept="image/*" onChange={event => uploadImage(event, kind)} />
      </label>
      {draft.image_url && <a className="ml-3 inline-flex items-center gap-1 text-xs text-neon-cyan" href={draft.image_url} target="_blank" rel="noreferrer">Preview <ExternalLink size={12} /></a>}
    </div>
  );
  const shownItems = tab === 'projects' ? projects : tab === 'achievements' ? achievements : capabilities;

  return (
    <main className="min-h-screen bg-cyber-bg px-5 py-8 text-paper sm:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
          <div><a href="/" className="font-mono text-xs text-neon-cyan">← VIEW PORTFOLIO</a><h1 className="mt-2 text-3xl font-bold text-white">Portfolio editor</h1><p className="mt-1 text-sm text-fog">Manage the projects and achievements shown on your site.</p></div>
          <button onClick={logout} className="inline-flex items-center gap-2 rounded-lg border border-line px-4 py-2 text-sm text-fog hover:text-white"><LogOut size={15} /> Sign out</button>
        </header>

        <div className="mt-6 flex gap-2 border-b border-line">
          <button onClick={() => { setTab('projects'); setEditing(null); setProjectDraft(emptyProject); }} className={`inline-flex items-center gap-2 px-4 py-3 text-sm ${tab === 'projects' ? 'border-b-2 border-neon-cyan text-white' : 'text-fog'}`}><BriefcaseBusiness size={15} /> Projects ({projects.length})</button>
          <button onClick={() => { setTab('achievements'); setEditing(null); setAchievementDraft(emptyAchievement); }} className={`inline-flex items-center gap-2 px-4 py-3 text-sm ${tab === 'achievements' ? 'border-b-2 border-neon-cyan text-white' : 'text-fog'}`}><Award size={15} /> Achievements ({achievements.length})</button>
          <button onClick={() => { setTab('capabilities'); setEditing(null); setCapabilityDraft(emptyCapability); }} className={`inline-flex items-center gap-2 px-4 py-3 text-sm ${tab === 'capabilities' ? 'border-b-2 border-neon-cyan text-white' : 'text-fog'}`}><Wrench size={15} /> Skills ({capabilities.length})</button>
          <button onClick={() => { setTab('profile'); setEditing(null); }} className={`inline-flex items-center gap-2 px-4 py-3 text-sm ${tab === 'profile' ? 'border-b-2 border-neon-cyan text-white' : 'text-fog'}`}><UserRound size={15} /> Profile & photos</button>
        </div>

        {(notice || error) && <div className={`mt-5 flex items-start gap-2 rounded-lg border px-4 py-3 text-sm ${error ? 'border-red-400/30 bg-red-400/5 text-red-200' : 'border-neon-cyan/25 bg-neon-cyan/5 text-neon-cyan'}`}>{error ? <CircleAlert size={16} /> : <Check size={16} />}{error || notice}</div>}

        <div className={`mt-6 grid items-start gap-8 ${tab === 'profile' ? 'lg:grid-cols-1' : 'lg:grid-cols-[minmax(0,1fr)_minmax(320px,.85fr)]'}`}>
          <section className="rounded-xl border border-line bg-cyber-card p-5 sm:p-6">
            <div className="mb-5 flex items-center justify-between"><h2 className="text-lg font-semibold text-white">{tab === 'profile' ? 'Edit profile and photos' : `${editing ? 'Edit' : 'Add'} ${tab === 'projects' ? 'project' : tab === 'achievements' ? 'achievement' : 'skill'}`}</h2>{editing && <button onClick={() => { setEditing(null); setProjectDraft(emptyProject); setAchievementDraft(emptyAchievement); setCapabilityDraft(emptyCapability); }} className="text-xs text-fog hover:text-white">Cancel edit</button>}</div>
            {tab === 'projects' ? <form className="grid gap-4 sm:grid-cols-2" onSubmit={saveProject}>
              {field('Project name', projectDraft.name, value => setProjectDraft({ ...projectDraft, name: value }), { required: true })}
              {field('Category', projectDraft.category, value => setProjectDraft({ ...projectDraft, category: value }))}
              {field('Description', projectDraft.description, value => setProjectDraft({ ...projectDraft, description: value }), { textarea: true, wide: true, required: true })}
              {field('Impact / outcome', projectDraft.impact, value => setProjectDraft({ ...projectDraft, impact: value }), { wide: true })}
              {field('Project URL', projectDraft.link, value => setProjectDraft({ ...projectDraft, link: value }), { type: 'url' })}
              {field('Archive path', projectDraft.path, value => setProjectDraft({ ...projectDraft, path: value }))}
              {field('Tools (comma separated)', projectDraft.tools, value => setProjectDraft({ ...projectDraft, tools: value }), { wide: true })}
              {imageField(projectDraft, setProjectDraft, 'project')}
              <label className="flex items-center gap-2 text-sm text-fog"><input type="checkbox" checked={projectDraft.featured} onChange={event => setProjectDraft({ ...projectDraft, featured: event.target.checked })} /> Show in Selected Work</label>
              <button disabled={busy} className="inline-flex items-center justify-center gap-2 rounded-lg bg-neon-cyan px-4 py-3 text-sm font-semibold text-ink disabled:opacity-60"><Save size={15} /> Save project</button>
            </form> : tab === 'achievements' ? <form className="grid gap-4 sm:grid-cols-2" onSubmit={saveAchievement}>
              {field('Achievement title', achievementDraft.title, value => setAchievementDraft({ ...achievementDraft, title: value }), { required: true, wide: true })}
              {field('Issuer', achievementDraft.issuer, value => setAchievementDraft({ ...achievementDraft, issuer: value }))}
              {field('Date received', achievementDraft.achieved_on, value => setAchievementDraft({ ...achievementDraft, achieved_on: value }), { type: 'date' })}
              {field('Description', achievementDraft.description, value => setAchievementDraft({ ...achievementDraft, description: value }), { textarea: true, wide: true })}
              {imageField(achievementDraft, setAchievementDraft, 'achievement')}
              {field('Credential / PDF URL', achievementDraft.credential_url, value => setAchievementDraft({ ...achievementDraft, credential_url: value }), { type: 'url', wide: true })}
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-line px-3 py-2 text-xs text-paper transition hover:border-neon-cyan/50"><ImagePlus size={15} /> Upload credential PDF<input className="sr-only" type="file" accept="application/pdf" onChange={event => uploadImage(event, 'achievementPdf')} /></label>
              <button disabled={busy} className="inline-flex items-center justify-center gap-2 rounded-lg bg-neon-cyan px-4 py-3 text-sm font-semibold text-ink disabled:opacity-60"><Save size={15} /> Save achievement</button>
            </form> : tab === 'profile' ? <form className="grid gap-4 sm:grid-cols-2" onSubmit={saveProfile}>
              {field('Full name', profileDraft.fullName, value => setProfileDraft({ ...profileDraft, fullName: value }), { required: true })}
              {field('Portfolio name', profileDraft.name, value => setProfileDraft({ ...profileDraft, name: value }))}
              {field('Role / title', profileDraft.title, value => setProfileDraft({ ...profileDraft, title: value }), { required: true })}
              {field('Location', profileDraft.location, value => setProfileDraft({ ...profileDraft, location: value }))}
              {field('School', profileDraft.school, value => setProfileDraft({ ...profileDraft, school: value }))}
              {field('Bio', profileDraft.bio, value => setProfileDraft({ ...profileDraft, bio: value }), { textarea: true, wide: true })}
              {field('GitHub URL', profileDraft.github, value => setProfileDraft({ ...profileDraft, github: value }), { type: 'url' })}
              {field('LinkedIn URL', profileDraft.linkedin, value => setProfileDraft({ ...profileDraft, linkedin: value }), { type: 'url' })}
              {field('Instagram URL', profileDraft.instagram, value => setProfileDraft({ ...profileDraft, instagram: value }), { type: 'url' })}
              {field('Facebook URL', profileDraft.facebook, value => setProfileDraft({ ...profileDraft, facebook: value }), { type: 'url' })}
              <div className="sm:col-span-1"><p className="mb-2 text-xs font-medium text-fog">Hero / navbar photo</p><label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-line px-3 py-2 text-xs text-paper hover:border-neon-cyan/50"><ImagePlus size={15} /> Upload photo<input className="sr-only" type="file" accept="image/*" onChange={event => uploadImage(event, 'profileHero')} /></label>{profileDraft.heroImage && <a className="ml-3 text-xs text-neon-cyan" href={profileDraft.heroImage} target="_blank" rel="noreferrer">View current</a>}</div>
              <div className="sm:col-span-1"><p className="mb-2 text-xs font-medium text-fog">About photo</p><label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-line px-3 py-2 text-xs text-paper hover:border-neon-cyan/50"><ImagePlus size={15} /> Upload photo<input className="sr-only" type="file" accept="image/*" onChange={event => uploadImage(event, 'profileAbout')} /></label>{profileDraft.aboutImage && <a className="ml-3 text-xs text-neon-cyan" href={profileDraft.aboutImage} target="_blank" rel="noreferrer">View current</a>}</div>
              <button disabled={busy} className="inline-flex items-center justify-center gap-2 rounded-lg bg-neon-cyan px-4 py-3 text-sm font-semibold text-ink disabled:opacity-60"><Save size={15} /> Save profile</button>
            </form> : <form className="grid gap-4 sm:grid-cols-2" onSubmit={saveCapability}>
              {field('Skill number', capabilityDraft.number, value => setCapabilityDraft({ ...capabilityDraft, number: value }), { required: true })}
              {field('Skill name', capabilityDraft.label, value => setCapabilityDraft({ ...capabilityDraft, label: value }), { required: true })}
              {field('Description', capabilityDraft.detail, value => setCapabilityDraft({ ...capabilityDraft, detail: value }), { textarea: true, wide: true })}
              {field('Deliverables (comma separated)', capabilityDraft.deliverables, value => setCapabilityDraft({ ...capabilityDraft, deliverables: value }), { textarea: true, wide: true })}
              <button disabled={busy} className="inline-flex items-center justify-center gap-2 rounded-lg bg-neon-cyan px-4 py-3 text-sm font-semibold text-ink disabled:opacity-60"><Save size={15} /> Save skill</button>
            </form>}
          </section>

          {tab !== 'profile' && <section>
            <h2 className="mb-3 text-sm font-semibold text-white">Your {tab}</h2>
            <div className="space-y-3 lg:max-h-[calc(100vh-15rem)] lg:overflow-y-auto lg:pr-2">
              {shownItems.map(item => <article key={item.id} className="rounded-xl border border-line bg-cyber-card p-4">
                  <div className="flex items-start justify-between gap-3"><div className="min-w-0"><h3 className="truncate text-sm font-semibold text-white">{item.name || item.title || item.label}</h3><p className="mt-1 line-clamp-2 text-xs leading-5 text-fog">{item.description || item.detail || item.category || item.issuer}</p></div><div className="flex shrink-0 gap-1"><button onClick={() => tab === 'projects' ? editProject(item) : tab === 'achievements' ? editAchievement(item) : editCapability(item)} className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-2 text-xs text-neon-cyan hover:bg-white/5"><Pencil size={13} /> Edit</button><button onClick={() => removeRow(tab === 'projects' ? 'project' : tab === 'achievements' ? 'achievement' : 'capability', item.id)} aria-label={`Delete ${item.name || item.title || item.label}`} className="rounded-md p-2 text-fog hover:bg-red-400/10 hover:text-red-300"><Trash2 size={14} /></button></div></div>
                {item.image_url && <img src={item.image_url} alt="" className="mt-3 max-h-32 rounded-md object-contain" />}
              </article>)}
              {shownItems.length === 0 && <p className="rounded-xl border border-dashed border-line p-5 text-sm text-fog">No {tab} yet. Add your first one with the form.</p>}
            </div>
          </section>}
        </div>
        <a href="#top" className="mt-8 inline-flex items-center gap-2 text-xs text-fog"><ArrowLeft size={13} /> Back to top</a>
      </div>
    </main>
  );
}
