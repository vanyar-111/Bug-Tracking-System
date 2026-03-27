# Professional Bug Tracking System (BTS)

This is a full-stack, end-to-end Bug Tracking System built with **Flask** (Python) for the backend and **React + Vite + TypeScript** for the frontend. 

The application utilizes a fully integrated SQLite database and RESTful API, replacing all hardcoded mock data with **real-time data** flow across Admin, Developer, and Tester workflows.

---

## 🏗️ Tech Stack

### Frontend (Client)
- **Framework:** React + Vite
- **Language:** TypeScript
- **Styling:** TailwindCSS & Custom CSS
- **Routing:** React Router DOM
- **Interactivity:** Real-time state management communicating with the backend API

### Backend (Server & API)
- **Framework:** Flask (Python)
- **Authentication:** JWT (JSON Web Tokens) for secure login sessions
- **Database:** SQLite (`database.db`) using SQLAlchemy/sqlite3
- **Security:** Role-Based Access Control (RBAC) ensuring only authorized users can perform certain actions

---

## 🚀 Features & Real-Time Data Flow
This application operates actively via a live backend, meaning **no hardcoded mock data**. All actions are persistent and real-time.

- **Authentication & Authorization:** Secure login system with distinct user roles (Admin, Developer, Tester).
- **Live Bug Reporting:** Testers can log bugs through the UI, which are instantly posted to the Flask API and saved securely in the SQLite database.
- **Dynamic Dashboards:** Developers and Admins pull real-time tickets from the database upon logging in, showing up-to-date statuses and priorities.
- **Ticket Management:** Admins and Developers can update bug statuses (e.g., from *Open* to *In Progress* or *Resolved*), with changes reflecting immediately across the system.

---

## ⚙️ Quick Start Guide

### 1. First-Time Setup
If this is your first time opening the project, you need to install the dependencies and initialize the database.

Simply double-click the **`setup.bat`** file in this folder. It will automatically:
- Install Python dependencies (`Flask`, `Flask-Cors`, `PyJWT`)
- Initialize the SQLite database and create demo users
- Install Frontend Node modules via `pnpm`

### 2. Running the Application
After setup is complete, you can start the application anytime by double-clicking the **`start.bat`** file. 

This will open two terminal windows (one for the Backend API and one for the Frontend UI). The application will automatically open in your default web browser at `http://localhost:5173`.

---

## 🔐 Default Login Credentials
All default accounts use **`password123`** as the password:

- **Admin Account**: `admin@bugtracker.com`
- **Developer Account**: `dev1@bugtracker.com` 
- **Tester Account**: `tester1@bugtracker.com`

---

## 📂 Project Structure
- `/backend`: Contains the Flask Python server, `database.db` SQLite file, authentication logic, and all active API endpoints (`app.py`).
- `/frontend`: Contains the Vite React frontend application, components, pages, and API service connectors (`api.ts`).
