'use strict';

export function initSkills() {
  const skills = document.querySelectorAll('.skill');

  skills.forEach((skill) => {
    const bar = skill.querySelector('.skill__bar');
    if (!bar) return;

    bar.addEventListener('mouseenter', () => {
      skill.classList.toggle('is-filled');
    });
  });
}