'use client';;
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { TransitionLink } from '@/components/transition-link';
import { useInitialLoading } from '@/components/transition-provider';
import { SlideButton } from './ui/slide-button';
import WarpTextBlock from './WarpTextBlock';

export default function HeroText() {
  const containerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<gsap.core.Tween | null>(null);
  const initialLoading = useInitialLoading();

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const el = containerRef.current;
    const inner = innerRef.current;
    if (!el || !inner) return;

    const trigger = document.querySelector('[data-hero-trigger]');

    // perspective on the parent so children rotation has real depth
    gsap.set(el, { perspective: 300 });

    // Blur + fade the hero in — created paused, played once the initial
    // loading screen has wiped away (see the [initialLoading] effect below)
    // so it isn't spent behind the cover.
    const introTween = gsap.fromTo(
      inner,
      { autoAlpha: 0, filter: 'blur(24px)' },
      // First of the staggered intros: text 0s, header slides in from top +0.5s,
      // project stack rises from the bottom +1s.
      { autoAlpha: 1, filter: 'blur(0px)', duration: 1.2, ease: 'power2.out', delay: 0, paused: true }
    );
    introRef.current = introTween;

    const loopTween = gsap.to(inner, {
      scale: 1,
      duration: 1.8,
      ease: 'power1.inOut',
      yoyo: true,
      repeat: -1,
    });

    const xTo = gsap.quickTo(inner, 'x', { duration: 0.8, ease: 'power3.out' });
    const yTo = gsap.quickTo(inner, 'y', { duration: 0.8, ease: 'power3.out' });
    const rotYTo = gsap.quickTo(inner, 'rotateY', { duration: 0.8, ease: 'power3.out' });
    const rotXTo = gsap.quickTo(inner, 'rotateX', { duration: 0.8, ease: 'power3.out' });

    const handleMouseMove = (e: MouseEvent) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      xTo(nx * 40);
      yTo(ny * 20);
      rotYTo(nx * 35);
      rotXTo(-ny * 25);
    };

    window.addEventListener('mousemove', handleMouseMove);

    gsap.to(el, {
      scale: 3,
      opacity: 0,
      ease: 'none',
      scrollTrigger: {
        trigger,
        start: 'top top',
        end: '20% top',
        scrub: 0.5,
        onEnter: () => loopTween.pause(),
        onLeaveBack: () => loopTween.resume(),
      },
    });

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      introTween.kill();
      introRef.current = null;
      loopTween.kill();
      ScrollTrigger.getAll().forEach(t => {
        if (t.vars.trigger === trigger) t.kill();
      });
    };
  }, []);

  // Kick off the blur-in the moment the loading screen is gone. On a
  // client-side nav back to the homepage there's no loader, so this is
  // already false on mount and the intro plays right away.
  useEffect(() => {
    if (!initialLoading) introRef.current?.play();
  }, [initialLoading]);

  return (
    <div
      ref={containerRef}
      className="z-99999 flex flex-col justify-center items-center absolute top-0 left-0 w-full h-screen text-center will-change-transform"
      style={{ transformStyle: 'preserve-3d' }}
    >

      <div
        ref={innerRef}
        className="flex flex-col items-center gap-2 will-change-transform w-full"
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* The hero sits directly on the animated gradient, whose bright band
            is only ~3:1 against white. The shadow buys back the contrast the
            gradient takes away, and the tagline is a <p>, not an <h4> — it's
            a subtitle, not the next level of the document outline. */}

        {/* Each height tracks the font it has to hold: stacked is 2 lines x
            0.9 line-height / 0.78 against the same vw as the font, wide is one
            line against vh so short widescreens don't hand the hero a band of
            empty canvas. The bleed adds canvas above and below (negative
            margins keep the layout) so the lens has the headroom it has in the
            React Bits demo. The fontSize caps (11.25vh / 9.5vw) hold the type at
            the size those bands used to fit it to, so the bleed only adds room
            and doesn't make the text bigger.

            Keyed on the loader so the warp's intro reveal plays as the cover
            wipes away instead of behind it. */}
        <WarpTextBlock
          key={initialLoading ? 'loading' : 'ready'}
          text="Building Scalable Software"
          stackedText={'Building Scalable\nSoftware'}
          height="clamp(1rem, 13vh, 9rem)"
          stackedHeight="clamp(5.5rem, 22vw, 16.7rem)"
          bleed="clamp(2rem, 7vh, 5rem)"
          stackedBleed="clamp(1.5rem, 8vw, 3.5rem)"
          color="#f8f5ff"
          fontSize="min(clamp(2.25rem, 12vw, 7.25rem), 11.25vh, 9.5vw)"
          fontWeight={600}
          letterSpacing="-0.06em"
          lineHeight={0.9}
        />

        {/* Reads as one sentence continuing out of the headline above, so the
            lowercase start and the missing period are deliberate: the thought
            closes on "end to end", not here. */}
        <p className="relative -mt-4 text-lg! sm:text-xl! text-white/50 [text-shadow:0_2px_16px_rgba(0,0,0,0.65)] font-mono">
          That Actually Clean, Functional and Maintainable from End to End
        </p>

        <div className="relative flex gap-4 mt-4">
          <SlideButton
            icon={false}
            onClick={() => {
              const el = document.getElementById('contact');
              if (el) {
                const top = el.getBoundingClientRect().top + document.documentElement.scrollTop;
                window.dispatchEvent(new CustomEvent('smooth-scroll-to', { detail: { top } }));
              }
            }}
          >
            Contact
          </SlideButton>
          <TransitionLink href="/projects" className="flex flex-col items-center gap-4">
            <SlideButton icon={false}>Projects</SlideButton>
          </TransitionLink>
        </div>
      </div>
    </div>
  );
}
