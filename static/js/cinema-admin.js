/* =====================================================================
   CINEMA STUDIO — admin enhancements for django-jazzmin 4.x
   Vanilla JS, no dependencies. Every feature is optional and fails
   silently if the element it needs is not on the page.
   ===================================================================== */
(() => {
    "use strict";

    const $ = (sel, root = document) => root.querySelector(sel);
    const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
    const isMac = /Mac|iPhone|iPad/.test(navigator.platform);
    const root = document.documentElement;

    const store = {
        get(key) { try { return localStorage.getItem(key); } catch { return null; } },
        set(key, value) { try { localStorage.setItem(key, value); } catch { /* private mode */ } },
    };

    function toast(text, ms = 1800) {
        const el = document.createElement("div");
        el.className = "cn-toast";
        el.setAttribute("role", "status");
        el.textContent = text;
        document.body.appendChild(el);
        setTimeout(() => el.remove(), ms);
    }

    const isTyping = (el) =>
        el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));

    /* -----------------------------------------------------------------
       1. Light / dark toggle in the navbar (uses AdminLTE's "lte-theme" key)
       ----------------------------------------------------------------- */
    function initThemeToggle() {
        const nav = $(".app-header .navbar-nav.ms-auto");
        if (!nav || $(".cn-theme-toggle")) return;
        const li = document.createElement("li");
        li.className = "nav-item";
        li.innerHTML =
            '<a href="#" class="nav-link cn-theme-toggle" role="button" title="Yorug\' / qorong\'i rejim" aria-label="Rejimni almashtirish">' +
            '<i class="fas fa-moon" aria-hidden="true"></i><i class="fas fa-sun" aria-hidden="true"></i></a>';
        nav.prepend(li);
        li.firstElementChild.addEventListener("click", (e) => {
            e.preventDefault();
            const next = root.getAttribute("data-bs-theme") === "dark" ? "light" : "dark";
            root.setAttribute("data-bs-theme", next);
            root.style.colorScheme = next;
            store.set("lte-theme", next);
        });
    }

    /* -----------------------------------------------------------------
       2. Highlight the current page in the sidebar
       ----------------------------------------------------------------- */
    function initActiveSidebar() {
        const links = $$("#navigation a.nav-link[href]").filter((a) => a.getAttribute("href") !== "#");
        if (!links.length || $("#navigation a.nav-link.active")) return;
        const path = location.pathname;
        let best = null;
        let bestLen = 0;
        links.forEach((a) => {
            const href = new URL(a.href, location.origin).pathname;
            if (path.startsWith(href) && href.length > bestLen) { best = a; bestLen = href.length; }
        });
        if (best) {
            best.classList.add("active");
            const parent = best.closest(".nav-treeview")?.closest(".nav-item");
            if (parent) parent.classList.add("menu-open");
        }
    }

    /* -----------------------------------------------------------------
       2b. Sidebar: opens/closes only on the toggle button (no hover),
           app groups open and close on click and remember their state
       ----------------------------------------------------------------- */
    function initSidebarBehaviour() {
        // AdminLTE's own switch that turns off "expand on hover" for the mini sidebar
        document.body.classList.add("sidebar-without-hover");

        const menu = $("#navigation");
        if (!menu) return;
        const KEY = "cinema-open-groups";
        const groups = $$(":scope > .nav-item", menu).filter((li) => $(":scope > .nav-treeview", li));
        const nameOf = (li) => ($(":scope > .nav-link p", li)?.textContent || "").trim();

        let saved = [];
        try { saved = JSON.parse(store.get(KEY) || "[]"); } catch { saved = []; }

        groups.forEach((li) => {
            const hasActive = $(".nav-treeview a.nav-link.active", li) ||
                $$(".nav-treeview a.nav-link[href]", li).some((a) =>
                    location.pathname.startsWith(new URL(a.href, location.origin).pathname));
            if (hasActive || saved.includes(nameOf(li))) li.classList.add("menu-open");
            const link = $(":scope > .nav-link", li);
            if (link) link.setAttribute("aria-expanded", li.classList.contains("menu-open"));
        });

        const persist = () => {
            const open = groups.filter((li) => li.classList.contains("menu-open")).map(nameOf);
            store.set(KEY, JSON.stringify(open));
            groups.forEach((li) => $(":scope > .nav-link", li)?.setAttribute("aria-expanded", li.classList.contains("menu-open")));
        };
        // AdminLTE toggles .menu-open on click; save the result once its animation has started
        menu.addEventListener("click", (e) => {
            const link = e.target.closest(".nav-link[href='#']");
            if (link && link.parentElement.parentElement === menu) setTimeout(persist, 350);
        });
    }

    /* -----------------------------------------------------------------
       3. Keyboard shortcuts
          /          focus the navbar search
          Ctrl/⌘+S   save and continue editing
          Ctrl/⌘+⏎   save
          Esc        leave the focused field
       ----------------------------------------------------------------- */
    function initShortcuts() {
        const search = $(".app-header .navbar-search input[type='search']");
        if (search) {
            const hint = document.createElement("span");
            hint.className = "cn-kbd d-none d-lg-inline";
            hint.textContent = "/";
            search.after(hint);
        }

        document.addEventListener("keydown", (e) => {
            const mod = isMac ? e.metaKey : e.ctrlKey;

            if (e.key === "/" && !mod && !isTyping(document.activeElement) && search) {
                e.preventDefault();
                search.focus();
                search.select();
                return;
            }

            if (mod && (e.key === "s" || e.key === "S")) {
                const btn = $("input[name='_continue'], button[name='_continue']");
                if (btn) { e.preventDefault(); toast("Saqlanmoqda…"); btn.click(); }
                return;
            }

            if (mod && e.key === "Enter") {
                const btn = $("input[name='_save'], button[name='_save']");
                if (btn) { e.preventDefault(); btn.click(); }
                return;
            }

            if (e.key === "Escape" && isTyping(document.activeElement)) {
                document.activeElement.blur();
            }
        });
    }

    /* -----------------------------------------------------------------
       4. Auto-dismiss success / info messages
       ----------------------------------------------------------------- */
    function initAlerts() {
        $$(".app-content .alert-success, .app-content .alert-info").forEach((alert, i) => {
            setTimeout(() => {
                alert.classList.add("cn-leaving");
                setTimeout(() => alert.remove(), 260);
            }, 5000 + i * 400);
        });
    }

    /* -----------------------------------------------------------------
       5. Live preview for image uploads (posters, covers, avatars)
       ----------------------------------------------------------------- */
    function initImagePreview() {
        $$("input[type='file']").forEach((input) => {
            const accepts = (input.getAttribute("accept") || "").includes("image");
            const current = input.closest(".file-upload, p, div")?.querySelector("a[href]");
            const looksImage = (url) => /\.(png|jpe?g|webp|gif|avif|svg)(\?|$)/i.test(url || "");

            let img = null;
            const show = (src) => {
                if (!img) {
                    img = document.createElement("img");
                    img.className = "cn-preview";
                    img.alt = "";
                    input.insertAdjacentElement("afterend", img);
                }
                img.src = src;
            };

            if (current && looksImage(current.href)) show(current.href);

            input.addEventListener("change", () => {
                const file = input.files && input.files[0];
                if (!file || !(accepts || file.type.startsWith("image/"))) return;
                const url = URL.createObjectURL(file);
                show(url);
                img.onload = () => URL.revokeObjectURL(url);
            });
        });
    }

    /* -----------------------------------------------------------------
       6. Character counter for fields with maxlength
       ----------------------------------------------------------------- */
    function initCounters() {
        $$("input[maxlength]:not([type='hidden']):not([type='search']), textarea[maxlength]").forEach((field) => {
            const max = parseInt(field.getAttribute("maxlength"), 10);
            if (!max || max > 5000 || field.closest(".empty-form")) return;
            const counter = document.createElement("small");
            counter.className = "cn-counter";
            field.insertAdjacentElement("afterend", counter);
            const update = () => {
                const n = field.value.length;
                counter.textContent = `${n} / ${max}`;
                counter.classList.toggle("is-near", n >= max * 0.85 && n < max);
                counter.classList.toggle("is-full", n >= max);
            };
            field.addEventListener("input", update);
            update();
        });
    }

    /* -----------------------------------------------------------------
       7. Auto-growing textareas (descriptions, plots)
       ----------------------------------------------------------------- */
    function initAutoGrow() {
        $$("textarea").forEach((ta) => {
            const fit = () => {
                ta.style.height = "auto";
                ta.style.height = Math.min(ta.scrollHeight + 2, 640) + "px";
            };
            ta.addEventListener("input", fit);
            fit();
        });
    }

    /* -----------------------------------------------------------------
       8. Warn before leaving a change form with unsaved edits
       ----------------------------------------------------------------- */
    function initUnsavedGuard() {
        const form = $("form[id$='_form']:not(#changelist-form)");
        if (!form || !$("input[name='_save'], button[name='_save']", form)) return;
        let dirty = false;
        form.addEventListener("input", () => { dirty = true; }, { once: true });
        form.addEventListener("change", () => { dirty = true; }, { once: true });
        form.addEventListener("submit", () => { dirty = false; });
        window.addEventListener("beforeunload", (e) => {
            if (!dirty) return;
            e.preventDefault();
            e.returnValue = "";
        });
    }

    /* -----------------------------------------------------------------
       9. Clickable change-list rows (click anywhere on the row)
       ----------------------------------------------------------------- */
    function initRowLinks() {
        const table = $("#result_list");
        if (!table) return;
        table.addEventListener("click", (e) => {
            if (e.target.closest("a, input, button, select, label, textarea")) return;
            if (window.getSelection && String(window.getSelection())) return;
            const row = e.target.closest("tbody tr");
            const link = row && row.querySelector("th a[href], td a[href]");
            if (!link) return;
            if (e.metaKey || e.ctrlKey) window.open(link.href, "_blank");
            else location.href = link.href;
        });
        $$("#result_list tbody tr").forEach((tr) => {
            if (tr.querySelector("th a[href], td a[href]")) tr.style.cursor = "pointer";
        });
    }

    /* -----------------------------------------------------------------
       10. Shadow on the sticky save panel once the page scrolls
       ----------------------------------------------------------------- */
    function initStickyActions() {
        const actions = $("#jazzy-actions");
        if (!actions || !("IntersectionObserver" in window)) return;
        const sentinel = document.createElement("div");
        actions.parentElement.insertBefore(sentinel, actions);
        new IntersectionObserver(([entry]) => {
            actions.classList.toggle("cn-stuck", !entry.isIntersecting);
        }).observe(sentinel);
    }

    /* -----------------------------------------------------------------
       11. Confirm bulk delete action
       ----------------------------------------------------------------- */
    function initBulkDeleteGuard() {
        const form = $("#changelist-form");
        if (!form) return;
        form.addEventListener("submit", (e) => {
            const action = $("select[name='action']", form);
            if (!action || action.value !== "delete_selected") return;
            const count = $$("input.action-select:checked", form).length;
            if (count && !confirm(`${count} ta yozuv o'chiriladi. Davom etasizmi?`)) e.preventDefault();
        });
    }

    function init() {
        const steps = [
            initThemeToggle, initActiveSidebar, initSidebarBehaviour, initShortcuts, initAlerts, initImagePreview,
            initCounters, initAutoGrow, initUnsavedGuard, initRowLinks, initStickyActions, initBulkDeleteGuard,
        ];
        steps.forEach((step) => {
            try { step(); } catch (err) { console.warn("[cinema-admin]", step.name, err); }
        });
    }

    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
    else init();
})();
