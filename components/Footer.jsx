'use client';

import { usePortfolioProfile } from '@/components/PortfolioContentProvider';

export default function Footer() {
  const profile = usePortfolioProfile();
  return (
    <footer className="border-t border-line bg-cyber-bg py-8">
      <div className="mx-auto flex max-w-content flex-col gap-5 px-6 sm:flex-row sm:items-center sm:justify-between md:px-10">
        <p className="text-sm text-fog">© 2026 {profile.fullName} · {profile.school}</p>
        <nav aria-label="Footer navigation" className="flex flex-wrap gap-5 text-sm text-fog">
          <a href="#top" className="transition hover:text-neon-cyan">Top</a><a href="#featured" className="transition hover:text-neon-cyan">Work</a><a href="#about" className="transition hover:text-neon-cyan">About</a><a href="#archive" className="transition hover:text-neon-cyan">Projects</a><a href="#contact" className="transition hover:text-neon-cyan">Contact</a>
        </nav>
      </div>
    </footer>
  );
}
