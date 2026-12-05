import { qs, qsa } from '../dom.js';

const initialized = new WeakSet();
const defaultStorageKey = 'app-starter:sidebar-collapsed';

function readCollapsed(storageKey, fallback = false) {
    try {
        return window.localStorage.getItem(storageKey) === 'true';
    } catch {
        return fallback;
    }
}

function saveCollapsed(storageKey, collapsed) {
    try {
        window.localStorage.setItem(storageKey, String(collapsed));
    } catch {
        // Storage can be unavailable. Keep the state for this page.
    }
}

export function initAppSidebar(root) {
    if (!root || initialized.has(root)) return;

    const sidebar = qs('[data-app-sidebar]', root);
    const workspace = qs('[data-app-workspace]', root);
    const toggle = qs('[data-app-toggle]', root);
    const close = qs('[data-app-close]', root);
    const overlay = qs('[data-app-overlay]', root);
    if (!sidebar || !workspace || !toggle || !close || !overlay) return;
    initialized.add(root);

    const storageKey = root.dataset.appSidebarStorage || defaultStorageKey;
    let collapsed = readCollapsed(storageKey);
    let drawerMode;
    let drawerOpen = false;

    function render() {
        root.toggleAttribute('data-sidebar-collapsed', !drawerMode && collapsed);
        root.toggleAttribute('data-drawer-open', drawerOpen);
        overlay.hidden = !drawerOpen;
        sidebar.inert = drawerMode && !drawerOpen;
        workspace.inert = drawerOpen;

        if (drawerOpen) {
            sidebar.setAttribute('role', 'dialog');
            sidebar.setAttribute('aria-modal', 'true');
            sidebar.setAttribute('aria-label', 'サイドメニュー');
        } else {
            sidebar.removeAttribute('role');
            sidebar.removeAttribute('aria-modal');
            sidebar.removeAttribute('aria-label');
        }

        const expanded = drawerMode ? drawerOpen : !collapsed;
        toggle.setAttribute('aria-expanded', String(expanded));
        toggle.setAttribute('aria-label', drawerMode
            ? (expanded ? 'メニューを閉じる' : 'メニューを開く')
            : (expanded ? 'サイドバーを折りたたむ' : 'サイドバーを展開する'));
    }

    function closeDrawer() {
        if (!drawerOpen) return;
        drawerOpen = false;
        render();
        toggle.focus();
    }

    function syncMode() {
        const nextMode = getComputedStyle(root).getPropertyValue('--app-sidebar-mode').trim() === 'drawer';
        if (nextMode === drawerMode) return;

        const active = document.activeElement;
        const returnFocus = drawerOpen || (nextMode && sidebar.contains(active)) || active === close;
        drawerMode = nextMode;
        drawerOpen = false;
        render();
        if (returnFocus) toggle.focus();
    }

    toggle.hidden = false;
    syncMode();

    toggle.addEventListener('click', () => {
        syncMode();
        if (drawerMode) {
            drawerOpen = true;
            render();
            close.focus();
            return;
        }
        collapsed = !collapsed;
        saveCollapsed(storageKey, collapsed);
        render();
    });

    close.addEventListener('click', closeDrawer);
    overlay.addEventListener('click', closeDrawer);
    sidebar.addEventListener('click', (event) => {
        if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        if (event.target.closest('[data-app-drawer-link]')) closeDrawer();
    });

    root.addEventListener('keydown', (event) => {
        if (!drawerOpen || event.defaultPrevented) return;
        if (event.key === 'Escape') {
            event.preventDefault();
            closeDrawer();
            return;
        }
        if (event.key !== 'Tab') return;

        const links = qsa('a[href]', sidebar).filter((link) => !link.closest('[hidden]'));
        const last = links.at(-1) || close;
        if (event.shiftKey && document.activeElement === close) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            close.focus();
        }
    });

    window.addEventListener('resize', syncMode);
    window.addEventListener('load', syncMode, { once: true });
    window.addEventListener('pageshow', (event) => {
        if (!event.persisted) return;
        collapsed = readCollapsed(storageKey, collapsed);
        syncMode();
        closeDrawer();
        render();
    });
}
