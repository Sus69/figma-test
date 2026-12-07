'use client';

import { useEffect, useRef } from 'react';

const DURATION = 480;
const SETTLE = DURATION + 80;
/* once the pointer leaves, the panel sits open for a beat before it shuts —
   long enough to read the change, short enough not to lag behind the pointer */
const CLOSE_HOLD = 1000;

type Phase = 'closed' | 'opening' | 'open' | 'closing';
type Want = 'open' | 'close';

/**
 * One rectangle, mounted with the section and pinned to the same spot of the
 * viewport for as long as the page is alive. It is never created, moved or
 * resized by hover — a record only decides whether it can be seen. Moves are
 * serialised, so the current open (or close) always runs to completion.
 */
export default function EducationNote() {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const card = cardRef.current;
    const section = card?.closest('section');
    if (!card || !section) return;

    const records = Array.from(
      section.querySelectorAll<HTMLElement>('article[data-record]'),
    );
    if (!records.length) return;

    let phase: Phase = 'closed';
    let queued: Want | null = null;
    let timer = 0;
    let holdTimer = 0;
    /* true while the pointer is over the panel itself: it is decorative and
       ignores the pointer, so the region is read off its box instead */
    let overPanel = false;

    const settled = (want: Want) =>
      want === 'open'
        ? phase === 'open' || phase === 'opening'
        : phase === 'closed' || phase === 'closing';

    const drain = () => {
      if (!queued) return;
      const want = queued;
      queued = null;
      if (settled(want)) return;
      run(want === 'open');
    };

    const finish = () => {
      window.clearTimeout(timer);
      phase = phase === 'opening' ? 'open' : 'closed';
      if (phase === 'closed') card.classList.remove('is-open');
      drain();
    };

    const run = (open: boolean) => {
      phase = open ? 'opening' : 'closing';
      card.classList.toggle('is-open', open);
      window.clearTimeout(timer);
      timer = window.setTimeout(finish, SETTLE);
    };

    const request = (want: Want) => {
      if (settled(want)) {
        queued = null;
        return;
      }
      // something is in flight: let it land, then honour this request
      if (phase === 'opening' || phase === 'closing') {
        queued = want;
        return;
      }
      run(want === 'open');
    };

    const onTransitionEnd = (event: TransitionEvent) => {
      if (event.target !== card || event.propertyName !== 'clip-path') return;
      if (phase === 'opening' || phase === 'closing') finish();
    };

    const cancelHold = () => {
      window.clearTimeout(holdTimer);
      holdTimer = 0;
    };

    const scheduleClose = () => {
      cancelHold();
      holdTimer = window.setTimeout(() => {
        holdTimer = 0;
        if (overPanel) return;
        request('close');
      }, CLOSE_HOLD);
    };

    const open = (record: HTMLElement) => {
      cancelHold();
      const name = record.querySelector('h3')?.textContent?.trim();
      if (name) card.setAttribute('aria-label', name + ' — more detail');
      request('open');
    };

    const close = () => {
      // parked on the panel: it waits there instead of counting down
      if (overPanel) return;
      scheduleClose();
    };

    // the panel outlives the record: while the pointer rests on it, the hold
    // is suspended, and it only starts counting once the pointer has left.
    const onPointerMove = (event: PointerEvent) => {
      if (phase === 'closed' && !holdTimer) return;
      const box = card.getBoundingClientRect();
      const inside =
        event.clientX >= box.left &&
        event.clientX <= box.right &&
        event.clientY >= box.top &&
        event.clientY <= box.bottom;
      if (inside === overPanel) return;
      overPanel = inside;
      if (inside) cancelHold();
      else if (phase !== 'closed') scheduleClose();
    };

    const handlers = records.map((record) => {
      const enter = () => open(record);
      record.addEventListener('mouseenter', enter);
      record.addEventListener('mouseleave', close);
      record.addEventListener('focusin', enter);
      record.addEventListener('focusout', close);
      return () => {
        record.removeEventListener('mouseenter', enter);
        record.removeEventListener('mouseleave', close);
        record.removeEventListener('focusin', enter);
        record.removeEventListener('focusout', close);
      };
    });

    card.addEventListener('transitionend', onTransitionEnd);
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    return () => {
      window.clearTimeout(timer);
      cancelHold();
      card.removeEventListener('transitionend', onTransitionEnd);
      window.removeEventListener('pointermove', onPointerMove);
      for (const off of handlers) off();
    };
  }, []);

  return (
    <div
      ref={cardRef}
      role='region'
      aria-label='Record detail'
      className='edu-note'
    >
      <div className='edu-note__panel'>
        <span aria-hidden className='edu-note__rule edu-note__rule--long' />
        <span aria-hidden className='edu-note__rule edu-note__rule--short' />

        <div aria-hidden className='edu-note__lines'>
          <span className='edu-note__line' style={{ width: '100%' }} />
          <span className='edu-note__line' style={{ width: '96%' }} />
          <span className='edu-note__line' style={{ width: '73%' }} />
          <span className='edu-note__line' style={{ width: '88%' }} />
          <span className='edu-note__line' style={{ width: '54%' }} />
        </div>

        <div aria-hidden className='edu-note__foot'>
          <span className='edu-note__line' style={{ width: '100%' }} />
          <span className='edu-note__line' style={{ width: '100%' }} />
        </div>
      </div>
    </div>
  );
}