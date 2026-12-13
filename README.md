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

## 🛠️ Tech Stack

- **Backend**: Django 3.1.4, Python, SQLite (`db.sqlite3`)
- **Frontend**: Vanilla JavaScript (ES6+), HTML5, CSS3, Bootstrap 4.5, Material Symbols
- **Rich Text Editor**: CKEditor 5 (Balloon)
- **Production / Deployment**: Gunicorn, WhiteNoise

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
