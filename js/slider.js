'use strict';

export function initSlider() {
  const track = document.querySelector('.slider__track');
  const prev = document.querySelector('.slider__btn--prev');
  const next = document.querySelector('.slider__btn--next');

  if (!track || !prev || !next) return;

  const scrollAmount = () => track.clientWidth * 0.8;

  prev.addEventListener('click', () => {
    track.scrollBy({ left: -scrollAmount(), behavior: 'smooth' });
  });

  next.addEventListener('click', () => {
    track.scrollBy({ left: scrollAmount(), behavior: 'smooth' });
  });
}