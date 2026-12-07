'use client';

import { useState } from 'react';

const interests = ['Web design', 'Development', 'Creative direction'];

export default function ContactForm() {
  const [interest, setInterest] = useState(interests[0]);
  const [sent, setSent] = useState(false);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        setSent(true);
      }}
      className='w-full'
    >
      <p className='font-serif text-[clamp(26px,2.4vw,34px)] font-bold leading-[1.29] text-paper'>
        Summon a collaboration.
      </p>

      <fieldset className='mt-9 lg:mt-[clamp(14px,2.6vh,28px)]'>
        <legend className='font-mono text-[11px] leading-[18px] text-muted'>
          01 / I’M INTERESTED IN
        </legend>
        <div className='mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-[188fr_196fr_280fr]'>
          {interests.map((option) => (
            <label
              key={option}
              className='flex h-[46px] cursor-pointer items-center justify-center gap-2 border border-field px-4 text-[13px] font-medium leading-none text-paper transition-colors hover:border-paper has-[:checked]:border-accent has-[:checked]:bg-black'
            >
              <input
                type='radio'
                name='interest'
                value={option}
                checked={interest === option}
                onChange={() => setInterest(option)}
                className='sr-only'
              />
              {option}
              {interest === option ? (
                <span aria-hidden='true'>✓</span>
              ) : null}
            </label>
          ))}
        </div>
      </fieldset>

      <div className='mt-11 grid gap-8 sm:grid-cols-2 lg:mt-[clamp(16px,3vh,32px)]'>
        <div>
          <label
            htmlFor='contact-name'
            className='font-mono text-[11px] leading-[18px] text-muted'
          >
            02 / YOUR NAME
          </label>
          <input
            id='contact-name'
            name='name'
            type='text'
            placeholder='Your name'
            autoComplete='name'
            required
            className='mt-1 w-full border-b border-field bg-transparent pb-3 pt-3 font-serif text-[clamp(20px,1.7vw,24px)] font-bold leading-[1.3] text-paper placeholder:text-muted focus:border-paper focus:outline-none'
          />
        </div>
        <div>
          <label
            htmlFor='contact-email'
            className='font-mono text-[11px] leading-[18px] text-muted'
          >
            03 / YOUR EMAIL
          </label>
          <input
            id='contact-email'
            name='email'
            type='email'
            placeholder='you@example.com'
            autoComplete='email'
            required
            className='mt-1 w-full border-b border-field bg-transparent pb-3 pt-3 font-serif text-[clamp(20px,1.7vw,24px)] font-bold leading-[1.3] text-paper placeholder:text-muted focus:border-paper focus:outline-none'
          />
        </div>
      </div>

      <div className='mt-10 lg:mt-[clamp(16px,3vh,32px)]'>
        <label
          htmlFor='contact-brief'
          className='font-mono text-[11px] leading-[18px] text-muted'
        >
          04 / TELL ME ABOUT YOUR PROJECT
        </label>
        <textarea
          id='contact-brief'
          name='brief'
          placeholder='Your idea, your goals, or your wildest ambition…'
          className='mt-4 h-[132px] w-full resize-none lg:h-[clamp(84px,12.5vh,132px)] border border-field bg-transparent p-5 font-sans text-sm leading-[23px] text-paper placeholder:text-muted focus:border-paper focus:outline-none'
        />
      </div>

      <div className='mt-9 flex flex-col items-start gap-6 lg:mt-[clamp(14px,2.6vh,28px)] sm:flex-row sm:gap-8'>
        <button
          type='submit'
          disabled={sent}
          className='flex h-14 w-full items-center justify-between bg-black px-5 text-sm font-medium text-paper transition-colors hover:bg-accent disabled:cursor-default disabled:bg-[#2c1c1c] sm:w-[244px]'
        >
          <span>{sent ? 'Message sent' : 'Send message'}</span>
          <span aria-hidden='true'>↗</span>
        </button>
        <p
          aria-live='polite'
          className='text-[13px] leading-[22px] text-muted sm:pt-1.5'
        >
          {sent ? (
            'Noted — I’ll be in touch shortly.'
          ) : (
            <>
              No incantations required.
              <br />
              Just a good conversation.
            </>
          )}
        </p>
      </div>
    </form>
  );
}
