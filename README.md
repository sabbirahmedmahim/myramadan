# 🌙 myRamadan — Your Personal Ramadan Companion

**Live Demo:** [https://myramadanbysabbir.netlify.app/](https://myramadanbysabbir.netlify.app/)

myRamadan is a lightweight web application designed to make your Ramadan journey more organized, meaningful, and productive. It combines accurate local prayer timings, daily Islamic inspiration, and a personalized Ramadan tracking system in one place.

Built with HTML, CSS, and Vanilla JavaScript, powered by Supabase for authentication and data storage.

## ✨ Features

### 🕌 Prayer & Fasting Timings
- Automatically detects the user's location using the HTML5 Geolocation API.
- Fetches local prayer times, Suhoor, and Iftar schedules using the Aladhan API.
- Displays a live countdown for the next important Ramadan milestone.
- Includes a real-time digital clock displaying Bangladesh Standard Time.

### 🔔 Smart Notifications
- Custom browser notification system for prayer and fasting milestones.
- Sends reminders 10 minutes before and exactly at scheduled times.
- Allows users to enable browser notifications.

### 📖 Daily Islamic Inspiration
- Fetches Quranic verses using the AlQuran Cloud API.
- Displays daily Ayah with translation.
- Includes a dedicated Dua & Hadith section for daily Islamic reflection.

### 📅 Personal Ramadan Tracker
- Tracks daily Ramadan activities across a 30-day cycle.
- Separate checklists for:
  - Farz Prayers
  - Sunnah Prayers
  - Nafl Prayers
- Saves individual task completion status automatically.
- Tracks daily completion and overall Ramadan progress.
- Keeps personal tracking data saved between sessions through Supabase.
- Supports multiple Ramadan cycles.

### 📊 Personal Dashboard
- Dedicated dashboard for authenticated users.
- Overview of Ramadan progress and daily activities.
- Easy navigation between the tracker, Dua & Hadith, and prayer times.
- Personal profile management.
- Update name, email, and password.

### 🔐 Authentication & Data Storage
- User registration and login using Supabase Authentication.
- Secure user-specific data storage with Supabase PostgreSQL.
- Row Level Security (RLS) policies to protect personal records.
- Each user can access and manage their own Ramadan tracking data.
- Public landing page remains accessible without login.

### 🛍️ Special Offers
- Dedicated shopping and special offers section.
- Includes categories such as:
  - Itr & Fragrance
  - Islamic Essentials
  - Ramadan Gifts
  - Ramadan Lifestyle
- Designed for future expansion.

### 🎨 User Interface & Experience
- Modern dark-themed interface with glassmorphism styling.
- Smooth CSS animations and interactive elements.
- Responsive layout for desktop and mobile devices.
- Custom animated cursor with hover and click effects.
- Larger logo-based branding.
- Consistent footer across application pages.

### 💬 Ramadan Chatbot
- Floating chatbot interface named **Ask About Ramadan**.
- Quick-prompt suggestions for common Ramadan-related topics.
- Frontend interface prepared for future AI integration.

### 📥 Downloadable Assets
- One-click download for a printable Ramadan journal PDF.

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Backend & Database | Supabase |
| Authentication | Supabase Auth |
| Database | Supabase PostgreSQL |
| Security | Row Level Security (RLS) |
| Prayer Times API | Aladhan API |
| Quran API | AlQuran Cloud API |
| Deployment | GitHub & Netlify |

### External APIs

- [Aladhan Prayer Times API](https://aladhan.com/prayer-times-api) — Prayer schedules and Ramadan timings. Configured with Method 1 (Karachi) and School 1 (Hanafi), including a +2 minute safety buffer for Dhuhr.
- [AlQuran Cloud API](https://alquran.cloud/api) — Quranic verses and translations.
- [Supabase](https://supabase.com/) — Authentication, PostgreSQL database, and persistent user data.

## 🏗️ System Architecture

The application is organized into separate modules to keep its functionality manageable and maintainable.

```mermaid
flowchart TD
    A[myRamadan Application] --> B[Public Landing Page]
    A --> C[Authentication]
    A --> D[Personal Dashboard]

    B --> E[Prayer Times & Countdown]
    B --> F[Daily Ayah]
    B --> G[Notifications]

    C --> H[Supabase Authentication]
    H --> D

    D --> I[Ramadan Tracker]
    D --> J[Dua & Hadith]
    D --> K[Prayer Times]
    D --> L[Profile Settings]
    D --> M[Special Offers]

    I --> N[Farz Tasks]
    I --> O[Sunnah Tasks]
    I --> P[Nafl Tasks]

    N --> Q[Supabase PostgreSQL]
    O --> Q
    P --> Q

    Q --> R[Row Level Security]
```

## 📁 Project Structure

```text
myRamadan/
│
├── index.html
├── auth.html
├── dashboard.html
│
├── style.css
├── main.js
├── timing.js
├── hadith.js
├── auth.js
├── dashboard.js
├── ramadan-tracker.js
├── ramadan-tasks.js
├── supabase-config.js
├── custom-cursor.js
├── chatbot.js
│
├── sw.js
│
├── logo.png
├── favicon.png
├── header-banner.png
├── ramadan-journal.pdf
│
└── supabase/
    └── schema.sql
```

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/myRamadan.git
cd myRamadan
```

### 2. Configure Supabase

- Create a project at [Supabase](https://supabase.com/).
- Run the SQL schema from `supabase/schema.sql` in the Supabase SQL Editor.
- Copy your project URL and publishable key.
- Add them to `supabase-config.js`.

### 3. Run the Application

Use a local development server such as the VS Code Live Server extension.

Open the application in your browser and create an account to access the personal dashboard.

## 🌐 Deployment

The project is deployed through **Netlify** with GitHub continuous deployment. Updates pushed to the connected GitHub repository are automatically deployed.

## 👨‍💻 Developer

**Sabbir Ahmed Mahim**

CSE Student | Frontend Developer | Competitive Programmer

- **GitHub:** [@sabbirahmedmahim](https://github.com/sabbirahmedmahim)
- **LinkedIn:** [Sabbir Ahmed Mahim](https://www.linkedin.com/in/sabbir-ahmed-mahim/)

---

*Built with care, with the intention of making every Ramadan more organized, productive, and meaningful.* 🌙
