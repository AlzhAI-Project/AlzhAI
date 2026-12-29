(() => {
    const header = document.querySelector('.site-header');
    const toggle = header.querySelector('.menu-toggle');
    const menu = document.getElementById('primary-menu');
    const mobile = window.matchMedia('(max-width: 860px)');

    // Keep links to the original MRI sections working after the page split.
    if (document.querySelector('.overview')) {
        function resolveLegacyLink() {
            const target = location.hash === '#scan-note' ? '#evidence' : location.hash;
            if (['#research', '#evidence', '#benchmark-title'].includes(target)) {
                location.replace('mri-assessment.html' + target);
            }
        }
        resolveLegacyLink();
        window.addEventListener('hashchange', resolveLegacyLink);
    }

    // Enhance the original privacy page navigation without editing the policy file.
    if (document.querySelector('.legal')) {
        const vision = menu.querySelector('[href="index.html#vision"]');
        const technology = menu.querySelector('[href="index.html#technology"]');
        vision.outerHTML = `<details class="technology-nav">
            <summary>Our Technology</summary>
            <div class="technology-links">
                <a href="clinical-assessment.html">Clinical Assessment</a>
                <a href="mri-assessment.html">MRI-Enhanced Assessment</a>
            </div>
        </details>`;
        technology.href = 'index.html#applications';
        technology.textContent = 'Applications';
        menu.querySelector('[href="index.html#team"]').textContent = 'Our Team';
    }

    const dropdown = menu.querySelector('.technology-nav');
    const summary = dropdown.querySelector('summary');
    const links = Array.from(dropdown.querySelectorAll('a'));
    let hoverTimer;
    let openedByHover = false;

    function closeDropdown() {
        clearTimeout(hoverTimer);
        openedByHover = false;
        dropdown.open = false;
    }

    dropdown.addEventListener('pointerenter', event => {
        if (mobile.matches || event.pointerType !== 'mouse') return;
        clearTimeout(hoverTimer);
        if (!dropdown.open) {
            hoverTimer = setTimeout(() => {
                openedByHover = true;
                dropdown.open = true;
            }, 100);
        }
    });
    dropdown.addEventListener('pointerleave', event => {
        if (event.pointerType !== 'mouse') return;
        clearTimeout(hoverTimer);
        if (openedByHover) {
            hoverTimer = setTimeout(() => {
                if (!dropdown.querySelector(':focus-visible')) closeDropdown();
            }, 250);
        }
    });
    summary.addEventListener('click', event => {
        clearTimeout(hoverTimer);
        // A click after hovering keeps the menu open until the next click or Escape.
        if (openedByHover && event.detail > 0) event.preventDefault();
        openedByHover = false;
    });

    document.querySelectorAll('.button, .nav-contact').forEach(button => {
        if (button.classList.contains('nav-contact')) {
            // Reveal dark lettering and the teal background together at the fill edge.
            const fill = document.createElement('span');
            fill.className = 'button-fill';
            fill.setAttribute('aria-hidden', 'true');
            fill.append(...Array.from(button.childNodes, node => node.cloneNode(true)));
            button.append(fill);
        }

        button.addEventListener('pointerenter', event => {
            if (event.pointerType === 'touch') return;
            const rect = button.getBoundingClientRect();
            const x = event.clientX - rect.left;
            const y = event.clientY - rect.top;
            const radius = Math.hypot(Math.max(x, rect.width - x), Math.max(y, rect.height - y));
            button.style.setProperty('--drop-x', x + 'px');
            button.style.setProperty('--drop-y', y + 'px');
            button.style.setProperty('--radius-fill', Math.ceil(radius) + 'px');
        });
    });

    function setMenu(open) {
        toggle.setAttribute('aria-expanded', String(open));
        toggle.textContent = open ? 'Close' : 'Menu';
        if (!open) closeDropdown();
        menu.classList.toggle('is-open', open);
    }

    header.classList.add('has-menu-toggle');
    toggle.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
    document.addEventListener('keydown', event => {
        if (dropdown.contains(event.target) && ['ArrowDown', 'ArrowUp'].includes(event.key)) {
            event.preventDefault();
            clearTimeout(hoverTimer);
            openedByHover = false;
            dropdown.open = true;
            const index = links.indexOf(event.target);
            const next = event.key === 'ArrowDown' ? index + 1 : (index < 0 ? -1 : index - 1);
            links[(next + links.length) % links.length].focus();
        }
        if (event.key !== 'Escape') return;
        if (dropdown.open || openedByHover) {
            closeDropdown();
            if (dropdown.contains(event.target)) summary.focus();
        } else if (menu.classList.contains('is-open')) {
            setMenu(false);
            toggle.focus();
        }
    });
    document.addEventListener('click', event => {
        if (!dropdown.contains(event.target)) closeDropdown();
        if (!header.contains(event.target) || event.target.closest('a')) setMenu(false);
    });
    document.addEventListener('focusin', event => {
        // A tap moves focus before click. Keep the mobile link under the finger until activation.
        if (!dropdown.contains(event.target) && event.target.matches(':focus-visible')) closeDropdown();
        if (!header.contains(event.target)) setMenu(false);
    });
    mobile.addEventListener('change', () => setMenu(false));
})();
