# Gmail-Clone

<p align="center">
  <img src="https://img.shields.io/badge/Django-3.1.4-092E20?style=flat-square&logo=django" alt="Django" />
  <img src="https://img.shields.io/badge/Python-3.11-3776AB?style=flat-square&logo=python&logoColor=white" alt="Python" />
  <img src="https://img.shields.io/badge/JavaScript-ES6-F7DF1E?style=flat-square&logo=javascript&logoColor=black" alt="JavaScript" />
  <img src="https://img.shields.io/badge/Bootstrap-4.5-7952B3?style=flat-square&logo=bootstrap&logoColor=white" alt="Bootstrap" />
  <img src="https://img.shields.io/badge/SQLite-Database-003B57?style=flat-square&logo=sqlite&logoColor=white" alt="SQLite" />
  <img src="https://img.shields.io/badge/License-MIT-yellow?style=flat-square" alt="License" />
</p>

**Gmail-Clone** is a single-page webmail application built with Django, Vanilla JavaScript, and Material 3–inspired styling. It delivers a modern Gmail-style inbox experience with instant folder switching, rich-text composing, threaded reply history, search, and full mobile responsiveness—with no login barrier required out of the box.

---

## 📸 Hero Preview

<p align="center">
  <img src="docs/screenshots/gmail-desktop.png" width="100%" alt="Gmail Clone Desktop UI" />
</p>

## 🖼️ Mobile Responsive View

<p align="center">
  <img src="docs/screenshots/gmail-mobile.png" width="38%" alt="Gmail Clone Mobile UI" />
</p>

---

## ✨ Features

- 📥 **Modern Gmail UI** - Rounded workspace layout (`#f6f8fc`), pill-shaped Compose button, unread/read row styling, and **Primary / Promotions / Social** inbox tabs.
- ✉️ **Floating Compose Modal** - Bottom-right Gmail compose window with CKEditor rich-text editing, minimize/close controls, and Reply / Forward support.
- 📂 **Complete Mailbox Management** - Switch seamlessly between **Inbox**, **Starred**, **Sent**, **Archived**, and **Trash** with hover action buttons and toast notifications.
- 🔍 **Instant Search** - Search emails by sender name, email address, subject, or body content via Django `Q` queries.
- 🔄 **SPA Navigation** - Smooth client-side routing powered by the Browser History API (`pushState` / `popstate`).
- 📱 **Mobile Responsive** - Adapts automatically to phones with a slide-out sidebar drawer and 2-row Gmail mobile email cards.
- ⚡ **Zero-Config Auto-Login** - Opens directly into the pre-seeded inbox (`soorajms@gamil.com`) with realistic multi-turn reply threads.

---

## 🛠️ Tech Stack & Languages Used

### Languages
- **Python 3.11** — Backend views, ORM models, URL routing, and auto-login logic (`mail/`, `project3/`, `manage.py`)
- **JavaScript (ES6+)** — Single-page inbox rendering, Fetch API calls, History API routing, and compose modal (`mail/static/mail/inbox.js`)
- **HTML5 / Django Templates** — Semantic markup and template inheritance (`mail/templates/`)
- **CSS3** — Material 3 Gmail styling, Flexbox/Grid, and mobile responsiveness (`mail/static/mail/styles.css`)
- **SQL (SQLite)** — Local relational database for users and emails (`db.sqlite3`)

### Frameworks & Libraries
- **Backend**: Django 3.1.4, Gunicorn, WhiteNoise
- **Frontend**: Bootstrap 4.5, Material Symbols Outlined, CKEditor 5 (Balloon)

---

## 📁 Project Structure

```text
Gmail-Clone/
├── docs/
│   └── screenshots/
│       ├── gmail-desktop.png
│       └── gmail-mobile.png
├── mail/                         # Main Django application
│   ├── migrations/               # Database schema migrations
│   ├── static/mail/
│   │   ├── inbox.js              # SPA client-side logic & API calls
│   │   └── styles.css            # Gmail desktop & mobile styles
│   ├── templates/
│   │   ├── 404.html
│   │   └── mail/
│   │       ├── inbox.html        # Inbox & floating compose modal
│   │       └── layout.html       # Base Gmail shell (header, sidebar)
│   ├── admin.py
│   ├── apps.py
│   ├── models.py                 # User & Email models
│   ├── tests.py
│   ├── urls.py                   # App & API routes
│   └── views.py                  # Views & JSON endpoints
├── project3/                     # Django project configuration
│   ├── asgi.py
│   ├── settings.py
│   ├── urls.py
│   └── wsgi.py
├── db.sqlite3                    # Pre-seeded SQLite database
├── manage.py                     # Django CLI entry point
├── requirements.txt              # Python dependencies
└── README.md
```

---

## 🚀 Quick Start

### 1. Clone the repository
```bash
git clone https://github.com/soorajstudio/Gmail-Clone.git
cd Gmail-Clone
```

### 2. Create a virtual environment & install dependencies
```bash
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
# source .venv/bin/activate

pip install -r requirements.txt
```

### 3. Start the Django server
```bash
python manage.py runserver
```

Open [http://127.0.0.1:8000](http://127.0.0.1:8000) in your browser.

---

## 📄 License

This project is licensed under the MIT License — feel free to use and customize it.

Developed with ❤️ by [Sooraj Studio](https://github.com/soorajstudio).
