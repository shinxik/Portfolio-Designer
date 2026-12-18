'use strict';

const WORKS = {
  'work-1': {
    title: 'Летучая мышь',
    desc: 'Шрифтовая композиция на основе латинских букв. Животное из шрифта.',
    img: 'images/works/bat.webp',
  },
  'work-2': {
    title: 'Плакат с цитатой',
    desc: 'Цитата Эразма Вителло. Звёзды бывают выше головы в темноте.',
    img: 'images/works/poster.webp',
  },
  'work-3': {
    title: 'Итоговая динамика',
    desc: 'Итоговая динамическая композиция за 1 курс.',
    img: 'images/works/dynamics.webp',
  },
  'work-4': {
    title: 'Русская вязь',
    desc: 'Никнейм «Шинкасик» в стиле русской вязи.',
    img: 'images/works/vyaz.webp',
  },
  'work-5': {
    title: 'Обложка книги',
    desc: 'Новелла «Даже если попадешь в историю о призраках, придется идти на работу».',
    img: 'images/works/book-cover.webp',
  },
  'work-6': {
    title: 'Алфавит',
    desc: 'Алфавит «Tilde».',
    img: 'images/works/alphabet.webp',
  },
};

export function initModal() {
  const modal = document.getElementById('work-modal');
  const title = document.getElementById('modal-title');
  const desc = modal.querySelector('.modal__desc');
  const img = modal.querySelector('.modal__img');

  if (!modal) return;

  const open = (id) => {
    const data = WORKS[id];
    if (!data) return;
    title.textContent = data.title;
    desc.textContent = data.desc;
    img.src = data.img;
    img.alt = data.title;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
  };

  const close = () => {
    modal.hidden = true;
    document.body.style.overflow = '';
  };

  document.addEventListener('click', (event) => {
    const card = event.target.closest('.work-card');
    if (card) open(card.dataset.modal);

    if (event.target.hasAttribute('data-close')) close();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !modal.hidden) close();
  });
}