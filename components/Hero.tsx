export default function Hero() {
  return (
    <section id='top' className='relative overflow-hidden bg-cream pt-20 lg:flex lg:h-svh lg:min-h-[700px] lg:flex-col md:pt-24'>

      <div className='relative z-10 mx-auto w-full max-w-[1440px] px-5 pt-14 md:pl-16 md:pr-0 md:pt-[150px]'>
        <h1 className='font-gothic text-[clamp(54px,9.7vw,140px)] leading-[1.04] tracking-[-0.02em] text-ink'>
          Manaal <span className='text-crimson'>Maple.</span>
        </h1>
        <p className='mt-3 max-w-[430px] font-serif text-[clamp(19px,1.75vw,25px)] leading-[1.16] text-ink'>
          I create expressive digital experiences that stand apart and work
          beautifully.
        </p>

        <div className='mt-16 flex flex-wrap gap-4 lg:mt-[85px]'>
          <a
            href='#work'
            className='flex h-[58px] w-[199px] items-center justify-between bg-ink px-6 text-sm font-medium text-white transition-colors hover:bg-[#232323]'
          >
            <span>Explore Projects</span>
            <span aria-hidden='true' className='text-lg leading-none'>
              ↗
            </span>
          </a>
          <a
            href='#about'
            className='flex h-[59px] w-[194px] items-center justify-between border border-ink bg-white px-6 text-sm font-medium text-ink transition-colors hover:bg-ink hover:text-white'
          >
            <span>More about me</span>
            <span aria-hidden='true' className='text-lg leading-none'>
              →
            </span>
          </a>
        </div>

        <img
          src='/assets/hero-cat.svg'
          alt='A black cat sitting before a red moon in a leafy gothic frame'
          className='mx-auto mt-14 w-[82%] max-w-[420px] lg:hidden'
        />
      </div>

      <div
        aria-hidden='true'
        className='pointer-events-none absolute inset-0 mx-auto hidden max-w-[1440px] lg:block'
      >
        <img
          alt=''
          src='/assets/vine.svg'
          className='absolute bottom-[86px] left-[14px] w-[32%] max-w-[468px]'
        />
      </div>

      <div className='pointer-events-none absolute inset-x-0 bottom-0 hidden lg:block'>
        <div className='relative mx-auto flex h-[85px] w-full max-w-[1440px] items-start pl-16 pr-12'>
          <div className='h-px w-full bg-ink' />
          <img
            src='/assets/hero-cat.svg'
            alt=''
            className='pointer-events-none absolute bottom-full right-12 w-auto max-w-none'
            style={{ height: 'calc(100svh - 181px)' }}
          />
        </div>
      </div>
    </section>
  );
}
