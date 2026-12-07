'use client';

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

type ProjectImage = { src: string; alt: string };
type Project = { name: string; images: ProjectImage[] };

const preview = (slug: string, count: number): ProjectImage[] =>
  Array.from({ length: count }, (_, i) => ({
    src: `/project-images/${slug}-${i + 1}.svg`,
    alt: `${slug} preview ${i + 1}`,
  }));

const projects: Project[] = [
  { name: 'safar', images: preview('safar', 5) },
  { name: 'itqan', images: preview('itqan', 5) },
  { name: 'adval', images: preview('adval', 5) },
  { name: 'noortrack', images: preview('noortrack', 9) },
  { name: 'AS&CI', images: preview('asoi', 5) },
];

const PREVIEW_HOLD_MS = 600;
const useIsoLayoutEffect =
  typeof window === 'undefined' ? useEffect : useLayoutEffect;

type LetterProps = {
  character: string;
  index: number;
  project: Project;
  active: boolean;
  closing: boolean;
  onActivate: (index: number) => void;
  onLeave: () => void;
  onClose: () => void;
};

function Letter({
  character,
  index,
  project,
  active,
  closing,
  onActivate,
  onLeave,
  onClose,
}: LetterProps) {
  const rotation = ((index * 17 + project.name.length * 5) % 13) - 6;
  const width = 1.45 + ((index * 11) % 4) * 0.12;
  const height = 1.18 + ((index * 7) % 3) * 0.12;
  const radians = (Math.abs(rotation) * Math.PI) / 180;
  const slotWidth = width * Math.cos(radians) + height * Math.sin(radians) + 0.06;
  const image = project.images[index % project.images.length];

  return (
    <button
      type='button'
      className='project-letter'
      data-active={active}
      data-closing={closing}
      aria-pressed={active}
      aria-label={`${project.name}: preview ${index + 1}, letter ${character}`}
      onPointerEnter={(event) => {
        if (event.pointerType !== 'touch') onActivate(index);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== 'touch') onLeave();
      }}
      onFocus={(event) => {
        if (event.currentTarget.matches(':focus-visible')) onActivate(index);
      }}
      onBlur={onLeave}
      onClick={() => (active ? onLeave() : onActivate(index))}
      onKeyDown={(event) => {
        if (event.key === 'Escape') onClose();
      }}
      style={
        {
          '--letter-rotation': `${rotation}deg`,
          '--preview-width': `${width}em`,
          '--preview-height': `${height}em`,
          '--preview-space': `${slotWidth}em`,
        } as CSSProperties
      }
    >
      <span className='project-letter__measure' aria-hidden='true'>
        {character}
      </span>
      <span className='project-letter__character' aria-hidden='true'>
        {character}
      </span>
      <span className='project-letter__preview' aria-hidden='true'>
        <img
          src={image.src}
          alt={image.alt}
          width='320'
          height='420'
          draggable={false}
        />
      </span>
    </button>
  );
}

function ProjectRow({ project }: { project: Project }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [closingIndices, setClosingIndices] = useState<Set<number>>(() => new Set());
  const closeTimers = useRef(new Map<number, number>());
  const nameRef = useRef<HTMLHeadingElement>(null);

  const cancelClose = (index: number) => {
    const timer = closeTimers.current.get(index);
    if (timer !== undefined) window.clearTimeout(timer);
    closeTimers.current.delete(index);
    setClosingIndices((current) => {
      const next = new Set(current);
      next.delete(index);
      return next;
    });
  };

  const beginClose = (index: number) => {
    if (closeTimers.current.has(index)) return;
    setClosingIndices((current) => new Set(current).add(index));
    const timer = window.setTimeout(() => {
      closeTimers.current.delete(index);
      setClosingIndices((current) => {
        const next = new Set(current);
        next.delete(index);
        return next;
      });
    }, PREVIEW_HOLD_MS);
    closeTimers.current.set(index, timer);
  };

  const activate = (index: number) => {
    if (activeIndex !== null && activeIndex !== index) beginClose(activeIndex);
    cancelClose(index);
    setActiveIndex(index);
  };

  const close = (index = activeIndex) => {
    if (index === null) return;
    if (activeIndex === index) setActiveIndex(null);
    beginClose(index);
  };

  useEffect(
    () => () => closeTimers.current.forEach((timer) => window.clearTimeout(timer)),
    [],
  );

  useIsoLayoutEffect(() => {
    const node = nameRef.current;
    if (!node) return;
    const letters = Array.from(node.querySelectorAll<HTMLElement>('.project-letter'));
    const measure = () =>
      letters.forEach((letter) => {
        const glyph = letter.querySelector<HTMLElement>('.project-letter__measure');
        if (glyph) letter.style.setProperty('--glyph-width', getComputedStyle(glyph).width);
      });
    measure();
    const observer = new ResizeObserver(measure);
    letters.forEach((letter) => {
      const glyph = letter.querySelector<HTMLElement>('.project-letter__measure');
      if (glyph) observer.observe(glyph);
    });
    return () => observer.disconnect();
  }, []);

  return (
    <div className='project-row' data-project={project.name}>
      <h3 className='project-row__main'>
        <span className='project-row__name' ref={nameRef} aria-label={project.name}>
          {Array.from(project.name).map((character, index) => (
            <Letter
              key={`${project.name}-${index}`}
              character={character}
              index={index}
              project={project}
              active={activeIndex === index}
              closing={closingIndices.has(index)}
              onActivate={activate}
              onLeave={() => close()}
              onClose={() => close(index)}
            />
          ))}
        </span>
      </h3>
    </div>
  );
}

export default function ProjectShowcase() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);

  useIsoLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();

    media.add('(prefers-reduced-motion: no-preference)', () => {
      const rows = gsap.utils.toArray<HTMLElement>('.project-row__main', section);

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          pin: true,
          start: 'top top',
          end: () => `+=${Math.max(1500, window.innerHeight * 2.2)}`,
          scrub: 0.45,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      gsap.set(rows, { autoAlpha: 0, y: 16 });
      rows.forEach((row, index) => {
        timeline.to(
          row,
          { autoAlpha: 1, y: 0, duration: 0.12, ease: 'power2.out' },
          0.03 + index * 0.085,
        );
      });

      // hold the finished list on screen: the reveal occupies the first
      // ~54% of the pinned scroll, the rest is a buffer to read it.
      timeline.to({}, { duration: 0.39 });

      return () => {
        timeline.scrollTrigger?.kill();
        timeline.kill();
        gsap.set(rows, { clearProps: 'opacity,visibility,transform' });
      };
    });

    const settle = () => ScrollTrigger.refresh();
    const frame = window.requestAnimationFrame(settle);
    if (document.fonts) void document.fonts.ready.then(settle);
    window.addEventListener('load', settle);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('load', settle);
      media.revert();
    };
  }, []);

  return (
    <div id='work' ref={wrapperRef}>
      <section className='projects-section' ref={sectionRef} aria-labelledby='work-title'>
        <div className='projects-art' aria-hidden='true'>
          <img className='projects-art__thorn-tr' src='/assets/thorn-tr.svg' alt='' />
          <img className='projects-art__thorn-bl' src='/assets/thorn-bl.svg' alt='' />
          <span className='projects-art__bar' />
          <span className='projects-art__rule' />
        </div>

        <h2 id='work-title' className='projects-title'>
          Selected works 2025–26
        </h2>

        <div className='projects-list'>
          {projects.map((project) => (
            <ProjectRow key={project.name} project={project} />
          ))}
        </div>
      </section>
    </div>
  );
}