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
       Footer hand-off. Nothing is re-parented and nothing is committed:
       each frame the words are placed by a pure function of scroll, so
       scrolling back up restores the pill exactly as it was.
       --------------------------------------------------------------- */
    const contact = document.getElementById('contact');
    const ghLink = contact?.querySelector<HTMLElement>('[data-elsewhere="GitHub"]') ?? null;
    const liLink = contact?.querySelector<HTMLElement>('[data-elsewhere="LinkedIn"]') ?? null;
    const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    type Box = { left: number; top: number; width: number; height: number };
    let origin: { work: Box; about: Box; logo: Box } | null = null;
    let rest: { work: { left: number; top: number }; about: { left: number; top: number } } | null = null;
    let pillShadow = '';
    let applied = false;

    /* Measure the pill's resting places with the travel transforms off. */
    const measure = () => {
      const work = workLink.current;
      const about = aboutLink.current;
      const mark = logo.current;
      if (!work || !about || !mark || !header.current) return;
      const els = [work, about, mark];
      const saved = els.map((el) => el.style.transform);
      els.forEach((el) => { el.style.transform = 'none'; });
      void header.current.offsetWidth;
      const wr = work.getBoundingClientRect();
      const ar = about.getBoundingClientRect();
      const lr = mark.getBoundingClientRect();
      els.forEach((el, i) => { el.style.transform = saved[i]; });
      origin = {
        work: { left: wr.left, top: wr.top, width: wr.width, height: wr.height },
        about: { left: ar.left, top: ar.top, width: ar.width, height: ar.height },
        logo: { left: lr.left, top: lr.top, width: lr.width, height: lr.height },
      };
    };

    const clear = () => {
      if (!applied) return;
      applied = false;
      origin = null;
      rest = null;
      [workLink.current, aboutLink.current, contactLink.current].forEach((el) => {
        if (!el) return;
        el.style.transform = '';
        el.style.color = '';
        el.style.opacity = '';
        el.style.pointerEvents = '';
      });
      [workHome.current, aboutHome.current].forEach((el) => {
        if (!el) return;
        el.style.pointerEvents = '';
        el.style.transform = '';
      });
      if (logo.current) {
        logo.current.style.transform = '';
        logo.current.style.filter = '';
      }
      if (logoDisc.current) logoDisc.current.style.opacity = '';
      if (header.current) {
        header.current.style.backgroundColor = '';
        header.current.style.overflow = '';
        header.current.style.boxShadow = pillShadow;
      }
    };

    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
    const smooth = (t: number) => t * t * (3 - 2 * t);
    /* time-based only, never delta-driven: a delta-based loop advances by
       zero frames under headless capture and would stall halfway */
    const ease = smooth;

    /* 0 = pill, 1 = footer hand-off complete. Tweened by gsap, so every
       frame of the journey is eased and slow rather than scroll-stepped. */
    const travel = { p: 0 };

    /* Written from a rAF callback: a per-frame gsap.ticker callback runs
       before style/layout, so the measurements it takes are stale. */
    let rafId = 0;

    /* The words themselves are inline boxes, where CSS transforms do not
       apply; their block wrappers do move. Cache those resting slots and
       place the wrappers from the live link rects every frame. */
    const readRest = () => {
      const w = workHome.current;
      const a = aboutHome.current;
      if (!w || !a) return false;
      w.style.transform = '';
      a.style.transform = '';
      const wr = w.getBoundingClientRect();
      const ar = a.getBoundingClientRect();
      rest = {
        work: { left: wr.left, top: wr.top },
        about: { left: ar.left, top: ar.top },
      };
      return true;
    };

    const tick = () => {
      const work = workLink.current;
      const about = aboutLink.current;
      const contactLinkEl = contactLink.current;
      const mark = logo.current;
      if (!contact || !work || !about || !contactLinkEl || !mark) return;

      const vh = window.innerHeight;
      if (!ghLink) {
        clear();
        return;
      }
      /* progress is a timed gsap tween, exactly like the pill morph: it eases
         in and out over a fixed duration instead of snapping with the scroll,
         and it is clamped so words never sit on the footer while it leaves */
      const p = Math.min(travel.p, cap);
      if (p <= 0.001) {
        clear();
        return;
      }

      if (!origin) measure();
      if (!rest && !readRest()) return;
      if (!origin || !rest) return;

      const h = header.current;
      if (!h) return;
      if (!applied) {
        pillShadow = h.style.boxShadow;
        applied = true;
      }


      /* the pill stops being a pill */
      h.style.overflow = 'visible';
      h.style.backgroundColor = `rgba(253, 241, 230, ${1 - p})`;
      h.style.boxShadow = p > 0.02 ? 'none' : pillShadow;

      /* each word travels from its pill slot to directly under its footer
         link and stays there while the footer is on screen */
      const place = (
        el: HTMLElement,
        home: HTMLElement | null,
        link: HTMLElement | null,
        from: { left: number; top: number },
      ) => {
        if (!home || !link) return;
        const lr = link.getBoundingClientRect();
        const dx = (lr.left - from.left) * p;
        /* keep the word on screen while the footer is still carrying the
           link down below the fold; it settles in as the link rises */
        const dy = Math.min(
          (lr.bottom + 10 - from.top) * p,
          vh - 56 - from.top,
        );
        home.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`;
        el.style.color = p > 0.55 ? 'rgb(247, 245, 237)' : '';
      };
      place(work, workHome.current, ghLink, rest.work);
      place(about, aboutHome.current, liLink, rest.about);

      /* contact dissolves, slower, over the second half of the flight */
      const fade = smooth(Math.min(1, Math.max(0, (p - 0.35) / 0.65)));
      contactLinkEl.style.opacity = String(1 - fade);
      contactLinkEl.style.pointerEvents = fade > 0.5 ? 'none' : '';

      const paper = p > 0.55;

      /* the mark leaves the pill for the bottom-right corner */
      const o = origin.logo;
      const scale = lerp(1, 1.5, p);
      const w = o.width * scale;
      const ht = o.height * scale;
      const fromX = o.left + o.width / 2;
      const fromY = o.top + o.height / 2;
      const toX = window.innerWidth - 24 - w / 2;
      const toY = vh - 24 - ht / 2;
      mark.style.transform = `translate3d(${lerp(fromX, toX, p) - fromX}px, ${lerp(fromY, toY, p) - fromY}px, 0) scale(${scale})`;
      mark.style.filter = paper ? 'invert(1)' : '';
      if (logoDisc.current) logoDisc.current.style.opacity = String(Math.max(0, 1 - p * 1.4));
    };

    const frame = () => {
      rafId = requestAnimationFrame(frame);
      tick();
    };
    rafId = requestAnimationFrame(frame);

    /* The hand-off is one eased gsap tween, played when the footer comes
       up and run backwards when it goes away again — the same treatment the
       navbar gets when it becomes the pill. */
    const tl = gsap.timeline({ paused: true });
    tl.to(travel, {
      p: 1,
      duration: reduceQuery.matches ? 0.01 : 1.9,
      ease: 'power2.inOut',
    });

    /* how far the hand-off may be drawn when the footer is still leaving:
       progress never outruns the space left between the footer and the fold */
    const edgeFor = () => {
      const el = contact;
      if (!el) return { from: -Infinity, edge: 1 };
      const vh = window.innerHeight;
      const from = el.getBoundingClientRect().top + window.scrollY - vh * 0.82;
      const rail = Math.max(vh * 0.55, 1);
      const edge = Math.min(1, Math.max(0, (vh - el.getBoundingClientRect().top) / rail));
      return { from, edge };
    };

    /* one timeline, played forward on the way down and backwards on the way
       up; it never fights itself, and it never restarts mid-flight */
    let want = false;
    let cap = 1;
    const setWant = (next: boolean, edge = 1) => {
      cap = edge;
      if (next === want) return;
      want = next;
      if (next) tl.play();
      else tl.reverse();
    };
    const follow = () => {
      const { from, edge } = edgeFor();
      setWant(window.scrollY >= from, edge);
    };

    /* both gsap's normalized update and the raw scroll event, so the trigger
       is right even before the ticker has warmed up */
    const watcher = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: follow,
    });
    window.addEventListener('scroll', follow, { passive: true });
    follow();

    const onResize = () => {
      origin = null;
      rest = null;
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('scroll', spy);
      window.removeEventListener('scroll', follow);
      watcher.kill();
      window.removeEventListener('resize', onResize);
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