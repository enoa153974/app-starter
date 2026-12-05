import { initTabs } from '../assets/js/tabs.js';
import { initDialog, openDialog } from '../assets/js/ui/dialog.js';
import { initToasts } from '../assets/js/ui/toast.js';
import { renderSteps } from '../assets/js/ui/steps.js';

const demo = document.querySelector('[data-feedback-demo]');
if (demo) {
    const dialogs = new Map([...demo.querySelectorAll('[data-dialog]')].map((dialog) => [dialog.id, dialog]));
    const dialogResult = demo.querySelector('[data-demo-dialog-result]');
    const outcomes = { confirm: '確認', cancel: 'キャンセル', close: '閉じるボタン', escape: 'Escape', backdrop: '背景クリック' };
    for (const dialog of dialogs.values()) {
        initDialog(dialog);
        dialog.addEventListener('close', () => {
            dialogResult.textContent = `終了方法：${outcomes[dialog.returnValue] ?? '閉じる'}。実際の処理は行っていません。`;
        });
    }
    demo.querySelectorAll('[data-tabs]').forEach(initTabs);

    const toast = initToasts(demo.querySelector('[data-toasts]'));
    const toastLimit = demo.querySelector('[data-demo-toast-limit]');
    const messages = {
        info: '補足情報の見本です。',
        success: '操作完了の見本です。',
        warning: '警告表示の見本です。詳細はインライン通知を確認できます。',
        danger: 'エラー表示の見本です。詳細はインライン通知を確認できます。',
    };
    const steps = demo.querySelector('[data-demo-steps]');
    const stepPanels = [...steps.querySelectorAll('[data-demo-step-panel]')];
    const stepStatus = steps.querySelector('[data-demo-step-status]');
    const previous = steps.querySelector('[data-demo-step-move="-1"] button');
    const next = steps.querySelector('[data-demo-step-move="1"] button');
    const busy = demo.querySelector('[data-demo-busy]');
    const busyStatus = demo.querySelector('[data-demo-busy-status]');
    let current = 0;

    demo.addEventListener('click', (event) => {
        const button = event.target.closest('button');
        if (!button || button.disabled) return;
        const dialog = button.closest('[data-demo-dialog]');
        const notification = button.closest('[data-demo-toast]');
        const step = button.closest('[data-demo-step-move]');
        if (dialog) {
            openDialog(dialogs.get(dialog.dataset.demoDialog), button);
        } else if (notification) {
            const tone = notification.dataset.demoToast;
            const displayed = toast.show(messages[tone], { tone, returnFocus: button });
            toastLimit.textContent = displayed ? '' : '表示中の通知を閉じると、新しい通知を表示できます。';
        } else if (step) {
            const position = current + Number(step.dataset.demoStepMove);
            if (position < 0 || position >= stepPanels.length) return;
            current = position;
            for (const [index, panel] of stepPanels.entries()) panel.hidden = index !== current;
            renderSteps(steps.querySelector('[data-steps]'), [
                ...stepPanels.map((_, index) => index === current ? 'current' : index < current ? 'complete' : 'pending'),
                'unavailable',
            ]);
            previous.disabled = current === 0;
            next.disabled = current === stepPanels.length - 1;
            if (button.disabled) (button === previous ? next : previous).focus();
            stepStatus.textContent = `全${stepPanels.length}工程のうち${current + 1}番目`;
        } else if (button.closest('[data-demo-busy-toggle]')) {
            const loading = busy.getAttribute('aria-busy') === 'true';
            busy.setAttribute('aria-busy', String(!loading));
            busy.firstElementChild.hidden = loading;
            busyStatus.textContent = loading ? '読み込み表示を終了しました。' : '読み込み表示を開始しました。';
        }
    });
}
