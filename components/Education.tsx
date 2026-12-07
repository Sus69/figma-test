import EducationNote from './EducationNote';
import FloralFrame from './FloralFrame';

export default function Education() {
  return (
    <section
      id='education'
      aria-labelledby='education-title'
      className='relative overflow-hidden bg-black text-paper lg:flex lg:min-h-svh lg:flex-col'
    >
      <FloralFrame />

      {/* one rectangle, mounted with the section, revealed by the records */}
      <EducationNote />

      <div className='shell relative z-10 flex flex-1 flex-col pb-28 pt-24 lg:pb-[clamp(32px,6vh,110px)] lg:pt-[clamp(56px,11vh,170px)]'>
        <div className='relative mx-auto max-w-[765px] md:mx-0 md:w-full md:max-w-none'>
          <h2
            id='education-title'
            className='text-center font-gothic text-[clamp(52px,7.8vw,112px)] leading-none max-md:text-left'
          >
            Education.
          </h2>

          <div className='relative mt-12 md:mt-0 lg:mt-auto lg:pt-[clamp(24px,5vh,56px)]'>
            <article
              data-record='bsc'
              className='group relative md:-ml-12 md:pl-[calc(clamp(64px,25.2vw,363px)-3rem)] md:max-w-[598px]'
            >
              <span className='font-mono text-[11px] leading-[18px] text-muted'>
                01
              </span>
              <span className='mt-2 block h-[3px] w-[37px] bg-accent' />
              <h3 className='mt-5 whitespace-nowrap font-gothic text-[clamp(30px,3.7vw,53px)] leading-[1.2]'>
                BSc Computer Science
              </h3>
              <p
                data-education='university'
                className='mt-2 font-serif text-[clamp(20px,1.9vw,27px)] font-bold leading-[1.26]'
              >
                Mumbai University
              </p>
              <p className='mt-4 text-[15px] leading-[25px] text-muted'>
                Expected Graduation 2027
              </p>
              <p className='mt-4 font-mono text-[10px] leading-[1.6] text-muted md:w-[392px] md:max-w-none'>
                System Architecture, Design Analysis, Technical Foundation
              </p>

            </article>

            <div className='mt-6 mb-16 h-px w-full bg-line md:ml-[calc(clamp(64px,25.2vw,363px)-3rem)] md:max-w-[598px] lg:mb-[clamp(28px,5vh,64px)]' />

            <article
              data-education='python'
              data-record='python'
              className='group relative md:-ml-12 md:pl-[calc(clamp(64px,25.2vw,363px)-3rem)] md:max-w-[598px]'
            >
              <span className='font-mono text-[11px] leading-[18px] text-muted'>
                02
              </span>
              <span className='mt-2 block h-[3px] w-[37px] bg-accent' />
              <h3 className='mt-5 font-gothic text-[clamp(28px,3.2vw,46px)] leading-[1.2]'>
                Python
              </h3>
              <p className='mt-2 font-serif text-[clamp(20px,1.9vw,27px)] font-bold leading-[1.26]'>
                RST Forum
              </p>

            </article>
          </div>
        </div>
      </div>

    </section>
  );
}