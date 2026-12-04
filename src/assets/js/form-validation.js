import { qsa } from './dom.js';

const forms = new WeakSet();
const groupSelector = '[data-form-group]';
const controlSelector = '[data-form-control]';
const errorSelector = '[data-form-error]';

export function setFieldError(group, message = '') {
    const errorId = group.id.replace(/-field$/, '-error');
    let error = group.querySelector(errorSelector);

    if (message) {
        if (!error) {
            error = group.ownerDocument.createElement('p');
            error.className = 'c-form__error';
            error.id = errorId;
            error.dataset.formError = '';
            group.append(error);
        }
        error.textContent = message;
    } else {
        error?.remove();
    }

    for (const control of qsa(controlSelector, group)) {
        const references = new Set((control.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean));
        const hadError = references.delete(errorId);
        if (message && !control.matches(':disabled')) {
            references.add(errorId);
            control.setAttribute('aria-invalid', 'true');
        } else if (hadError) {
            control.removeAttribute('aria-invalid');
        }

        if (references.size) control.setAttribute('aria-describedby', [...references].join(' '));
        else control.removeAttribute('aria-describedby');
    }
}

export function refreshFieldValidation(control) {
    const group = control.closest(groupSelector);
    if (!group) return;

    const invalid = qsa(controlSelector, group).find((field) => field.willValidate && !field.validity.valid);
    setFieldError(group, invalid?.validationMessage);
}

export function initForm(form) {
    if (!form || forms.has(form)) return;
    forms.add(form);
    let firstInvalid;
    const announcement = form.ownerDocument.createElement('p');
    announcement.className = 'u-visually-hidden';
    announcement.setAttribute('aria-live', 'polite');
    form.append(announcement);

    form.addEventListener('invalid', (event) => {
        const control = event.target;
        const group = control.closest(groupSelector);
        if (control.form !== form || !control.matches(controlSelector) || !group) return;
        event.preventDefault();

        if (!firstInvalid) {
            firstInvalid = control;
            announcement.textContent = '';
            // Keep one focus decision across the browser's series of invalid events.
            setTimeout(() => {
                const target = firstInvalid;
                firstInvalid = undefined;
                if (target?.form !== form || !target.willValidate || target.validity.valid) return;
                if (form.ownerDocument.activeElement === target) announcement.textContent = target.validationMessage;
                else target.focus();
            }, 0);
        }

        // Native radio validation can report more than one member of one group.
        if (group.querySelector(errorSelector)?.textContent !== control.validationMessage) {
            setFieldError(group, control.validationMessage);
        }
    }, true);

    function refreshVisibleError(event) {
        const control = event.target;
        if (control.form === form && control.matches(controlSelector)
            && control.closest(groupSelector)?.querySelector(errorSelector)) {
            announcement.textContent = '';
            refreshFieldValidation(control);
        }
    }
    form.addEventListener('input', refreshVisibleError);
    form.addEventListener('change', refreshVisibleError);

    form.addEventListener('reset', (event) => {
        setTimeout(() => {
            if (event.defaultPrevented) return;
            firstInvalid = undefined;
            announcement.textContent = '';
            for (const control of qsa(controlSelector, form)) control.setCustomValidity('');
            for (const group of qsa(groupSelector, form)) {
                if (group.querySelector(errorSelector)) setFieldError(group);
            }
        }, 0);
    });
}
