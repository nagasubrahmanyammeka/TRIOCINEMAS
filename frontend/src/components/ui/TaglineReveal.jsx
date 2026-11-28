import React, { useEffect, useRef, useState } from 'react';

/**
 * B11 Tagline Reveal Section (Mandatory from landing-page-design skill)
 * - Minimum two lines of text.
 * - Sits mid-page as its own moment.
 * - Words start in a muted tone (25-35% opacity).
 * - As the section scrolls into view, each word transitions individually
 *   from muted tone to full text color in reading order.
 * - Base curve cubic-bezier(0.22, 1, 0.36, 1).
 * - Under prefers-reduced-motion, words show at full color immediately.
 */
export default function TaglineReveal({
  line1 = "Architectural luxury meets atomic concurrency",
  line2 = "Every premier seat reserved with zero double booking",
  subtext = "Trio Cinemas redefines the modern multiplex experience across 8 flagship locations with calibrated Christie 4K laser projection, 64 channel Dolby Atmos spatial sound, and instant row level locks."
}) {
  const containerRef = useRef(null);
  const [activeWordsCount, setActiveWordsCount] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  const lines = [line1, line2];
  const allWords = `${line1} ${line2}`.split(/\s+/).filter(Boolean);

  useEffect(() => {
    // Check user's motion preference
    if (typeof window !== 'undefined' && window.matchMedia) {
      const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      if (mq.matches) {
        setReducedMotion(true);
        setActiveWordsCount(allWords.length);
        return;
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            // Animate words one by one across the sequence
            let current = 0;
            const interval = setInterval(() => {
              current += 1;
              setActiveWordsCount(current);
              if (current >= allWords.length) {
                clearInterval(interval);
              }
            }, 65);
            // Disconnect once triggered
            observer.disconnect();
          }
        });
      },
      { threshold: 0.35 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, [allWords.length]);

  let wordIndexCounter = 0;

  return (
    <section
      ref={containerRef}
      className="tagline-reveal-section"
      aria-label="Core philosophy"
      style={{
        backgroundColor: '#181818',
        borderTop: '1px solid var(--border)',
        borderBottom: '1px solid var(--border)',
        padding: '5rem 0',
      }}
    >
      <div className="container" style={{ maxWidth: '680px', textAlign: 'center' }}>
        <span
          className="caption-3"
          style={{
            color: 'var(--primary)',
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            display: 'inline-block',
            marginBottom: '1.25rem',
          }}
        >
          The Trio Standard
        </span>

        <h2
          className="heading-3"
          style={{
            maxWidth: '680px',
            margin: '0 auto',
            lineHeight: 1.25,
            letterSpacing: '-0.02em',
          }}
        >
          {lines.map((line, lIdx) => {
            const words = line.split(/\s+/);
            return (
              <span key={lIdx} style={{ display: 'block', marginBottom: lIdx === 0 ? '0.45rem' : 0 }}>
                {words.map((word, wIdx) => {
                  const currentGlobalIdx = wordIndexCounter++;
                  const isActive = reducedMotion || currentGlobalIdx < activeWordsCount;
                  return (
                    <span
                      key={wIdx}
                      style={{
                        display: 'inline-block',
                        marginRight: '0.3em',
                        color: isActive ? '#ffffff' : 'rgba(255, 255, 255, 0.28)',
                        transition: reducedMotion
                          ? 'none'
                          : 'color 500ms cubic-bezier(0.22, 1, 0.36, 1), transform 500ms cubic-bezier(0.22, 1, 0.36, 1)',
                        transform: isActive ? 'translateY(0)' : 'translateY(2px)',
                      }}
                    >
                      {word}
                    </span>
                  );
                })}
              </span>
            );
          })}
        </h2>

        {subtext && (
          <p
            className="body-2"
            style={{
              color: 'var(--muted-foreground)',
              maxWidth: '560px',
              margin: '1.75rem auto 0',
              lineHeight: 1.6,
            }}
          >
            {subtext}
          </p>
        )}
      </div>
    </section>
  );
}
