import dynamic from 'next/dynamic';
import Nav from '@/components/Nav';
import Hero from '@/components/Hero';
import PortfolioRail from '@/components/PortfolioRail';
import About from '@/components/About';
import Achievements from '@/components/Achievements';
import Projects from '@/components/Projects';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';
import { PortfolioContentProvider } from '@/components/PortfolioContentProvider';

const BackgroundParticles3D = dynamic(
  () => import('@/components/three/BackgroundParticles3D'),
  { ssr: false }
);

export default function Home() {
  return (
    <main className="relative min-h-screen bg-cyber-bg text-paper cyber-grid selection:bg-neon-cyan selection:text-ink">
      {/* Ambient 3D Three.js particle starfield */}
      <BackgroundParticles3D />

      <PortfolioContentProvider>
        <Nav />
        <Hero />
        <PortfolioRail />
        <About />
        <Achievements />
        <Projects />
        <Contact />
        <Footer />
      </PortfolioContentProvider>
    </main>
  );
}
