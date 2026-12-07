'use client';

import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { stackCards } from './stack';
import type { StackFace } from './stack';

gsap.registerPlugin(ScrollTrigger);

const SNAP_DURATION = 0.26;
const SNAP_EASE = 'back.out(0.5)';
const SHIFT_DURATION = 0.22;
const DEAL_SPACING = 0.92;
const ENTRANCE_SPAN = 0.43;

type Hand = 'front' | 'back';

function Face({ face, side }: { face: StackFace; side: Hand }) {
  const tone = `stack-tone--${face.tone}`;
  const edge = `stack-face--${side}`;

  if (face.vacant) {
    return (
      <div className={`stack-face ${edge} ${tone}`} aria-hidden='true'>
        <span className='stack-face__mark' />
      </div>
    );
  }

  return (
    <div className={`stack-face ${edge} ${tone}`}>
      <div className='stack-meta'>
        <span>{face.eyebrow}</span>
        <span className='stack-square' aria-hidden='true' />
      </div>
      <div className='stack-center'>
        <h3 className={side === 'back' ? 'stack-title stack-title--soft' : 'stack-title'}>
          {face.title.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </h3>
        <span className='stack-pill'>{face.label}</span>
      </div>
      <span className='stack-index'>{face.index}</span>
    </div>
  );
}

/**
 * A deck dealt by the scroll: the hand deals card by card, gathers, turns the
 * top card over, then deals the other side in reverse and grows the vacant
 * card into a full bleed before the section lets go.
 */
function createDeck(root: HTMLElement, scene: HTMLElement) {
  const cards = Array.from(scene.querySelectorAll<HTMLElement>('.stack-card'));
  const innerEls = Array.from(scene.querySelectorAll<HTMLElement>('.stack-inner'));
  const ticks = Array.from(scene.querySelectorAll<HTMLElement>('.stack-tick'));
  const subtitleFront = scene.querySelector<HTMLElement>('.stack-subtitle__item--dev');
  const subtitleBack = scene.querySelector<HTMLElement>('.stack-subtitle__item--human');
  const chrome = [
    scene.querySelector<HTMLElement>('.stack-head'),
    scene.querySelector<HTMLElement>('.stack-ticks'),
  ].filter((el): el is HTMLElement => el !== null);

  if (!cards.length || !subtitleFront || !subtitleBack || innerEls.length !== cards.length) return () => {};

  const last = cards.length - 1;
  const reverseCards = [...cards].reverse();

  const geometry = () => {
    const width = cards[0].offsetWidth;
    const height = cards[0].offsetHeight;
    const spread = Math.min((width * 0.64 * last) / 2, Math.max(40, (scene.clientWidth - width * 1.3 - 40) / 2));
    const radius = spread / Math.sin((11 * Math.PI) / 180);
    return { width, height, radius };
  };
  const angle = (index: number, count: number) => ((index - (count - 1) / 2) * 22) / last;
  const offscreen = () => scene.clientHeight - cards[0].offsetTop + cards[0].offsetHeight / 2 + 32;
  const fanOrigin = () => `50% ${geometry().height / 2 + geometry().radius}px`;
  const expansionScale = () => {
    const { width, height } = geometry();
    return Math.max(scene.clientWidth / width, scene.clientHeight / height) * 1.04;
  };

  gsap.set(cards, {
    xPercent: -50,
    yPercent: -50,
    x: 0,
    y: offscreen,
    rotation: 0,
    scale: 1,
    autoAlpha: 0,
    zIndex: (index) => index + 1,
    transformOrigin: fanOrigin,
  });
  gsap.set(innerEls, { rotationY: 0 });
  gsap.set(subtitleBack, { autoAlpha: 0 });
  ticks.forEach((tick) => tick.classList.remove('is-active'));

  const timeline = gsap.timeline({ paused: true, defaults: { ease: 'none', lazy: false } });
  timeline.set(cards, { transformOrigin: fanOrigin }, 0);

  const deal = (ordered: HTMLElement[], start: number, skipFirst = false) => {
    ordered.forEach((card, index) => {
      if (skipFirst && index === 0) return;
      const at = start + (index - (skipFirst ? 1 : 0)) * DEAL_SPACING;
      timeline.addLabel(`${skipFirst ? 'back' : 'front'}-card-${index + 1}`, at);
      timeline.set(card, { rotation: angle(index, index + 1), autoAlpha: 1 }, at);
      timeline.to(card, { y: 0, duration: ENTRANCE_SPAN, ease: SNAP_EASE }, at);
      ordered.slice(0, index).forEach((previous, previousIndex) => {
        timeline.to(
          previous,
          { rotation: angle(previousIndex, index + 1), duration: ENTRANCE_SPAN, ease: 'power2.inOut' },
          at,
        );
      });
    });
  };

  deal(cards, 0);

  const frontFan = (cards.length - 1) * DEAL_SPACING + ENTRANCE_SPAN + 0.23;
  const frontStack = frontFan + 0.4 + 1.15;
  const flip = frontStack + 0.35;
  const turned = flip + 1.25;
  const backDeal = turned + 0.65;
  const backFan = backDeal + (cards.length - 2) * DEAL_SPACING + ENTRANCE_SPAN + 0.45;
  const backStack = backFan + 0.4 + 1.15;
  const expand = backStack + 0.35;

  timeline.addLabel('front-fan', frontFan);
  timeline.to(cards, { rotation: 0, x: 0, y: 0, duration: 1.15, ease: 'power3.inOut' }, frontFan + 0.4);
  timeline.addLabel('front-stack', frontStack);

  timeline.set(cards.slice(0, last), { autoAlpha: 0 }, frontStack);
  timeline.addLabel('flip', flip);
  timeline.to(innerEls[last], { rotationY: 180, duration: 1.25, ease: 'power2.inOut' }, flip);
  timeline.to(subtitleFront, { autoAlpha: 0, duration: 0.3 }, flip + 0.2);
  timeline.to(subtitleBack, { autoAlpha: 1, duration: 0.3 }, flip + 0.8);
  timeline.addLabel('turned', turned);

  timeline.set(cards.slice(0, last), { y: offscreen, rotation: 0 }, turned);
  timeline.set(innerEls.slice(0, last), { rotationY: 180 }, turned);
  timeline.set(reverseCards, { zIndex: (index) => index + 1 }, turned);
  deal(reverseCards, backDeal, true);
  timeline.addLabel('back-fan', backFan);
  timeline.to(reverseCards, { rotation: 0, x: 0, y: 0, duration: 1.15, ease: 'power3.inOut' }, backFan + 0.4);
  timeline.addLabel('back-stack', backStack);
  timeline.set(reverseCards.slice(0, last), { autoAlpha: 0 }, backStack);

  const active = cards[0];
  const mark = active.querySelector<HTMLElement>('.stack-face--back .stack-face__mark');

  timeline.addLabel('expand', expand);
  timeline.set(active, { transformOrigin: '50% 50%' }, expand);
  timeline.to(
    active,
    {
      scale: expansionScale,
      y: () => scene.clientHeight / 2 - active.offsetTop,
      duration: 1.6,
      ease: 'power2.inOut',
    },
    expand,
  );
  if (mark) timeline.to(mark, { autoAlpha: 0, duration: 0.7 }, expand + 0.25);
  if (chrome.length) timeline.to(chrome, { autoAlpha: 0, duration: 0.5 }, expand + 0.2);
  timeline.to({}, { duration: 0.35 });

  timeline.time(timeline.duration(), true).time(0, true);

  const handWindow = { frontEnd: frontFan + 0.4, backStart: turned, backEnd: backFan + 0.4 };

  let activeHand: Hand | null = null;
  let dealtCount = 0;
  let playheadTween: gsap.core.Tween | undefined;
  let targetTime = -1;
  let pendingUpdate: ScrollTrigger | undefined;
  const arrivals = new Map<Element, gsap.core.Tween>();
  const shifts = new Map<Element, gsap.core.Tween>();

  const stopHand = () => {
    [arrivals, shifts].forEach((tweens) => {
      tweens.forEach((tween) => tween.kill());
      tweens.clear();
    });
    pendingUpdate = undefined;
  };

  const animate = (target: Element, vars: gsap.TweenVars, tweens: Map<Element, gsap.core.Tween>) => {
    tweens.get(target)?.kill();
    const tween = gsap.to(target, {
      ...vars,
      onComplete: () => {
        tweens.delete(target);
        if (arrivals.size === 0 && pendingUpdate) {
          const update = pendingUpdate;
          pendingUpdate = undefined;
          followScroll(update);
        }
      },
    });
    tweens.set(target, tween);
  };

  const updateProgress = (count: number) => {
    const activeIndex = count - 1;
    ticks.forEach((tick, index) => tick.classList.toggle('is-active', index === activeIndex));
  };

  const renderHand = (hand: Hand, count: number, immediate: boolean) => {
    const ordered = hand === 'front' ? cards : reverseCards;
    if (activeHand !== hand || immediate) {
      stopHand();
      playheadTween?.kill();
      timeline.time(hand === 'front' ? 0 : timeline.labels.turned, true);
      activeHand = hand;
      dealtCount = hand === 'front' ? 0 : 1;
      if (hand === 'front') gsap.set(cards, { autoAlpha: 0 });
      targetTime = -1;
    }

    if (count === dealtCount && !immediate) return;

    ordered.forEach((card, index) => {
      const visible = index < count;
      const wasVisible = index < dealtCount;
      const rotation = visible ? angle(index, count) : 0;
      if (immediate) {
        gsap.set(card, { y: visible ? 0 : offscreen(), autoAlpha: visible ? 1 : 0, rotation });
        return;
      }
      if (visible && !wasVisible) {
        gsap.set(card, { autoAlpha: 1 });
        animate(card, { y: 0, duration: SNAP_DURATION, ease: SNAP_EASE }, arrivals);
      } else if (!visible && wasVisible) {
        animate(card, { y: offscreen(), autoAlpha: 0, duration: SNAP_DURATION, ease: 'power3.in' }, arrivals);
      }
      if (visible || wasVisible) {
        animate(card, { rotation, duration: SHIFT_DURATION, ease: 'power3.out' }, shifts);
      }
    });

    updateProgress(count);
    dealtCount = count;
  };

  const followScroll = (trigger: ScrollTrigger, immediate = false) => {
    const scrollTime =
      trigger.scroll() <= Math.max(0, trigger.start) ? 0 : trigger.progress * timeline.duration();
    const hand: Hand | null =
      scrollTime < handWindow.frontEnd
        ? 'front'
        : scrollTime >= handWindow.backStart && scrollTime < handWindow.backEnd
          ? 'back'
          : null;

    if (!immediate && hand !== activeHand && arrivals.size > 0) {
      pendingUpdate = trigger;
      return;
    }
    pendingUpdate = undefined;

    if (hand) {
      const count =
        hand === 'front'
          ? Math.min(cards.length, Math.ceil(scrollTime / DEAL_SPACING))
          : Math.min(cards.length, 1 + Math.max(0, Math.ceil((scrollTime - backDeal) / DEAL_SPACING)));
      renderHand(hand, count, immediate);
      return;
    }

    if (!immediate && Math.abs(scrollTime - targetTime) < 0.00001) return;
    if (activeHand !== null) {
      const wasFront = activeHand === 'front';
      stopHand();
      timeline.time(wasFront ? timeline.labels['front-fan'] : timeline.labels['back-fan'], true);
      activeHand = null;
    }

    targetTime = scrollTime;
    playheadTween?.kill();
    if (immediate) {
      timeline.time(scrollTime, true);
      return;
    }

    playheadTween = gsap.to(timeline, {
      time: scrollTime,
      duration: 0.12,
      ease: 'power1.out',
      overwrite: true,
    });
  };

  const trigger = ScrollTrigger.create({
    id: 'toolkit',
    trigger: root,
    pin: scene,
    start: 'top top',
    end: () => `+=${scene.clientWidth < 700 ? 5400 : 7000}`,
    anticipatePin: 1,
    onUpdate: (self) => followScroll(self),
    onRefreshInit: () => {
      stopHand();
      playheadTween?.kill();
      timeline.time(0, true).invalidate();
      timeline.time(timeline.duration(), true).time(0, true);
      activeHand = null;
      targetTime = -1;
    },
    onRefresh: (self) => followScroll(self, true),
  });

  return () => {
    stopHand();
    playheadTween?.kill();
    trigger.kill();
    timeline.kill();
  };
}

export default function Toolkit() {
  const sectionRef = useRef<HTMLElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = sectionRef.current;
    const scene = sceneRef.current;
    if (!root || !scene) return;

    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => createDeck(root, scene), root);
    return () => media.revert();
  }, []);

  return (
    <section id='toolkit' ref={sectionRef} aria-labelledby='toolkit-heading' className='stack-section'>
      <div className='stack-scene tile' ref={sceneRef}>
        <div className='stack-head'>
          <h2 id='toolkit-heading' className='stack-heading'>
            Toolkit<span className='stack-heading__dot'>.</span>
          </h2>
          <p className='stack-subtitle'>
            <span className='stack-subtitle__item stack-subtitle__item--dev'>Developer Stack</span>
            <span className='stack-subtitle__item stack-subtitle__item--human' aria-hidden='true'>
              Human Stack
            </span>
          </p>
        </div>

        <div className='stack-stage'>
          <div className='stack-deck'>
            {stackCards.map((card) => (
              <article
                key={card.id}
                className='stack-card'
                tabIndex={0}
                aria-label={card.front.title.join(' ')}
              >
                <div className='stack-lift'>
                  <div className='stack-inner'>
                    <Face face={card.front} side='front' />
                    <Face face={card.back} side='back' />
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className='stack-ticks' aria-hidden='true'>
          {stackCards.map((card) => (
            <span key={card.id} className='stack-tick' />
          ))}
        </div>
      </div>
    </section>
  );
}