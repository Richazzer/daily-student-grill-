# Daily Student Grill

A platform where students sit short weekly exams, discuss questions with each other and get help from subject experts.

> **Status: early prototype.** The React frontend is built and runs on mock data. The Django backend is scaffolded (project, app and REST framework set up) but has no models or API endpoints yet.

## Features (frontend)

- **Weekly exams:** exams across subjects such as Computer Science, Mathematics and Economics.
- **Proctored exam room:** the exam runs in fullscreen, and leaving fullscreen or switching tabs ends the attempt.
- **Community:** posts and replies for discussing questions.
- **Subject experts:** profiles of experts students can learn from.
- **Student profile** and an **admin control center** for managing exams.
- **Visit tracking:** a per-session tracker for page views, ready to report to the API.

## Tech stack

| Area | Tools |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4, React Router, Axios, Lucide icons |
| Backend | Python, Django, Django REST Framework, django-cors-headers |
| Linting | Oxlint |

## Project structure

```
backend/    Django project (config/) and the grill app
frontend/   React + TypeScript app
  src/pages/      Home, Exam room, Community, Experts, Profile, Admin
  src/data/       mock exams, questions, experts and community posts
  src/services/   API client and visit tracker
```

## Run the frontend

Needs Node.js 20.19 or newer.

```bash
git clone https://github.com/Richazzer/daily-student-grill-.git
cd daily-student-grill-/frontend
npm install
npm run dev
```

The frontend reads `VITE_API_URL` for the API address (defaults to `http://127.0.0.1:8000/api`) and shows mock data until the API answers.

## Run the backend

Needs Python 3.12 or newer.

```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install django djangorestframework django-cors-headers
python manage.py migrate
python manage.py runserver
```

## Next step

Build the Django endpoints the frontend's API client already calls: `/exams/` (with questions and attempt submission), `/experts/`, `/community/` (posts and replies), `/visits/` and the `/admin-panel/` routes with token sign-in.

## Author

**Raphael Joseph (Rizz)** — AI engineer and Business Information Technology student, University of Dar es Salaam. GitHub: [@Richazzer](https://github.com/Richazzer)
