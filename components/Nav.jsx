'use client';

import { ArrowUpRight, Award, BriefcaseBusiness, Cpu, FolderArchive, UserRound } from 'lucide-react';
import { usePortfolioProfile } from '@/components/PortfolioContentProvider';

const links = [
  ['Work', '#featured', BriefcaseBusiness],
  ['About', '#about', UserRound],
  ['Achievements', '#achievements', Award],
  ['Skills', '#capabilities', Cpu],
  ['Projects', '#archive', FolderArchive],
];

export default function Nav() {
  const profile = usePortfolioProfile();
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line/80 bg-cyber-bg/90 backdrop-blur-xl">
      <nav aria-label="Main navigation" className="mx-auto flex h-[72px] max-w-content items-center justify-between gap-4 px-5 sm:px-6 md:px-10">
        <a href="#top" className="flex min-w-0 items-center gap-3">
          <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-line"><img src={profile.heroImage || '/images/Formal.jpg'} alt="" className="absolute inset-0 h-full w-full object-cover object-top" /></span>
          <span className="flex min-w-0 flex-col gap-1 leading-none">
            <span className="truncate text-sm font-semibold tracking-wide text-white sm:text-base">{profile.fullName}</span>
            <span className="font-mono text-[9px] tracking-wider text-fog sm:text-[10px]">{profile.title.toUpperCase()} · IT STUDENT</span>
          </span>
        </a>
        <div className="hidden items-center gap-7 md:flex">
          {links.map(([label, href, Icon]) => <a key={label} href={href} className="inline-flex items-center gap-1.5 font-mono text-xs tracking-wide text-fog transition hover:text-white"><Icon size={14} aria-hidden="true" />{label.toUpperCase()}</a>)}
        </div>
        <a href="#contact" className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3.5 py-2 font-mono text-xs font-medium tracking-wide text-white transition hover:border-neon-cyan/50 hover:text-neon-cyan sm:px-4">CONTACT <ArrowUpRight size={15} aria-hidden="true" /></a>
      </nav>
    </header>
  );
}
