'use strict';

import { initSkills } from './skills.js';
import { initSlider } from './slider.js';
import { initModal } from './modal.js';
import { initForm } from './form.js';

document.addEventListener('DOMContentLoaded', () => {
  initSkills();
  initSlider();
  initModal();
  initForm();
});