import './globals.css';
import { Analytics } from '@vercel/analytics/react';
import MusicPlayer from '@/components/MusicPlayer';

export const metadata = {
  title: 'Mick Daniel Morales | Full-Stack Developer & IT Specialist',
  description: 'Portfolio of Mick Daniel Morales, a full-stack developer and IT student at Ateneo de Naga University.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark">
      <body className="bg-cyber-bg text-paper antialiased">
        {children}
        <MusicPlayer />
        <Analytics />
      </body>
    </html>
  );
}
