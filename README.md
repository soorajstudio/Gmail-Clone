# Gmail-Clone

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/Vite-Frontend-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Tailwind%20CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Django-3.1.4-092E20?style=flat-square&logo=django" alt="Django" />
  <img src="https://img.shields.io/badge/Python-3.11-3776AB?style=flat-square&logo=python&logoColor=white" alt="Python" />
  <img src="https://img.shields.io/badge/SQLite-Database-003B57?style=flat-square&logo=sqlite&logoColor=white" alt="SQLite" />
  <img src="https://img.shields.io/badge/License-MIT-yellow?style=flat-square" alt="License" />
</p>

**Gmail-Clone** is a full-stack webmail application powered by a **React + Vite + Tailwind CSS** frontend and a **Django** JSON REST API backend. It delivers a modern Material 3 Gmail experience with instant folder switching, bulk selection actions, floating compose/reply modals, threaded reply history, search, and full mobile responsiveness—with zero-config auto-login.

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

- 📥 **Modern Gmail UI (React + Tailwind)** - Rounded workspace layout (`#f6f8fc`), pill-shaped Compose button, unread/read row styling, and **Primary / Promotions / Social** inbox tabs.
- ☑️ **Bulk Selection & Hover Actions** - Select all or individual emails for bulk Archive, Delete, and Mark as Read, plus quick row hover actions.
- ✉️ **Floating Compose Modal** - Bottom-right Gmail compose window with minimize, fullscreen expand, discard, and **Reply / Forward** support.
- 📂 **Complete Mailbox Management** - Switch seamlessly between **Inbox**, **Starred**, **Sent**, **Archived**, and **Trash** with toast notifications.
- 🔍 **Instant Search** - Search emails by sender name, email address, subject, or body content via Django `Q` queries.
- 📱 **Mobile Responsive** - Adapts automatically to phones with a slide-out sidebar drawer and 2-row Gmail mobile email cards.
- ⚡ **Zero-Config Auto-Login** - Opens directly into the pre-seeded inbox (`soorajms@gamil.com`) with realistic multi-turn reply threads.

---

## 🛠️ Tech Stack & Languages Used

### Languages
- **JavaScript (ES6+ / JSX)** — React components, state management, and Fetch API integration (`frontend/src/`)
- **Python 3.11** — Django views, ORM models, URL routing, and JSON APIs (`mail/`, `project3/`, `manage.py`)
- **HTML5 & CSS3 (Tailwind CSS v4)** — Responsive Gmail layout, Material 3 styling, and mobile breakpoints (`frontend/`)
- **SQL (SQLite)** — Local relational database for users and emails (`db.sqlite3`)

### Frameworks & Libraries
- **Frontend**: React, Vite, Tailwind CSS v4, Lucide Icons (`lucide-react`)
- **Backend**: Django 3.1.4, Gunicorn, WhiteNoise

---

## 📁 Project Structure

```text
Gmail-Clone/
├── docs/
│   └── screenshots/
│       ├── gmail-desktop.png
│       └── gmail-mobile.png
├── frontend/                     # React + Vite + Tailwind CSS frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── ComposeModal.jsx  # Floating compose / reply / forward modal
│   │   │   ├── EmailDetail.jsx   # Email reading pane
│   │   │   ├── EmailList.jsx     # Toolbar, tabs, bulk actions & rows
│   │   │   ├── Header.jsx        # Top bar, search & account menu
│   │   │   └── Sidebar.jsx       # Collapsible nav & mobile drawer
│   │   ├── utils/emailHelpers.js
│   │   ├── App.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js            # Vite proxy to Django (/api, /emails)
├── mail/                         # Django backend app & JSON API
│   ├── migrations/
│   ├── models.py                 # User & Email models
│   ├── urls.py                   # API routes (/api/me, /emails/*)
│   └── views.py                  # JSON endpoints & auto-login
├── project3/                     # Django project configuration
├── db.sqlite3                    # Pre-seeded SQLite database
├── manage.py
├── requirements.txt
└── README.md
```

---

## 🚀 Quick Start

### 1. Clone the repository
```bash
git clone https://github.com/soorajstudio/Gmail-Clone.git
cd Gmail-Clone
```

### 2. Start Backend (Django API)
```bash
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
# source .venv/bin/activate

pip install -r requirements.txt
python manage.py runserver
```

### 3. Start Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```

Open [http://127.0.0.1:5173](http://127.0.0.1:5173) in your browser.

---

## 📄 License

This project is licensed under the MIT License — feel free to use and customize it.

Developed with ❤️ by [Sooraj Studio](https://github.com/soorajstudio).
