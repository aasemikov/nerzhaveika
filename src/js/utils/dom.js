export const $ = (selector, context = document) =>
    context.querySelector(selector);

export const $$ = (selector, context = document) =>
    Array.from(context.querySelectorAll(selector));

export const on = (target, type, handler, options) => {
    if (!target) return;
    target.addEventListener(type, handler, options);
};

export const ready = (callback) => {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', callback);
    } else {
        callback();
    }
};