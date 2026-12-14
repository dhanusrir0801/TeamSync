# TeamSync — Team Availability Dashboard

TeamSync is a modern SaaS team availability tracker built with **Python Flask**, **SQLite**, **HTML5**, **CSS3**, and **Vanilla JavaScript**. It lets teams monitor member availability in real time, search by name or role, filter by status, and toggle availability with server-confirmed persistence.

## Features

- **Real-Time Statistics:** Summary cards for **Total Team Members**, **Available Members**, and **Unavailable Members** update automatically whenever availability changes.
- **8 Role-Diverse Member Cards:** Includes Frontend Developer, Backend Developer, UI/UX Designer, Python Developer, Data Analyst, Project Manager, Cloud Engineer, and QA Engineer with distinct Available (green) and Unavailable (grey) visual states.
- **Server-Confirmed Toggle Switch:** Sends `PATCH /members/<id>`, prevents duplicate clicks during in-flight updates, updates UI only after confirmation, and reverts automatically on errors.
- **Search, Filter & Refresh:** Instant search across member names and roles, filter buttons (`All`, `Available`, `Unavailable`), empty-state recovery, toast notifications, and manual refresh.
- **SQLite Persistence:** Automatically initializes `teamsync.db` with 8 non-duplicated sample records and preserves updates across browser refreshes and Flask restarts.

## Technologies Used

- **Backend:** Python 3, Flask
- **Database:** SQLite3 (parameterized SQL queries)
- **Frontend:** HTML5, CSS3 (Grid, Flexbox, CSS Variables), Vanilla JavaScript (Fetch API)
- **Typography:** Google Fonts (`Plus Jakarta Sans` & `Inter`)

## Project Folder Structure

```text
TeamSync/
├── app.py
├── database.py
├── requirements.txt
├── README.md
├── teamsync.db
├── templates/
│   └── index.html
├── static/
│   ├── style.css
│   └── script.js
└── screenshots/
    └── .gitkeep