const labels = { pending: '未着手', current: '現在', complete: '完了', unavailable: '操作不可' };

export function stepLabel(state) {
    return Object.hasOwn(labels, state) ? labels[state] : labels.pending;
}

export function renderSteps(root, states) {
    const items = root.querySelectorAll(':scope > [data-step]');
    for (const [index, item] of items.entries()) {
        const state = Object.hasOwn(labels, states[index]) ? states[index] : 'pending';
        item.dataset.stepState = state;
        if (state === 'current') item.setAttribute('aria-current', 'step');
        else item.removeAttribute('aria-current');
        item.querySelector('[data-step-label]').textContent = stepLabel(state);
    }
}
