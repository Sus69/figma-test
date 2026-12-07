'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const links = [
  { label: 'Work', href: '#work' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
];

export default function NavMorph() {
  const header = useRef<HTMLElement>(null);
  const logo = useRef<HTMLAnchorElement>(null);
  const nav = useRef<HTMLElement>(null);
  const navTail = useRef<HTMLSpanElement>(null);
  const logoDisc = useRef<HTMLSpanElement>(null);
  const workHome = useRef<HTMLSpanElement>(null);
  const aboutHome = useRef<HTMLSpanElement>(null);
  const workLink = useRef<HTMLAnchorElement>(null);
  const aboutLink = useRef<HTMLAnchorElement>(null);
  const contactLink = useRef<HTMLAnchorElement>(null);
  const [active, setActive] = useState('');

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const geom = () => {
      const vw = document.documentElement.clientWidth;
      const vh = window.innerHeight;
      const mobile = vw < 768;

      const barH = mobile ? 80 : 96;
      const logoW = mobile ? 56 : 81;
      const logoL = mobile ? 24 : 64;
      const logoY = 6;
      const navR = mobile ? 20 : 48;
      const navY = mobile ? 20 : 44;
      const gapBar = mobile ? 24 : 51;

      const H = mobile ? 58 : 68;
      const bottom = mobile ? 16 : 24;
      const pad = mobile ? 22 : 28;
      const gapPill = mobile ? 18 : 26;
      const pillLogoW = mobile ? 26 : 32;

      const wWork = workLink.current?.offsetWidth ?? (mobile ? 30 : 33);
      const wAbout = aboutLink.current?.offsetWidth ?? (mobile ? 34 : 41);
      const wContact = contactLink.current?.offsetWidth ?? (mobile ? 44 : 53);

      const outerGap = gapPill * 2 + pillLogoW;
      const linksW = wWork + outerGap + wAbout + gapPill + wContact;
      const W = Math.min(vw - (mobile ? 32 : 40), Math.round(pad * 2 + linksW));
      const navLeft = W - pad - linksW;

      return {
        vw,
        barH,
        logoW,
        logoL,
        logoY,
        navR,
        navY,
        gapBar,
        outerGap,
        gapPill,
        H,
        pad,
        pillLogoW,
        W,
        x: (vw - W) / 2,
        y: vh - H - bottom,
        logoPillLeft: navLeft + wWork + gapPill,
        logoPillTop: Math.round((H - pillLogoW * (72 / 81)) / 2),
        navPillTop: Math.round((H - 18) / 2),
      };
    };

    const sectionTop = (id: string) => {
      const el = document.getElementById(id);
      return el ? el.getBoundingClientRect().top + window.scrollY : Infinity;
    };

    const spy = () => {
      const y = window.scrollY;
      if (y < sectionTop('work') - 240) setActive('');
      else if (y < sectionTop('about') - 40) setActive('Work');
      else if (y < sectionTop('contact') - 120) setActive('About');
      else setActive('Contact');
    };

    spy();
    window.addEventListener('scroll', spy, { passive: true });

    const ctx = gsap.context(() => {
      // the morph is keyed to the last project name leaving the top of the
      // screen, not to the About section arriving — and it reverses at the
      // same place on the way back up.
      const asci = document.querySelector<HTMLElement>(
        '[data-project="AS&CI"]',
      );
      const workSection = document.querySelector<HTMLElement>(
        '.projects-section',
      );
      if (!asci || !header.current || !logo.current || !nav.current) return;

      // One-shot morph: the trigger only fires it, scroll position no longer
      // scrubs it. Once started it always plays to the end, even if you stop
      // scrolling right after crossing the trigger.
      const tl = gsap.timeline({ paused: true });

      tl.fromTo(
        header.current,
        { y: 0 },
        { y: () => geom().y, ease: 'power2.out', duration: 1 },
        0,
      );

      tl.fromTo(
        header.current,
        { width: () => geom().vw, height: () => geom().barH, x: 0, borderRadius: 0 },
        {
          width: () => geom().W,
          height: () => geom().H,
          x: () => geom().x,
          borderRadius: () => geom().H / 2,
          ease: 'power2.out',
          duration: 1,
        },
        0,
      );

      tl.fromTo(
        nav.current,
        { top: () => geom().navY },
        { top: () => geom().navPillTop, ease: 'power2.out', duration: 1 },
        0,
      );

      tl.fromTo(
        nav.current,
        { right: () => geom().navR, gap: () => geom().gapBar },
        {
          right: () => geom().pad,
          gap: () => geom().outerGap,
          ease: 'power2.out',
          duration: 1,
        },
        0,
      );

      tl.fromTo(
        navTail.current,
        { gap: () => geom().gapBar },
        { gap: () => geom().gapPill, ease: 'power2.out', duration: 1 },
        0,
      );

      tl.fromTo(
        logo.current,
        { top: () => geom().logoY },
        { top: () => geom().logoPillTop, ease: 'power2.out', duration: 1 },
        0,
      );

      tl.fromTo(
        logo.current,
        { left: () => geom().logoL, width: () => geom().logoW },
        {
          left: () => geom().logoPillLeft,
          width: () => geom().pillLogoW,
          ease: 'power2.out',
          duration: 1,
        },
        0,
      );

      tl.to(header.current, { borderBottomColor: 'rgba(23, 23, 23, 0)', ease: 'none', duration: 0.4 }, 0);
      tl.fromTo(
        header.current,
        { boxShadow: '0 0 0 0 rgba(23, 23, 23, 0)' },
        { boxShadow: '0 18px 45px 0 rgba(23, 23, 23, 0.2)', ease: 'none', duration: 0.7 },
        0.2,
      );

      // fast but smooth: lands in ~0.55s with a clean ease-out, no overshoot.
      tl.timeScale(tl.duration() / 0.55);

      ScrollTrigger.create({
        trigger: asci,
        pinnedContainer: workSection ?? undefined,
        start: 'bottom top',
        end: 'bottom top-=1',
        onEnter: () => tl.play(),
        onLeaveBack: () => tl.reverse(),
        onRefresh: (self) => {
          tl.invalidate();
          tl.progress(self.scroll() >= self.start ? 1 : 0, true);
        },
      });
    }, header);

    /* ---------------------------------------------------------------
    /* ---------------------------------------------------------------
       Footer hand-off.

       One trigger: the absolute bottom of the document. There, the settled
       pill dissolves in place — words and parchment fade to nothing — while
       the mark flies to the bottom-right corner as the page's one persistent
       control. Nothing here reads the footer's geometry, so there is no
       layout cross-check to get wrong: the footer's own links (GitHub,
       LinkedIn, CV) are simply revealed as the pill's copy of the nav lets
       go. Nothing can land off-screen or a few pixels adrift, whatever the
       window.
       --------------------------------------------------------------- */
    const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const CORNER = 24;

    let markHome: { left: number; top: number; width: number; height: number } | null = null;
    let pillShadow = '';
    let applied = false;

    const clear = () => {
      if (!applied) return;
      applied = false;
      markHome = null;
      [workLink.current, aboutLink.current, contactLink.current].forEach((el) => {
        if (!el) return;
        el.style.opacity = '';
        el.style.pointerEvents = '';
      });
      if (logo.current) {
        logo.current.style.transform = '';
        logo.current.style.filter = '';
      }
      if (logoDisc.current) logoDisc.current.style.opacity = '';
      if (logo.current) logo.current.style.pointerEvents = '';
      const h = header.current;
      if (h) {
        const s = h.style;
        s.overflow = '';
        s.backgroundColor = '';
        s.boxShadow = pillShadow;
        s.pointerEvents = '';
      }
    };

    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
    const smooth = (t: number) => t * t * (3 - 2 * t);

    /* 0 = pill, 1 = hand-off complete. One eased tween drives everything. */
    const travel = { p: 0 };
    let rafId = 0;

    const tick = () => {
      const h = header.current;
      const mark = logo.current;
      if (!h || !mark) return;

      const p = travel.p;
      if (p <= 0.0005) {
        clear();
        return;
      }
      if (!applied) {
        /* the mark's resting box, captured once at hand-off start: the pill
           is already settled when the bottom is crossed, so this is the
           position the mark flies FROM — viewport coordinates, stable */
        const r = mark.getBoundingClientRect();
        markHome = { left: r.left, top: r.top, width: r.width, height: r.height };
        pillShadow = h.style.boxShadow;
        applied = true;
      }
      const e = smooth(p);

      /* the whole pill dissolves: parchment and words together */
      h.style.overflow = 'visible';
      h.style.backgroundColor = `rgba(253, 241, 230, ${(1 - e).toFixed(4)})`;
      [workLink.current, aboutLink.current, contactLink.current].forEach((el) => {
        if (!el) return;
        el.style.opacity = (1 - e).toFixed(3);
        el.style.pointerEvents = e > 0.55 ? 'none' : '';
      });

      /* the mark leaves the pill for the bottom-right corner */
      const base = markHome!;
      const scale = lerp(1, 1.5, e);
      const w = base.width * scale;
      const ht = base.height * scale;
      const fromX = base.left + base.width / 2;
      const fromY = base.top + base.height / 2;
      const toX = window.innerWidth - CORNER - w / 2;
      const toY = window.innerHeight - CORNER - ht / 2;
      mark.style.transform = `translate3d(${(lerp(fromX, toX, e) - fromX).toFixed(2)}px, ${(lerp(fromY, toY, e) - fromY).toFixed(2)}px, 0) scale(${scale.toFixed(3)})`;
      mark.style.filter = e > 0.55 ? 'invert(1)' : '';
      if (logoDisc.current) logoDisc.current.style.opacity = String(Math.max(0, 1 - e * 1.4));

      /* the shell fades to nothing but must never eat the page's clicks:
         once it is mostly gone it goes pointer-transparent, and only the
         mark stays reachable. The header's transform is never written here
         — the pill tween owns it, and overwriting it would teleport the
         shell to the top-left corner of the viewport. */
      h.style.pointerEvents = e > 0.5 ? 'none' : '';
      mark.style.pointerEvents = e > 0.5 ? 'auto' : '';
    };

    const frame = () => {
      rafId = requestAnimationFrame(frame);
      tick();
    };
    rafId = requestAnimationFrame(frame);

    const tl = gsap.timeline({ paused: true });
    tl.to(travel, { p: 1, duration: reduceQuery.matches ? 0.01 : 1.9, ease: 'power2.inOut' });

    let want = false;
    const setWant = (next: boolean) => {
      if (next === want) return;
      want = next;
      if (next) tl.play();
      else tl.reverse();
    };
    const follow = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setWant(max > 0 && window.scrollY >= max - 2);
    };

    const watcher = ScrollTrigger.create({ start: 0, end: 'max', onUpdate: follow });
    window.addEventListener('scroll', follow, { passive: true });
    window.addEventListener('resize', follow);
    follow();

    /* images change the document's height and the morph trigger's start:
       recalculate once everything has loaded */
    const onLoaded = () => {
      ScrollTrigger.refresh();
      follow();
    };
    window.addEventListener('load', onLoaded);

    return () => {
      window.removeEventListener('scroll', spy);
      window.removeEventListener('scroll', follow);
      window.removeEventListener('resize', follow);
      window.removeEventListener('load', onLoaded);
      watcher.kill();
      cancelAnimationFrame(rafId);
      tl.kill();
      travel.p = 0;
      clear();
      ctx.revert();
    };
  }, []);

  const linkClass = (label: string) =>
    label === active
      ? 'border-b border-current pb-1 transition-opacity'
      : 'border-b border-transparent pb-1 transition-opacity hover:opacity-60';

  return (
    <header
      ref={header}
      className='fixed left-0 top-0 z-50 h-20 w-full overflow-hidden bg-cream text-ink md:h-24'
    >
      <a
        ref={logo}
        href='#top'
        aria-label='Manaal Maple — back to top'
        className='absolute left-6 top-1.5 z-10 block w-14 md:left-16 md:top-1.5 md:w-[81px]'
      >
        <span
          ref={logoDisc}
          aria-hidden
          className='absolute -inset-x-2 -inset-y-1 rounded-full bg-cream'
        />
        <img
          src='/assets/logo.svg'
          alt='Manaal Maple monogram'
          width={81}
          height={72}
          className='relative h-auto w-full'
        />
      </a>

      <nav
        ref={nav}
        aria-label='Primary'
        className='absolute right-5 top-5 flex items-center gap-6 text-[13px] font-medium leading-none md:right-12 md:top-11 md:gap-[3.2rem] md:text-sm'
      >
        <span ref={workHome} className='block'>
          <a ref={workLink} href='#work' className={linkClass('Work')}>Work</a>
        </span>
        <span ref={navTail} className='flex items-center gap-6 md:gap-[3.2rem]'>
          <span ref={aboutHome} className='block'>
            <a ref={aboutLink} href='#about' className={linkClass('About')}>About</a>
          </span>
          <a ref={contactLink} href='#contact' className={linkClass('Contact')}>Contact</a>
        </span>
      </nav>
    </header>
  );
}
