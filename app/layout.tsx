import type { Metadata } from 'next';
import './globals.css';
import './hero.css';
import './classroom.css';
import './classroom-override.css';
import './tug.css';
import './tug-phase4.css';
import './question-renderer.css';
import './racing.css';
import './racing-polish.css';
import './tower.css';
import './tower-polish.css';
import './responsive.css';

export const metadata: Metadata = {
  title: 'MathPlay SD — Belajar Matematika Jadi Seru',
  description: 'Media pembelajaran matematika interaktif untuk siswa SD kelas 1–6.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="id"><body>{children}</body></html>;
}
