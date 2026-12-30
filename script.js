'use strict';

// Keep navigation usable without animation or a JavaScript rendering step.
const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.nav-links');
function setMenu(open) {
    navigation.classList.toggle('active', open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.textContent = open ? 'CLOSE' : 'MENU';
}
menuButton.addEventListener('click', () => {
    setMenu(menuButton.getAttribute('aria-expanded') !== 'true');
});
navigation.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => setMenu(false));
});
document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        menuButton.focus();
    }
});
document.addEventListener('click', event => {
    if (!event.target.closest('.nav-content')) setMenu(false);
});
window.matchMedia('(min-width: 1051px)').addEventListener('change', () => setMenu(false));

// Native modal dialogs provide Escape handling and contain keyboard focus.
const returnFocus = new WeakMap();
document.querySelectorAll('[data-modal]').forEach(button => {
    button.addEventListener('click', () => {
        const dialog = document.getElementById(button.dataset.modal);
        if (!dialog || dialog.open) return;
        returnFocus.set(dialog, button);
        dialog.showModal();
        document.body.style.overflow = 'hidden';
        dialog.scrollTop = 0;
        dialog.querySelector('[data-close]').focus();
    });
});
document.querySelectorAll('dialog').forEach(dialog => {
    dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
    dialog.addEventListener('keydown', event => {
        if (event.key !== 'Tab') return;
        const focusable = [...dialog.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')]
            .filter(element => element.getClientRects().length > 0);
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    });
    let pointerStartedOutside = false;
    function outside(event) {
        const rect = dialog.getBoundingClientRect();
        return event.clientX < rect.left || event.clientX > rect.right ||
               event.clientY < rect.top || event.clientY > rect.bottom;
    }
    dialog.addEventListener('pointerdown', event => { pointerStartedOutside = outside(event); });
    dialog.addEventListener('click', event => {
        if (pointerStartedOutside && outside(event)) dialog.close();
        pointerStartedOutside = false;
    });
    dialog.addEventListener('close', () => {
        if (!document.querySelector('dialog[open]')) document.body.style.overflow = '';
        const opener = returnFocus.get(dialog);
        if (opener && !opener.closest('[hidden]')) opener.focus();
    });
});

// Filtering changes only the project cards, and announces the result count.
const projectCards = [...document.querySelectorAll('.project-card')];
const filterButtons = [...document.querySelectorAll('[data-filter]')];
filterButtons.forEach(button => {
    button.addEventListener('click', () => {
        const filter = button.dataset.filter;
        filterButtons.forEach(item => {
            const selected = item === button;
            item.classList.toggle('active', selected);
            item.setAttribute('aria-pressed', String(selected));
        });
        let visible = 0;
        projectCards.forEach(card => {
            const show = filter === 'all' || card.dataset.category.split(' ').includes(filter);
            card.hidden = !show;
            if (show) visible++;
        });
        document.getElementById('filter-status').textContent =
            `${visible} project${visible === 1 ? '' : 's'} shown.`;
    });
});

// This static site opens an email draft; it never claims a message was sent.
const contactForm = document.querySelector('.contact-form');
contactForm.addEventListener('submit', event => {
    event.preventDefault();
    if (!contactForm.reportValidity()) return;
    const data = new FormData(contactForm);
    const subject = String(data.get('subject') || 'Portfolio inquiry').trim();
    const body = `Name: ${data.get('name')}\nEmail: ${data.get('email')}\n\n${data.get('message')}`;
    const mailto = `mailto:ogegeedafe123@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    contactForm.querySelector('.form-status').textContent =
        'Your email application should open with a draft. Send it there to finish. If nothing opens, use the email link; your message is still in this form.';
    window.location.href = mailto;
});

// Current navigation state; the site remains readable if this API is unavailable.
if ('IntersectionObserver' in window) {
    const navLinks = [...navigation.querySelectorAll('a[href^="#"]')];
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            navLinks.forEach(link => {
                const active = link.hash === `#${entry.target.id}`;
                link.classList.toggle('active', active);
                if (active) link.setAttribute('aria-current', 'location');
                else link.removeAttribute('aria-current');
            });
        });
    }, { rootMargin: '-20% 0px -65% 0px' });
    document.querySelectorAll('main > section[id]').forEach(section => observer.observe(section));
}
document.getElementById('copyright-year').textContent = new Date().getFullYear();
