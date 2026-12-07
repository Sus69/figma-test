'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const useIsoLayoutEffect =
  typeof window === 'undefined' ? useEffect : useLayoutEffect;

// The education ivy grows in from the outer corners with a soft feathered
// edge, the left branch leading and the right one following. It starts the
// moment the section's top edge creeps into the viewport — so it is already
// opening as the block slides up — keeps growing while "Mumbai University"
// crosses, retracts once that line drops back out below, and otherwise settles
// into a slow breathing sway that stops whenever the frame is off screen.
export default function FloralFrame() {
  const frameRef = useRef<HTMLDivElement>(null);
  const leftRef = useRef<HTMLImageElement>(null);
  const rightRef = useRef<HTMLImageElement>(null);

  useIsoLayoutEffect(() => {
    const frame = frameRef.current;
    const left = leftRef.current;
    const right = rightRef.current;
    if (!frame || !left || !right) return;

    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();

    media.add(
      '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
      () => {
        const branches = [left, right];

        // -20 puts the mask's opaque edge past the corner, so nothing at all
        // shows before the growth starts (at 0 a sliver of corner leaf leaks)
        gsap.set(branches, { transformOrigin: '50% 0%', '--reveal': -20 });

        const grow = gsap.timeline({ paused: true });
        grow
          .to(left, { '--reveal': 118, duration: 2.1, ease: 'power1.inOut' })
          .to(
            right,
            { '--reveal': 118, duration: 2.1, ease: 'power1.inOut' },
            0.14,
          );

        // deliberately out of phase so the two never move in lockstep
        const swayLeft = gsap.to(left, {
          y: 8,
          rotate: 0.5,
          duration: 9,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
          paused: true,
        });

        const swayRight = gsap.to(right, {
          y: -6,
          rotate: -0.35,
          duration: 11,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
          paused: true,
          delay: 1.6,
        });

        let started = false;

        const wake = () => {
          started = true;
          grow.play();
          swayLeft.play();
          swayRight.play();
        };

        const sleep = () => {
          swayLeft.pause();
          swayRight.pause();
          grow.reverse();
        };

        const section = frame.closest('section');
        const university = section?.querySelector<HTMLElement>(
          '[data-education="university"]',
        );

        // starts once the head of the block has climbed a quarter of the way
        // up the screen, so the branches are visible while they open.
        const growTrigger = ScrollTrigger.create({
          trigger: section ?? frame,
          start: 'top 75%',
          end: 'bottom top',
          onEnter: wake,
          onEnterBack: () => {
            swayLeft.play();
            swayRight.play();
          },
          onLeave: () => {
            swayLeft.pause();
            swayRight.pause();
          },
          // a deep link that lands mid-section should find the ivy already
          // grown rather than frozen half-drawn — but a refresh triggered
          // later must not cut a growth that is already playing.
          onRefresh: (self) => {
            if (started || self.progress <= 0) return;
            started = true;
            grow.progress(1, false);
          },
        });

        // retracts on the way back up, once "Mumbai University" has dropped
        // back out of the bottom of the viewport.
        const retractTrigger = ScrollTrigger.create({
          trigger: university ?? frame,
          start: 'top bottom',
          end: 'bottom top',
          onLeaveBack: sleep,
        });

        return () => {
          growTrigger.kill();
          retractTrigger.kill();
          grow.kill();
          swayLeft.kill();
          swayRight.kill();
          gsap.set(branches, { clearProps: 'transform,transform-origin' });
          gsap.set(branches, { '--reveal': 118 });
        };
      },
    );

    const settle = () => ScrollTrigger.refresh();
    const frameId = window.requestAnimationFrame(settle);
    if (document.fonts) void document.fonts.ready.then(settle);

    return () => {
      window.cancelAnimationFrame(frameId);
      media.revert();
    };
  }, []);

  return (
    <div
      ref={frameRef}
      aria-hidden='true'
      className='pointer-events-none absolute inset-0 mx-auto hidden max-w-[1440px] lg:block'
    >
      <img
        ref={leftRef}
        alt=''
        src='/assets/floral-left.svg'
        className='floral-frame__img absolute -top-[78px] left-0 w-[47.7%] max-w-[687px]'
      />
      <img
        ref={rightRef}
        alt=''
        src='/assets/floral-right.svg'
        className='floral-frame__img floral-frame__img--right absolute -top-[82px] right-0 w-[47.6%] max-w-[686px]'
      />
    </div>
  );
}