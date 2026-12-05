const initialized = new WeakSet();

export function initTabs(root) {
    if (!root || initialized.has(root)) return;
    const list = root.querySelector('[data-tab-list]');
    if (!list) return;
    const tabs = [...list.querySelectorAll('[data-tab]')].filter((tab) => tab.closest('[data-tabs]') === root);
    const panels = new Map([...root.querySelectorAll('[data-tab-panel]')]
        .filter((panel) => panel.closest('[data-tabs]') === root)
        .map((panel) => [panel.id, panel]));
    const enabled = tabs.filter((tab) => !tab.disabled && panels.has(tab.getAttribute('aria-controls')));
    let selected = enabled.find((tab) => tab.getAttribute('aria-selected') === 'true') ?? enabled[0];
    initialized.add(root);

    function rove(target) {
        for (const tab of tabs) tab.tabIndex = tab === target ? 0 : -1;
    }

    function select(target) {
        selected = target;
        for (const tab of tabs) {
            tab.setAttribute('aria-selected', String(tab === target));
            const panel = panels.get(tab.getAttribute('aria-controls'));
            if (panel) panel.hidden = tab !== target;
        }
        rove(target);
    }

    select(selected);
    list.addEventListener('click', (event) => {
        const tab = event.target.closest('[data-tab]');
        if (enabled.includes(tab)) select(tab);
    });
    list.addEventListener('keydown', (event) => {
        const index = enabled.indexOf(event.target);
        if (index < 0) return;
        let target;
        if (event.key === 'Home') target = enabled[0];
        else if (event.key === 'End') target = enabled.at(-1);
        else if (event.key === 'ArrowRight') target = enabled[(index + 1) % enabled.length];
        else if (event.key === 'ArrowLeft') target = enabled[(index - 1 + enabled.length) % enabled.length];
        if (!target) return;
        event.preventDefault();
        rove(target);
        target.focus();
    });
    list.addEventListener('focusout', (event) => {
        if (!list.contains(event.relatedTarget)) rove(selected);
    });
}
