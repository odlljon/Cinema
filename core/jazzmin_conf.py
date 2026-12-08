# =====================================================================
#  CINEMA STUDIO — Jazzmin admin (django-jazzmin 4.x)
#  settings.py ichiga qo'ying yoki: from .jazzmin_settings import *
# =====================================================================

JAZZMIN_SETTINGS = {
    # ----------------------------------------------------------- BRAND
    "site_title": "Cinema Studio",
    "site_header": "Cinema Studio",
    "site_brand": "CINEMA",
    "site_logo": "img/cinema-logo.svg",
    "login_logo": "img/cinema-lockup-dark.svg",
    "login_logo_dark": "img/cinema-lockup.svg",
    "site_logo_classes": "cinema-logo",
    "site_icon": "img/cinema-favicon.png",
    "welcome_sign": "Boshqaruv markaziga xush kelibsiz",
    "copyright": "Cinema Platform",

    # ---------------------------------------------------------- SEARCH
    "search_model": ["movies.Movie", "movies.Person", "accounts.CustomUser"],
    "user_avatar": "avatar",  # CustomUser'da avatar maydoni bo'lmasa: None

    # -------------------------------------------------------- TOP MENU
    "topmenu_links": [
        {"name": "Dashboard", "url": "admin:index", "permissions": ["auth.view_user"]},
        {"model": "movies.Movie"},
        {"model": "movies.Episode"},
        {"model": "accounts.CustomUser"},
        {"name": "Saytni ochish", "url": "/", "new_window": True},
    ],

    # ------------------------------------------------------- USER MENU
    "usermenu_links": [
        {"name": "Saytni ochish", "url": "/", "new_window": True, "icon": "fas fa-arrow-up-right-from-square"},
        {"model": "accounts.CustomUser"},
    ],

    # --------------------------------------------------------- SIDEBAR
    "show_sidebar": True,
    "navigation_expanded": False,
    "hide_apps": ["token_blacklist"],
    "hide_models": [],
    "order_with_respect_to": [
        "movies",
        "movies.Movie",
        "movies.Season",
        "movies.Episode",
        "movies.Category",
        "movies.Genre",
        "movies.Country",
        "movies.Person",
        "accounts",
        "accounts.CustomUser",
        "auth",
    ],

    # ------------------------------------------------------- DASHBOARD
    "dashboard_counts": [
        "movies.Movie",
        "movies.Episode",
        "movies.Person",
        "accounts.CustomUser",
    ],

    # ----------------------------------------------------------- ICONS
    "icons": {
        "auth": "fas fa-shield-halved",
        "auth.Group": "fas fa-user-group",
        "accounts": "fas fa-id-badge",
        "accounts.CustomUser": "fas fa-user-astronaut",
        "movies": "fas fa-clapperboard",
        "movies.Movie": "fas fa-film",
        "movies.Season": "fas fa-layer-group",
        "movies.Episode": "fas fa-circle-play",
        "movies.Category": "fas fa-folder-open",
        "movies.Genre": "fas fa-masks-theater",
        "movies.Country": "fas fa-earth-americas",
        "movies.Person": "fas fa-user-tie",
    },
    "default_icon_parents": "fas fa-chevron-right",
    "default_icon_children": "fas fa-circle-dot",

    # -------------------------------------------------------------- UI
    "related_modal_active": True,
    "custom_css": "css/cinema-admin.css",
    "custom_js": "js/cinema-admin.js",
    "use_google_fonts_cdn": False,   # shriftni cinema-admin.css o'zi yuklaydi
    "show_ui_builder": False,
    "show_theme_chooser": False,     # yorug'/qorong'i almashtirgichni JS qo'shadi
    "language_chooser": False,

    # ------------------------------------------------------ CHANGE FORM
    "changeform_format": "horizontal_tabs",
    "changeform_format_overrides": {
        "accounts.customuser": "collapsible",
        "auth.group": "vertical_tabs",
    },
}


JAZZMIN_UI_TWEAKS = {
    "theme": "default",
    "default_theme_mode": "dark",

    "navbar_small_text": False,
    "footer_small_text": True,
    "body_small_text": False,
    "brand_small_text": False,

    "brand_colour": False,
    "accent": "accent-warning",
    "navbar": "navbar-dark",
    "no_navbar_border": True,
    "navbar_fixed": True,
    "footer_fixed": False,
    "actions_sticky_top": True,

    "sidebar": "sidebar-dark-warning",
    "sidebar_nav_small_text": False,
    "sidebar_nav_child_indent": True,
    "sidebar_nav_compact_style": False,
    "compact_mode": False,

    "button_classes": {
        "primary": "btn-primary",
        "secondary": "btn-secondary",
        "info": "btn-info",
        "warning": "btn-warning",
        "danger": "btn-danger",
        "success": "btn-success",
    },
}
