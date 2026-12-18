'use strict';

import { gsap } from 'https://cdn.jsdelivr.net/npm/gsap@3.12.5/+esm';

export function initBerries() {
  const berries = document.querySelectorAll('.berry');

  berries.forEach((berry) => {
    berry.addEventListener('mouseenter', () => {
      gsap.to(berry, {
        scale: 1.15,
        rotate: '+=8',
        duration: 0.4,
        ease: 'back.out(1.7)',
      });
    });

    berry.addEventListener('mouseleave', () => {
      gsap.to(berry, {
        scale: 1,
        rotate: '-=8',
        duration: 0.4,
        ease: 'power2.out',
      });
    });
  });
}