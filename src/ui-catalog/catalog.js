import { initFeedback } from './feedback.js';
import { initReference } from './reference.js';
import { initRecordLists } from '../assets/js/pages/records.js';
import { initFormDemo } from '../assets/js/form-demo.js';
import '../assets/scss/pages/_ui-catalog.scss';

initReference(document.querySelector('[data-catalog]'));
initFeedback(document.querySelector('[data-feedback-demo]'));

const catalog = document.querySelector('[data-ui-catalog]');
const feedback = catalog.querySelector('[data-ui-demo-feedback]');
const loadingExample = catalog.querySelector('[data-ui-demo-action="loading-target"]');

catalog.addEventListener('click', (event) => {
    const button = event.target.closest('[data-ui-demo-action]');
    if (!button || button.disabled) return;

    if (button.dataset.uiDemoAction === 'toggle-loading') {
        const loading = loadingExample.getAttribute('aria-busy') !== 'true';
        loadingExample.disabled = loading;
        loadingExample.setAttribute('aria-busy', String(loading));
        feedback.textContent = loading ? '処理中の見本に切り替えました。' : '通常の見本に戻しました。';
        return;
    }

    feedback.textContent = button.dataset.uiDemoAction === 'reset'
        ? '操作結果を消去しました。'
        : `「${button.querySelector('[data-ui-button-label]')?.textContent.trim() || button.getAttribute('aria-label')}」を実行しました。`;
});

document.querySelectorAll('[data-form-demo]').forEach(initFormDemo);
initRecordLists();
