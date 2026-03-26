# Professional Bug Tracking System (BTS)

This is a full-stack Bug Tracking System built with **Flask** (Python) for the backend and **React + Vite + TailwindCSS** for the frontend.

## Prerequisites
Before running this project, ensure you have the following installed on your machine:
1. **Python 3.8+** (https://www.python.org/downloads/)
2. **Node.js** (https://nodejs.org/)
3. **pnpm** (Run `npm install -g pnpm` in your terminal after installing Node.js)

---

## 🚀 Quick Start Guide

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

## Default Login Credentials
All default accounts use **`password123`** as the password:

- **Admin Account**: `admin@bugtracker.com` 
- **Developer Account**: `dev1@bugtracker.com`
- **Tester Account**: `tester1@bugtracker.com`

---

## Project Structure
- `/backend`: Contains the Flask Python server, `database.db` SQLite file, and API routes inside `app.py`.
- `/frontend`: Contains the Vite React frontend application.
