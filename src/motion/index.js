import React, { useRef } from 'react';
import {
  domAnimation,
  LazyMotion,
  m,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';

export const MotionProvider = ({ children }) => (
  <LazyMotion features={domAnimation}>{children}</LazyMotion>
);

const Word = ({ children, progress, range }) => {
  const opacity = useTransform(progress, range, [0.42, 1]);
  return <m.span style={{ opacity }}>{children}</m.span>;
};

// Lights a sentence up word by word as it scrolls through the screen.
export const ScrollWords = ({ children }) => {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.85', 'end 0.9'],
  });
  const words = children.split(' ');

  return (
    <p ref={ref}>
      {reduced
        ? children
        : words.map((word, index) => (
            <React.Fragment key={index}>
              <Word
                progress={scrollYProgress}
                range={[index / words.length, (index + 1) / words.length]}
              >
                {word}
              </Word>{' '}
            </React.Fragment>
          ))}
    </p>
  );
};

// A picture that scrolls slower than the page in front of it.
export const Backdrop = ({ className = '', children }) => {
  const reduced = useReducedMotion();
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 1000], [0, reduced ? 0 : 260]);
  return (
    <m.div style={{ y }} className={`absolute inset-0 ${className}`}>
      {children}
    </m.div>
  );
};
