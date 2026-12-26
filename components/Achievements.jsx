'use client';

import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUpRight, Award, Mail, MailOpen } from 'lucide-react';
import { readRows } from '@/lib/portfolio-api';

function formatDate(value) {
  if (!value) return null;
  return new Intl.DateTimeFormat('en', { year: 'numeric', month: 'long' }).format(new Date(`${value}T00:00:00`));
}

export default function Achievements() {
  const [achievements, setAchievements] = useState([]);
  const [status, setStatus] = useState('loading');
  const [opened, setOpened] = useState({});

  useEffect(() => {
    const controller = new AbortController();
    readRows('achievements', 'select=id,title,issuer,description,achieved_on,image_url,credential_url&order=achieved_on.desc.nullslast,created_at.desc')
      .then(rows => {
        if (controller.signal.aborted) return;
        setAchievements(rows);
        setStatus('ready');
      })
      .catch(error => {
        if (error.name !== 'AbortError') setStatus('error');
      });

    return () => controller.abort();
  }, []);

  return (
    <section id="achievements" className="border-t border-line py-20 md:py-28">
      <div className="mx-auto max-w-content px-6 md:px-10">
        <p className="flex items-center gap-2 font-mono text-xs tracking-widest text-neon-cyan">
          <Award size={15} aria-hidden="true" /> ACHIEVEMENTS
        </p>
        <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-white md:text-4xl">Recognition & certifications</h2>
        {achievements.length ? <div className="mt-8 grid gap-4 md:grid-cols-2">
          {achievements.map((achievement, index) => {
            const date = formatDate(achievement.achieved_on);
            const isOpen = Boolean(opened[achievement.id]);
            const panelId = `achievement-${achievement.id}`;

            return <article key={achievement.id} className={`overflow-hidden rounded-xl border bg-cyber-card transition-colors ${isOpen ? 'border-neon-cyan/40' : 'border-line hover:border-neon-cyan/30'}`}>
              <button type="button" aria-expanded={isOpen} aria-controls={panelId} onClick={() => setOpened(current => ({ ...current, [achievement.id]: !current[achievement.id] }))} className="flex w-full items-center gap-4 p-5 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-neon-cyan focus-visible:outline-offset-[-3px]">
                <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition-colors ${isOpen ? 'bg-neon-cyan/15 text-neon-cyan' : 'bg-white/5 text-fog'}`}>{isOpen ? <MailOpen size={22} aria-hidden="true" /> : <Mail size={22} aria-hidden="true" />}</span>
                <span className="min-w-0 flex-1"><span className="block font-mono text-[10px] tracking-widest text-neon-cyan">ACHIEVEMENT {String(index + 1).padStart(2, '0')}</span><span className="mt-1 block text-sm font-semibold text-white">{isOpen ? 'Certificate opened' : 'Click to open your achievement'}</span></span>
                <ArrowDown size={17} className={`shrink-0 text-fog transition-transform duration-300 ${isOpen ? 'rotate-180 text-neon-cyan' : ''}`} aria-hidden="true" />
              </button>
              <div id={panelId} aria-hidden={!isOpen} inert={!isOpen} className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out ${isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                <div className="min-h-0 overflow-hidden">
                  {achievement.image_url && (
                    <a href={achievement.credential_url || achievement.image_url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${achievement.title} certificate`} className="block border-y border-line bg-[#182234]">
                      <img src={achievement.image_url} alt={`${achievement.title} certificate`} className="max-h-72 w-full object-contain" />
                    </a>
                  )}
                  <div className="flex gap-4 p-5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-neon-cyan/10 text-neon-cyan"><Award size={19} aria-hidden="true" /></div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-start justify-between gap-2"><h3 className="font-semibold text-white">{achievement.title}</h3>{date && <span className="font-mono text-[10px] text-fog">{date}</span>}</div>
                      {achievement.issuer && <p className="mt-1 text-sm text-neon-cyan">{achievement.issuer}</p>}
                      {achievement.description && <p className="mt-3 text-sm leading-6 text-fog">{achievement.description}</p>}
                      {achievement.credential_url && <a href={achievement.credential_url} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 font-mono text-xs text-neon-cyan hover:text-white">VIEW CERTIFICATE PDF <ArrowUpRight size={15} aria-hidden="true" /></a>}
                    </div>
                  </div>
                </div>
              </div>
            </article>;
          })}
        </div> : <p className="mt-5 rounded-xl border border-line bg-cyber-card p-5 text-sm text-fog">{status === 'loading' ? 'Loading achievements…' : status === 'error' ? 'Achievements could not be loaded. Please refresh in a moment.' : 'Achievements you add in Supabase will appear here.'}</p>}
      </div>
    </section>
  );
}
