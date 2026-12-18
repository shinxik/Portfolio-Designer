'use strict';

export function initForm() {
  const form = document.querySelector('.contact-form');
  const field = form?.querySelector('.contact-form__field');
  const error = form?.querySelector('.contact-form__error');
  const confirmModal = document.getElementById('confirm-modal');
  const sendBtn = confirmModal?.querySelector('.confirm-modal__btn--send');
  const cancelBtn = confirmModal?.querySelector('.confirm-modal__btn--cancel');
  const closeBtn = confirmModal?.querySelector('.confirm-modal__close');
  const toast = document.getElementById('toast');

  if (!form || !field || !error || !confirmModal || !toast) return;

  const openConfirm = () => {
    confirmModal.hidden = false;
    document.body.style.overflow = 'hidden';
  };

  const closeConfirm = () => {
    confirmModal.hidden = true;
    document.body.style.overflow = '';
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const value = field.value.trim();

    if (value.length < 5) {
      error.textContent = 'Пожалуйста, напишите сообщение (минимум 5 символов).';
      field.focus();
      return;
    }

    error.textContent = '';
    openConfirm();
  });

  sendBtn?.addEventListener('click', () => {
    closeConfirm();
    form.reset();
    toast.hidden = false;
    setTimeout(() => {
      toast.hidden = true;
    }, 3000);
  });

  cancelBtn?.addEventListener('click', closeConfirm);
  closeBtn?.addEventListener('click', closeConfirm);

  confirmModal.addEventListener('click', (event) => {
    if (event.target.classList.contains('confirm-modal__overlay')) closeConfirm();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !confirmModal.hidden) closeConfirm();
  });
}