import { initForm } from './form-validation.js';

export function initFormDemo(form) {
    const fields = form.querySelector('[data-form-demo-fields]');
    const status = form.querySelector('[data-form-demo-status]');
    if (!fields?.disabled || !status) return;

    form.addEventListener('submit', (event) => {
        event.preventDefault();
        status.textContent = '入力内容を確認しました。保存や送信は行っていません。';
    });
    form.addEventListener('input', () => { status.textContent = ''; });
    form.addEventListener('invalid', () => { status.textContent = ''; }, true);
    form.addEventListener('reset', (event) => {
        queueMicrotask(() => {
            if (!event.defaultPrevented) status.textContent = '入力を初期値に戻しました。';
        });
    });
    initForm(form);
    fields.disabled = false;
}
