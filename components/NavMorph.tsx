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
       Footer hand-off.

       The hand-off has exactly one trigger: the absolute bottom of the
       document. Nothing about the footer's position is sampled while the
       tween runs, so scrolling back up mid-flight simply reverses the same
       eased tween instead of snapping the words somewhere else.

       While the hand-off is active the header is pinned to a fixed viewport
       box, and every word target is a fixed viewport coordinate measured
       once at the start. Progress is the only thing that moves.
       --------------------------------------------------------------- */
    const contact = document.getElementById('contact');
    const ghLink = contact?.querySelector<HTMLElement>('[data-elsewhere="GitHub"]') ?? null;
    const liLink = contact?.querySelector<HTMLElement>('[data-elsewhere="LinkedIn"]') ?? null;
    const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    type Box = { left: number; top: number; width: number; height: number };
    type Spot = { left: number; top: number; width: number; height: number };

    /* the fixed bend the pill travels through on its way to the corner */
    const APEX = 0.56;
    const CORNER = 24;

    let rest: { work: Spot; about: Spot; contact: Spot } | null = null;
    let slots: { work: Spot; about: Spot } | null = null;
    let pillBox: Box | null = null;
    let originLogo: Box | null = null;
    let pillShadow = '';
    let pillRadius: number | null = null;
    let measured = false;
    let applied = false;

    /* ---- measuring helpers -------------------------------------------- */
    const strip = () => {
      const els = [workLink.current, aboutLink.current, contactLink.current, workHome.current, aboutHome.current, logo.current];
      const saved = els.map((el) => (el ? el.style.transform : ''));
      els.forEach((el) => { if (el) el.style.transform = 'none'; });
      return () => els.forEach((el, i) => { if (el) el.style.transform = saved[i]; });
    };

    const boxOf = (el: HTMLElement): Spot => {
      const r = el.getBoundingClientRect();
      return { left: r.left, top: r.top, width: r.width, height: r.height };
    };

    /* ---- pinning the pill ---------------------------------------------
       Out of the flow, the pill is a bare fixed box: no border, no shadow,
       no outline for the morph to leak through. Written twice — once on the
       bottom-state pill to compute the shift, then on the real pill. */
    const pin = (at: Box, deps: boolean) => {
      const h = header.current;
      const navEl = nav.current;
      if (!h) return;
      const s = h.style;
      s.position = 'fixed';
      s.left = at.left + 'px';
      s.top = at.top + 'px';
      s.width = at.width + 'px';
      s.height = at.height + 'px';
      s.padding = '0px';
      s.borderWidth = '0px';
      s.minHeight = '0px';
      if (deps) s.boxShadow = 'none';
    };

    /* ---- the one measurement ------------------------------------------
       Both ends of the journey come out of a single layout, taken with the
       page at its absolute bottom: the pill already pinned in place, the
       footer where it will be. Nothing is sampled while the tween plays. */
    const measure = () => {
      const h = header.current;
      const work = workLink.current;
      const about = aboutLink.current;
      const cLink = contactLink.current;
      const mark = logo.current;
      const wHome = workHome.current;
      const aHome = aboutHome.current;
      if (!h || !work || !about || !cLink || !mark || !wHome || !aHome || !ghLink || !liLink) return false;

      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max <= 2) return false;
      const restore = strip();

      /* 1. the pill as it rests at the bottom of the document */
      window.scrollTo(0, max);
      void h.offsetWidth;
      const atRest = boxOf(h);
      const at = h.style.top;
      /* 2. pin it, and read the pill back once it has become a fixed box */
      pin(atRest, false);
      void h.offsetWidth;
      const pinned = boxOf(h);
      h.style.top = at;
      /* 3. with the pill pinned, measure both ends in this same layout */
      if (atRest.top !== pinned.top) {
        window.scrollTo(0, max);
        void h.offsetWidth;
      }
      const shift = atRest.top - pinned.top;
      const shiftBox = (b: Spot): Spot => ({ left: b.left, top: b.top + shift, width: b.width, height: b.height });

      rest = { work: shiftBox(boxOf(wHome)), about: shiftBox(boxOf(aHome)), contact: shiftBox(boxOf(cLink)) };
      slots = { work: boxOf(ghLink), about: boxOf(liLink) };
      originLogo = shiftBox(boxOf(mark));
      pillBox = shiftBox(atRest);

      window.scrollTo(0, y);
      restore();
      return true;
    };

    const clear = () => {
      if (!applied) return;
      applied = false;
      rest = null;
      slots = null;
      pillBox = null;
      originLogo = null;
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
      if (nav.current) {
        nav.current.style.right = '';
        nav.current.style.top = '';
      }
      const h = header.current;
      if (h) {
        const s = h.style;
        s.position = '';
        s.left = '';
        s.top = '';
        s.width = '';
        s.height = '';
        s.padding = '';
        s.borderWidth = '';
        s.minHeight = '';
        s.boxShadow = pillShadow;
        s.backgroundColor = '';
        s.overflow = '';
        s.transform = '';
      }
    };

    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
    const smooth = (t: number) => t * t * (3 - 2 * t);

    /* 0 = pill, 1 = hand-off complete. One eased tween drives everything. */
    const travel = { p: 0 };
    let rafId = 0;

    const tick = () => {
      const work = workLink.current;
      const about = aboutLink.current;
      const cLink = contactLink.current;
      const mark = logo.current;
      const h = header.current;
      if (!work || !about || !cLink || !mark || !h) return;

      const p = travel.p;
      if (p <= 0.0005) {
        clear();
        return;
      }
      if (!measured && !measure()) return;
      if (!rest || !slots || !pillBox || !originLogo) return;
      if (!applied) {
        pillShadow = h.style.boxShadow;
        applied = true;
      }
      /* rewritten every frame: React re-renders can reset inline styles */
      pin(pillBox, true);

      const e = smooth(p);

      /* the pill stops being a pill */
      h.style.overflow = 'visible';
      h.style.backgroundColor = `rgba(253, 241, 230, ${(1 - e).toFixed(4)})`;

      /* the words travel to their footer links, whose positions are fixed
         viewport coordinates: scrolling cannot drag them anywhere */
      const place = (home: HTMLElement | null, link: HTMLElement | null, from: Spot, to: Spot) => {
        if (!home || !link) return;
        const tx = to.left + (to.width - from.width) / 2 - from.left;
        const ty = to.top + (to.height - from.height) / 2 - from.top;
        home.style.transform = `translate3d(${(tx * e).toFixed(2)}px, ${(ty * e).toFixed(2)}px, 0)`;
        link.style.color = e > 0.55 ? 'rgb(247, 245, 237)' : '';
      };
      place(workHome.current, work, rest.work, slots.work);
      place(aboutHome.current, about, rest.about, slots.about);
      if (workHome.current && aboutHome.current && slots.work) {
        const dy = (slots.work.height + 8) / 2;
        workHome.current.style.transform += ` translateY(${dy.toFixed(1)}px)`;
        aboutHome.current.style.transform += ` translateY(${dy.toFixed(1)}px)`;
      }

      /* Contact dissolves in place, out of the pill */
      const fade = Math.min(1, Math.max(0, (p - 0.1) / 0.45));
      cLink.style.opacity = String(1 - fade);
      cLink.style.pointerEvents = fade > 0.5 ? 'none' : '';

      /* the mark leaves the pill for the bottom-right corner */
      const base = originLogo;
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

      /* the pill shell dissolves */
      h.style.transform = e >= 0.999 ? 'scale(0.92)' : 'none';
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
    /* when the bottom is crossed the pill is pinned and the footer is still
       sliding into place, so its links are re-read once it has landed */
    const retarget = () => {
      if (!applied || !ghLink || !liLink) return;
      const restore = strip();
      slots = { work: boxOf(ghLink), about: boxOf(liLink) };
      restore();
    };
    let settle = 0;
    const follow = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const atBottom = max > 0 && window.scrollY >= max - 2;
      const was = want;
      setWant(atBottom);
      if (atBottom && !was) {
        clearTimeout(settle);
        settle = window.setTimeout(retarget, 420) as unknown as number;
      }
    };

    const prime = () => {
      measured = measure();
    };

    ScrollTrigger.addEventListener('refresh', prime);
    const watcher = ScrollTrigger.create({ start: 0, end: 'max', onUpdate: follow });
    window.addEventListener('scroll', follow, { passive: true });
    window.addEventListener('resize', follow);
    follow();
    requestAnimationFrame(() => {
      prime();
      follow();
    });

    const onResize = () => {
      if (!applied) prime();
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