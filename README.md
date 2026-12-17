# TeamSync – Team Availability Dashboard

**Collaborate. Connect. Stay Updated.**

TeamSync is a responsive team availability tracking web application built with Python Flask, SQLite, HTML, CSS, and Vanilla JavaScript. It helps teams monitor member availability, search team members, filter availability status, and manage availability through an interactive dashboard.

## 🚀 Live Demo

[View TeamSync Live](https://team-sync-kappa-nine.vercel.app/)

## ✨ Features

- **Team Availability Dashboard:** Displays team members and their current availability.
- **Real-Time Statistics:** Shows total team members, available members, and unavailable members.
- **Member Cards:** Displays eight team roles:
  - Frontend Developer
  - Backend Developer
  - UI/UX Designer
  - Python Developer
  - Data Analyst
  - Project Manager
  - Cloud Engineer
  - QA Engineer
- **Availability Toggle:** Update a member's availability with server confirmation.
- **Search Functionality:** Search team members by name or role.
- **Status Filters:** Filter members by All, Available, or Unavailable.
- **SQLite Database:** Stores member information and availability updates persistently.
- **Responsive Interface:** Provides a user-friendly experience across screen sizes.
- **Toast Notifications:** Displays feedback when actions are performed.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| Python 3 | Backend programming |
| Flask | Backend web framework |
| SQLite3 | Database management |
| HTML5 | Page structure |
| CSS3 | Styling and responsive layout |
| JavaScript | Interactive functionality |
| Fetch API | Frontend-backend communication |
| Google Fonts | Typography |

## 📂 Project Structure

```text
TeamSync/
│
├── app.py
├── database.py
├── requirements.txt
├── README.md
├── teamsync.db
│
├── templates/
│   └── index.html
│
├── static/
│   ├── style.css
│   └── script.js
│
└── screenshots/
    └── teamsync-home.png
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/dhanusrir0801/TeamSync.git
```

### 2. Navigate to the Project Folder

```bash
cd TeamSync
```

### 3. Create a Virtual Environment

```bash
python -m venv venv
```

### 4. Activate the Virtual Environment

For Windows:

```cmd
venv\Scripts\activate
```

### 5. Install Dependencies

```bash
pip install -r requirements.txt
```

### 6. Run the Application

```bash
python app.py
```

### 7. Open in Browser

Visit:

```text
http://127.0.0.1:5000
```

## 📸 Screenshots

![TeamSync Dashboard](screenshots/teamsync-home.png)

## 🔮 Future Enhancements

- User authentication and role-based access.
- Add and remove team members.
- Real-time updates using WebSockets.
- Team activity history.
- Email notifications for availability changes.
- Advanced team analytics.

## 👩‍💻 Author

**Dhanusri R.**

- GitHub: [dhanusrir0801](https://github.com/dhanusrir0801)
- Project Repository: [TeamSync](https://github.com/dhanusrir0801/TeamSync)

## 📄 License

This project is developed for learning and educational purposes.