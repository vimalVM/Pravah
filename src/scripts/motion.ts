import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

let activeCtx: gsap.Context | null = null;

function initScrollAnimations(): void {
  if (activeCtx) {
    activeCtx.revert();
    activeCtx = null;
  }

  activeCtx = gsap.context(() => {
    // 1. Slim pink reading-progress line across the bottom of the header
    const progressBar = document.querySelector<HTMLElement>('[data-scroll-progress]');
    if (progressBar) {
      gsap.fromTo(
        progressBar,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: document.documentElement,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.25,
          },
        },
      );
    }

    // 2. Subtle horizontal drift on the decorative giant pink words
    document.querySelectorAll<HTMLElement>('[data-giant-word]').forEach((el) => {
      const dir = el.dataset.giantWord === 'right' ? 1 : -1;
      gsap.fromTo(
        el,
        { xPercent: dir * -6 },
        {
          xPercent: dir * 6,
          ease: 'none',
          scrollTrigger: {
            trigger: el.closest('section') ?? el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.6,
          },
        },
      );
    });

    // 3. One calm, gentle rise-and-fade reveal (plays once, never bounces or hides content)
    document
      .querySelectorAll<HTMLElement>('[data-reveal]')
      .forEach((el, index) => {
        gsap.from(el, {
          y: 20,
          opacity: 0.55,
          duration: 0.55,
          delay: (index % 4) * 0.05,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          immediateRender: false,
          scrollTrigger: {
            trigger: el,
            start: 'top 92%',
            once: true,
          },
        });
      });

    // 4. How we work: clean self-drawing pink connector lighting up steps 01 -> 04
    document.querySelectorAll<HTMLElement>('[data-process]').forEach((container) => {
      const line = container.querySelector<SVGLineElement>('[data-process-line]');
      const steps = container.querySelectorAll<HTMLElement>('[data-process-step]');

      if (line) {
        gsap.fromTo(
          line,
          { strokeDashoffset: 1 },
          {
            strokeDashoffset: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: container,
              start: 'top 80%',
              end: 'bottom 80%',
              scrub: 0.35,
            },
          },
        );
      }

      steps.forEach((step) => {
        ScrollTrigger.create({
          trigger: step,
          start: 'top 78%',
          onEnter: () => step.classList.add('is-lit'),
          onLeaveBack: () => step.classList.remove('is-lit'),
        });
      });
    });
  });

  ScrollTrigger.refresh();
}

function bootstrapMotion(): void {
  document.documentElement.classList.add('js-motion');
  initScrollAnimations();

  let resizeTimer: number | null = null;
  window.addEventListener(
    'resize',
    () => {
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        ScrollTrigger.refresh();
      }, 160);
    },
    { passive: true },
  );

  if ('fonts' in document) {
    document.fonts.ready.then(() => {
      ScrollTrigger.refresh();
    });
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrapMotion, { once: true });
} else {
  bootstrapMotion();
}
