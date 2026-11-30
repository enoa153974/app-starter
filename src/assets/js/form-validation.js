import { qs, qsa, toggleClass } from "./dom.js";

const initializedForms = new WeakSet();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function initForm(form) {
    if (!form || initializedForms.has(form)) return;
    initializedForms.add(form);

    form.addEventListener("submit", (event) => {
        const groups = qsa("[data-form-group]", form);

        for (const group of groups) {
            const input = qs("[data-form-control]", group);
            if (!input) continue;

            let message = "";
            if (input.required && !input.value.trim()) {
                message = "必須項目です";
            } else if (input.type === "email" && input.value && !emailPattern.test(input.value)) {
                message = "メールアドレスの形式が正しくありません";
            }

            const error = qs("[data-form-error]", group);
            if (error) error.textContent = message;
            toggleClass(group, "is-error", Boolean(message));
            if (message) {
                input.setAttribute("aria-invalid", "true");
                event.preventDefault();
            } else {
                input.removeAttribute("aria-invalid");
            }
        }
    });
}
