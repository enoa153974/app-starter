const openers = new WeakMap();

export function initDialog(dialog) {
    if (!dialog || openers.has(dialog)) return;
    openers.set(dialog, null);
    let startedOnBackdrop = false;
    const onBackdrop = (event) => {
        const bounds = dialog.getBoundingClientRect();
        return event.target === dialog && (event.clientX < bounds.left || event.clientX >= bounds.right
            || event.clientY < bounds.top || event.clientY >= bounds.bottom);
    };

    dialog.addEventListener('pointerdown', (event) => { startedOnBackdrop = onBackdrop(event); });
    dialog.addEventListener('click', (event) => {
        const button = event.target.closest('button');
        const action = button?.closest('[data-dialog-result]');
        if (action?.closest('[data-dialog]') === dialog && !button.disabled) {
            event.preventDefault();
            dialog.close(action.dataset.dialogResult);
        } else if (startedOnBackdrop && dialog.hasAttribute('data-dialog-backdrop') && onBackdrop(event)) {
            dialog.close('backdrop');
        }
        startedOnBackdrop = false;
    });
    dialog.addEventListener('cancel', (event) => {
        if (event.defaultPrevented) return;
        event.preventDefault();
        dialog.close('escape');
    });
    dialog.addEventListener('close', () => {
        if (dialog.open) return;
        const opener = openers.get(dialog);
        openers.set(dialog, null);
        if (opener?.isConnected && !opener.matches(':disabled, [aria-disabled="true"]')) opener.focus();
    });
}

export function openDialog(dialog, opener = dialog?.ownerDocument.activeElement) {
    if (!dialog?.isConnected || dialog.open) return;
    initDialog(dialog);
    dialog.returnValue = '';
    openers.set(dialog, opener);
    dialog.showModal();
    dialog.querySelector('[data-dialog-initial] button:not(:disabled)')?.focus();
}
