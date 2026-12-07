import ContactForm from './ContactForm';

const elsewhere = [
  { label: 'GitHub', href: '#' },
  { label: 'LinkedIn', href: '#' },
  { label: 'Download CV', href: '#' },
];

export default function Contact() {
  return (
    <section id='contact' className='relative overflow-hidden bg-deep text-paper lg:flex lg:min-h-svh lg:flex-col'>
      <div className='shell relative z-10 flex flex-1 flex-col pb-20 pt-20 lg:pb-[clamp(30px,6vh,110px)] lg:pt-[clamp(26px,6vh,91px)]'>
        <h2 className='font-gothic text-[clamp(52px,7.8vw,112px)] leading-none'>
          Contact.
        </h2>

        <div className='mt-10 grid gap-16 lg:mt-[clamp(24px,4.5vh,51px)] lg:grid-cols-[568px_1fr] lg:gap-x-[39px] lg:gap-y-0'>
          <div className='flex flex-col lg:pt-[clamp(22px,5vh,79px)]'>
            <p className='max-w-[568px] font-gothic text-[clamp(40px,5.6vw,80px)] leading-[1.03]'>
              Let’s make
              <br />
              something
              <br />
              immortal.
            </p>

            <div className='mt-16 lg:mt-[clamp(20px,10vh,200px)]'>
              <p className='font-mono text-[10px] uppercase leading-[16px] tracking-[0.02em] text-muted'>
                Elsewhere
              </p>
              <nav
                aria-label='Elsewhere'
                className='mt-4 flex flex-wrap gap-7 text-sm font-medium leading-[22px]'
              >
                {elsewhere.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    data-elsewhere={item.label}
                    className='inline-flex items-center gap-1.5 transition-opacity hover:opacity-65'
                  >
                    {item.label}
                    <span aria-hidden='true'>↗</span>
                  </a>
                ))}
              </nav>
            </div>
          </div>

          <div className='lg:border-l lg:border-[#332e2e] lg:pl-12'>
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  );
}
