'use client';

import { useEffect, useState } from 'react';
import { ArrowUpRight, Check, ChevronDown, ChevronUp, CodeXml, FolderKanban, Network, PanelsTopLeft, Smartphone } from 'lucide-react';
import { featuredProjects, capabilities } from '@/lib/data';
import { readRows } from '@/lib/portfolio-api';

export default function PortfolioRail() {
  const capabilityIcons = [CodeXml, Smartphone, Network, PanelsTopLeft];
  const [projectRows, setProjectRows] = useState(featuredProjects);
  const [capabilityRows, setCapabilityRows] = useState(capabilities);
  const [showAllProjects, setShowAllProjects] = useState(false);
  useEffect(() => {
    readRows('portfolio_projects', 'select=*&order=sort_order.asc,name.asc')
      .then(rows => setProjectRows(rows.filter(project => project.featured)))
      .catch(() => {});
    readRows('portfolio_capabilities', 'select=*&order=sort_order.asc,number.asc')
      .then(rows => setCapabilityRows(rows))
      .catch(() => {});
  }, []);
  const visibleProjects = showAllProjects ? projectRows : projectRows.slice(0, 6);

  return (
    <section id="featured" className="border-t border-line py-20 md:py-28">
      <div className="mx-auto max-w-content px-6 md:px-10">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="font-mono text-xs tracking-widest text-neon-cyan">SELECTED WORK</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white md:text-4xl">Projects built to solve real problems</h2>
          </div>
          <a href="#archive" className="inline-flex items-center gap-1 font-mono text-xs tracking-wide text-fog transition hover:text-neon-cyan">VIEW ALL PROJECTS <ArrowUpRight size={15} /></a>
        </div>

        <div className="grid auto-rows-fr gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {visibleProjects.map(project => (
            <a key={project.id || project.name} href={project.link || '#archive'} target={project.link ? '_blank' : undefined} rel={project.link ? 'noopener noreferrer' : undefined} className="group flex min-w-0 flex-col overflow-hidden rounded-xl border border-line bg-cyber-card transition duration-200 hover:-translate-y-1 hover:border-neon-cyan/40">
              <div className="relative aspect-[16/9] shrink-0 overflow-hidden bg-[#182234]">
                {(project.image_url || project.image) ? <img src={project.image_url || project.image} alt={`${project.name} project preview`} className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]" /> : <div className="grid h-full place-items-center text-neon-cyan/40"><FolderKanban size={34} aria-hidden="true" /></div>}
              </div>
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-4">
                  <div><p className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-wide text-neon-cyan"><FolderKanban size={12} aria-hidden="true" />{project.category.toUpperCase()}</p><h3 className="mt-1 text-lg font-bold text-white">{project.name}</h3></div>
                  <ArrowUpRight size={17} className="mt-1 shrink-0 text-fog transition group-hover:text-neon-cyan" />
                </div>
                <p className="mt-3 min-h-[5.5rem] line-clamp-4 text-sm leading-6 text-fog">{project.description}</p>
                <ul className="mt-auto flex flex-wrap gap-2 pt-4">{(project.tools || []).slice(0, 4).map(tool => <li key={tool} className="rounded-md bg-white/[.045] px-2.5 py-1 font-mono text-[10px] text-fog">{tool}</li>)}</ul>
              </div>
            </a>
          ))}
        </div>
        {projectRows.length > 6 && <div className="mt-6 flex justify-center"><button type="button" onClick={() => setShowAllProjects(value => !value)} className="inline-flex items-center gap-2 rounded-lg border border-line px-4 py-2.5 font-mono text-xs tracking-wide text-fog transition hover:border-neon-cyan/40 hover:text-neon-cyan">{showAllProjects ? 'SHOW FEWER PROJECTS' : `SHOW ALL ${projectRows.length} PROJECTS`} {showAllProjects ? <ChevronUp size={15} /> : <ChevronDown size={15} />}</button></div>}

        <div id="capabilities" className="mt-20 border-t border-line pt-12">
          <p className="font-mono text-xs tracking-widest text-neon-cyan">WHAT I DO</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white md:text-4xl">Skills & capabilities</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {capabilityRows.map((item, index) => {
              const Icon = capabilityIcons[index % capabilityIcons.length];
              return (
              <article key={item.number} className="rounded-xl border border-line bg-cyber-card p-5">
                <p className="flex items-center justify-between font-mono text-xs font-medium text-neon-cyan"><span>// {item.number}</span><Icon size={17} aria-hidden="true" /></p>
                <h3 className="mt-3 text-base font-semibold text-white">{item.label}</h3>
                <p className="mt-2 text-sm leading-6 text-fog">{item.detail}</p>
                <ul className="mt-4 space-y-2 border-t border-line pt-4">{item.deliverables.slice(0, 3).map(deliverable => <li key={deliverable} className="flex gap-2 text-xs leading-5 text-fog"><Check size={14} className="mt-0.5 shrink-0 text-neon-cyan" />{deliverable}</li>)}</ul>
              </article>
            ); })}
          </div>
        </div>
      </div>
    </section>
  );
}
