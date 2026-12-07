import Contact from '@/components/Contact';
import Education from '@/components/Education';
import Experience from '@/components/Experience';
import Hero from '@/components/Hero';
import NavMorph from '@/components/NavMorph';
import ProjectShowcase from '@/components/ProjectShowcase';
import Signature from '@/components/Signature';
import Toolkit from '@/components/Toolkit';

export default function Home() {
  return (
    <main>
      <Hero />
      <ProjectShowcase />
      <Experience />
      <Toolkit />
      <Education />
      <Signature />
      <Contact />
      <NavMorph />
    </main>
  );
}