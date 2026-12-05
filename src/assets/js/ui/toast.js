const controllers = new WeakMap();
const tones = { info: '情報', success: '成功', warning: '警告', danger: 'エラー' };

export function initToasts(root) {
    if (controllers.has(root)) return controllers.get(root);
    const list = root.querySelector('[data-toast-items]');
    const live = root.querySelector('[data-toast-live]');
    const template = root.querySelector('[data-toast-template]');
    const active = new Map();

    function show(message, { tone = 'info', duration, autoDismiss, returnFocus = root.ownerDocument.activeElement } = {}) {
        if (active.size >= 3 || !String(message ?? '').trim()) return null;
        const modal = root.ownerDocument.querySelector('dialog:modal');
        if (root.closest('[inert]') || (modal && !modal.contains(root))) return null;
        const kind = Object.hasOwn(tones, tone) ? tone : 'info';
        const item = template.content.firstElementChild.cloneNode(true);
        item.dataset.toastTone = kind;
        item.querySelector('[data-toast-kind]').textContent = tones[kind];
        item.querySelector('[data-toast-message]').textContent = message;
        const close = item.querySelector('[data-toast-dismiss] button');
        close.setAttribute('aria-label', `${tones[kind]}の通知を閉じる`);

        const spoken = root.ownerDocument.createElement('p');
        spoken.textContent = `${tones[kind]}。 ${message}`;
        let remaining = Number.isFinite(duration) && duration > 0 ? duration : 6000;
        const timed = autoDismiss ?? (kind === 'info' || kind === 'success');
        let timer;
        let started;
        let hovered = false;
        let focused = false;

        function stop() {
            if (timer === undefined) return;
            clearTimeout(timer);
            timer = undefined;
            remaining = Math.max(0, remaining - (performance.now() - started));
        }

        function remove() {
            if (!active.has(item)) return;
            stop();
            const moveFocus = item.contains(root.ownerDocument.activeElement);
            const replacement = item.nextElementSibling ?? item.previousElementSibling;
            active.delete(item);
            spoken.remove();
            item.remove();
            if (moveFocus) {
                const next = replacement?.querySelector('[data-toast-dismiss] button');
                if (next) next.focus();
                else if (returnFocus?.isConnected && !returnFocus.matches(':disabled, [aria-disabled="true"]')) returnFocus.focus();
            }
        }

        function resume() {
            if (!timed || hovered || focused || timer !== undefined || !active.has(item)) return;
            started = performance.now();
            timer = setTimeout(() => {
                timer = undefined;
                remove();
            }, remaining);
        }

        item.addEventListener('mouseenter', () => { hovered = true; stop(); });
        item.addEventListener('mouseleave', () => { hovered = false; resume(); });
        item.addEventListener('focusin', () => { focused = true; stop(); });
        item.addEventListener('focusout', (event) => {
            if (item.contains(event.relatedTarget)) return;
            focused = false;
            resume();
        });
        close.addEventListener('click', remove);
        active.set(item, remove);
        list.append(item);
        hovered = item.matches(':hover');
        live.append(spoken);
        resume();
        return remove;
    }

    function clear() {
        for (const remove of active.values()) remove();
    }

    const controller = { show, clear };
    controllers.set(root, controller);
    return controller;
}
