'use client';

import { ArrowDown, ArrowUpRight, Box, CodeXml, PanelsTopLeft, Smartphone, UserRound } from 'lucide-react';
import { useState } from 'react';
import dynamic from 'next/dynamic';
import { usePortfolioProfile } from '@/components/PortfolioContentProvider';

const NeonCyberScene = dynamic(() => import('@/components/three/NeonCyberScene'), { ssr: false });

export default function Hero() {
  const [show3d, setShow3d] = useState(false);
  const profile = usePortfolioProfile();

  return (
    <section id="top" className="relative mx-auto max-w-content px-6 pb-20 pt-32 md:px-10 md:pb-28 md:pt-40">
      <div className="grid items-center gap-12 lg:grid-cols-[1.15fr_.85fr] lg:gap-20">
        <div className="relative z-10">
          <p className="mb-6 inline-flex items-center gap-2 font-mono text-xs tracking-widest text-neon-cyan">
            <span className="h-2 w-2 rounded-full bg-neon-cyan" /> Available for opportunities
          </p>
          <h1 className="max-w-3xl text-5xl font-extrabold leading-[0.98] tracking-[-.06em] text-white sm:text-6xl md:text-7xl">
            Hi, I&apos;m Mick.<br /><span className="text-neon-cyan">I build useful</span><br />digital products.
          </h1>
          <p className="mt-7 max-w-xl text-base leading-8 text-fog md:text-lg">
            A full-stack developer and IT student at {profile.school}, focused on thoughtful web and mobile experiences.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <a href="#featured" className="inline-flex items-center gap-2 rounded-lg bg-neon-cyan px-5 py-3 font-mono text-xs font-bold tracking-wider text-ink transition hover:bg-white">View my work <ArrowUpRight size={16} aria-hidden="true" /></a>
            <a href="#contact" className="inline-flex items-center gap-2 rounded-lg border border-line bg-cyber-card px-5 py-3 font-mono text-xs font-semibold tracking-wider text-paper transition hover:border-neon-cyan/50 hover:text-neon-cyan">Get in touch</a>
          </div>
          <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 border-t border-line pt-5 font-mono text-[11px] tracking-wide text-fog">
            <span className="inline-flex items-center gap-2"><CodeXml size={14} className="text-neon-cyan" />Full-stack development</span>
            <span className="inline-flex items-center gap-2"><Smartphone size={14} className="text-neon-cyan" />Mobile apps</span>
            <span className="inline-flex items-center gap-2"><PanelsTopLeft size={14} className="text-neon-cyan" />UI/UX design</span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[440px]">
          <div className="relative flex h-[480px] flex-col overflow-hidden rounded-2xl border border-line bg-cyber-card shadow-2xl sm:h-[520px]">
            <div className="relative min-h-0 flex-1 overflow-hidden bg-[#0d1726]">
              {show3d ? <div className="absolute inset-0"><NeonCyberScene /></div> : <img src={profile.heroImage || '/images/Formal.jpg'} alt={profile.fullName} className="absolute inset-0 h-full w-full object-cover object-top" />}
            </div>
            <div className="flex shrink-0 items-center gap-4 border-t border-line bg-cyber-card px-4 py-4 sm:px-5">
              <div className="min-w-0 flex-1">
                <p className="truncate text-base font-semibold text-white sm:text-lg">{profile.fullName}</p>
                <p className="mt-1 truncate text-xs text-fog sm:text-sm">{profile.title} · {profile.location}</p>
              </div>
              <button type="button" onClick={() => setShow3d(value => !value)} aria-label={show3d ? 'Switch to portrait photo' : 'Switch to interactive 3D view'} className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-line px-3 py-2 text-xs font-medium text-paper transition hover:border-neon-cyan/50 hover:text-neon-cyan">
                {show3d ? <UserRound size={15} aria-hidden="true" /> : <Box size={15} aria-hidden="true" />}
                <span className="hidden sm:inline">{show3d ? 'Portrait' : '3D view'}</span>
              </button>
            </div>
          </div>
          <a href="#about" aria-label="Scroll to about" className="absolute -bottom-5 left-1/2 grid h-10 w-10 -translate-x-1/2 place-items-center rounded-full border border-line bg-cyber-bg text-fog transition hover:border-neon-cyan hover:text-neon-cyan"><ArrowDown size={16} /></a>
        </div>
      </div>
    </section>
  );
}
