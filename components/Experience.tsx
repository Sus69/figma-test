'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

type FocusItem = { ordinal: string; title: string; description: string };
type ExperienceEntry = { name: string; line: string; focus: FocusItem[] };

// swap these three for the real roles; the rail takes whatever is here
const entries: ExperienceEntry[] = [
  {
    name: 'Prestora',
    line: 'I create expressive digital experiences that stand apart and work beautifully.',
    focus: [
      { ordinal: '01', title: 'Design', description: 'Expressive interfaces with a distinct point of view.' },
      { ordinal: '02', title: 'Development', description: 'Technical precision, from interface to experience.' },
      { ordinal: '03', title: 'Creative direction', description: 'A consistent vision across every digital touchpoint.' },
    ],
  },
  {
    name: 'Aureus',
    line: 'Brand systems and product surfaces that hold one voice from the first sketch to the shipped screen.',
    focus: [
      { ordinal: '01', title: 'Design systems', description: 'Type, colour, spacing and states defined once and honoured everywhere.' },
      { ordinal: '02', title: 'Frontend', description: 'Motion and interaction built to survive real content and real devices.' },
      { ordinal: '03', title: 'Art direction', description: 'A visual language that reads as one house, not a set of pages.' },
    ],
  },
  {
    name: 'Vantel',
    line: 'Product work where clarity, pace and craft all have to coexist on the same deadline.',
    focus: [
      { ordinal: '01', title: 'Product design', description: 'Flows that make the complex feel obvious without flattening it.' },
      { ordinal: '02', title: 'Prototyping', description: 'Working builds early, so decisions are made against something real.' },
      { ordinal: '03', title: 'Motion', description: 'Movement used to explain state, never to decorate it.' },
    ],
  },
];

const useIsoLayoutEffect =
  typeof window === 'undefined' ? useEffect : useLayoutEffect;

export default function Experience() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const entryRefs = useRef<Array<HTMLElement | null>>([]);

  useIsoLayoutEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();

    // the section pins and the entries move right -> left beneath the
    // branches, but only one is ever lit: the outgoing one dissolves before
    // the eye can follow it travelling, and the next one fades up as it
    // arrives. once the last one has settled the pin releases.
    media.add(
      '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
      () => {
        const steps = entries.length - 1;
        const nodes = entryRefs.current.filter(Boolean) as HTMLElement[];
        if (nodes.length !== entries.length) return;

        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            pin: true,
            start: 'top top',
            end: () => '+=' + window.innerHeight * (steps * 1.15 + 0.75),
            scrub: 0.6,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        // only one entry may be on screen at a time: the outgoing one dissolves
        // into the ink before the eye can follow it travelling, and the next
        // one materialises as it settles into its resting position.
        gsap.set(nodes, { autoAlpha: 1 });
        gsap.set(nodes.slice(1), { autoAlpha: 0 });

        timeline.to({}, { duration: 0.5 });

        for (let index = 0; index < steps; index += 1) {
          const at = 0.5 + index * 1.5;

          timeline.to(
            track,
            {
              x: () => -(index + 1) * window.innerWidth,
              ease: 'none',
              duration: 1,
            },
            at,
          );

          timeline.to(
            nodes[index],
            { autoAlpha: 0, ease: 'power2.out', duration: 0.12 },
            at,
          );

          timeline.to(
            nodes[index + 1],
            { autoAlpha: 1, ease: 'power1.out', duration: 0.55 },
            at + 0.25,
          );

          timeline.to({}, { duration: 0.5 }, at + 1);
        }

        return () => {
          timeline.scrollTrigger?.kill();
          timeline.kill();
          gsap.set(track, { clearProps: 'transform' });
          gsap.set(nodes, { clearProps: 'opacity,visibility' });
        };
      },
    );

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
    <div id='about'>
      <section
        ref={sectionRef}
        aria-labelledby='experience-title'
        className='xp-section'
      >
        <div className='xp-art' aria-hidden='true'>
          <img className='xp-art__ivory' src='/assets/ivy-ivory.svg' alt='' />
          <img className='xp-art__red' src='/assets/ivy-red.svg' alt='' />
        </div>

        <div className='shell xp-chrome'>
          <div className='h-px w-full bg-line' />
          <h2
            id='experience-title'
            className='mt-14 font-gothic text-[clamp(54px,7.8vw,112px)] leading-none lg:mt-[clamp(28px,5.5vh,67px)]'
          >
            Experience.
          </h2>
          <div className='mt-14 h-px w-full bg-line lg:mt-[clamp(24px,4.5vh,59px)]' />
        </div>

        <div className='xp-window'>
          <div className='xp-track' ref={trackRef}>
            {entries.map((entry, index) => (
              <article
                className='xp-entry'
                key={entry.name}
                ref={(node) => {
                  entryRefs.current[index] = node;
                }}
              >
                <div className='shell'>
                  <div className='md:ml-auto md:max-w-[842px]'>
                    <h3 className='font-gothic text-[clamp(36px,3.7vw,53px)] leading-none'>
                      {entry.name}
                    </h3>
                    <div className='mt-5 h-px w-full bg-[#47090d]' />

                    <p className='mt-14 max-w-[500px] font-serif text-[clamp(20px,1.7vw,24px)] font-bold leading-[1.38] lg:mt-[clamp(30px,5vh,73px)]'>
                      {entry.line}
                    </p>

                    <ul className='mt-12 md:mt-[36px]'>
                      {entry.focus.map((item) => (
                        <li
                          key={item.ordinal}
                          className='grid grid-cols-[44px_1fr] gap-x-4 border-t border-line py-6 md:grid-cols-[68px_332px_1fr] md:gap-x-0 lg:py-[clamp(14px,2.2vh,26px)]'
                        >
                          <span className='pt-1.5 font-mono text-[11px] leading-[18px] text-muted md:pt-[7px]'>
                            {item.ordinal}
                          </span>
                          <h4 className='font-serif text-[clamp(22px,2vw,28px)] font-bold leading-[1.28] md:pt-0'>
                            {item.title}
                          </h4>
                          <p className='col-start-2 mt-2 font-sans text-[13px] leading-[22px] text-muted md:col-start-3 md:mt-0 md:max-w-[440px] md:pt-[6px]'>
                            {item.description}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}