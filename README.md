<div align="center">

<img src="frontend/public/images/logo.png" alt="GEHU Bhimtal Logo" width="120" />

# 🎓 CampusOne — GEHU Bhimtal Campus Portal (UAMS)

**A full-stack University Academic & Campus Event Management System built for Graphic Era Hill University, Bhimtal Campus — featuring role-based portals, campus event showcases, 10-point CGPA analytics, fee clearance, attendance management, and a 3NF/BCNF MySQL 8 database with triggers, stored procedures, views, and audit trails.**

[![MySQL](https://img.shields.io/badge/MySQL-8.0%2B-4479A1?style=for-the-badge&logo=mysql&logoColor=white)](https://dev.mysql.com/doc/refman/8.0/en/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.1.0-6DB33F?style=for-the-badge&logo=spring-boot&logoColor=white)](https://spring.io/projects/spring-boot)
[![Java](https://img.shields.io/badge/Java-21-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)](https://openjdk.org/projects/jdk/21/)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5.3-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](LICENSE)

[Features](#-key-features) • [Screenshots](#-screenshots) • [Tech Stack](#-tech-stack) • [Architecture](#-architecture) • [Database](#-database-design) • [Installation](#-installation) • [API](#-api-overview) • [Team](#-team)

</div>

---

## 🏔️ Graphic Era Hill University, Bhimtal Campus

This repository powers the **GEHU Bhimtal Campus** academic and campus-event portal (**CampusOne / UAMS**):

- **Institution:** Graphic Era Hill University, Bhimtal Campus
- **Address:** Sattal Road, Nagri Gaon, Bhimtal, Nainital, Uttarakhand – 263136, India
- **Contact:** `05942-270006` | [www.gehu.ac.in](https://gehu.ac.in)
- **Course Context:** Database Management Systems (`TCS 503`) — B.Tech CSE (Semester V)

Campus branding and contact configuration live in [`frontend/src/utils/university.js`](frontend/src/utils/university.js), campus events (such as **GRAFEST 2026**, **Annual Convocation**, **GEHU 24-Hour Hackathon**, **Freshers' Welcome**, **Annual Sports Meet**, and **Campus Placement Drive**) are configured in [`frontend/src/utils/events.js`](frontend/src/utils/events.js), and media assets are stored in [`frontend/public/images/`](frontend/public/images/).

---

## 📑 Table of Contents

- [🌟 Overview](#-overview)
- [✨ Key Features](#-key-features)
- [🖼️ Screenshots](#-screenshots)
- [🧰 Tech Stack](#-tech-stack)
- [🏗️ Architecture](#-architecture)
- [🗄️ Database Design](#-database-design)
- [🚀 Installation](#-installation)
- [▶️ Usage & Demo Logins](#-usage--demo-logins)
- [📂 Project Structure](#-project-structure)
- [🔌 API Overview](#-api-overview)
- [🛠️ Troubleshooting](#-troubleshooting)
- [📜 License](#-license)
- [👥 Team](#-team)
- [🙏 Acknowledgements](#-acknowledgements)

---

## 🌟 Overview

**CampusOne (UAMS)** digitizes academic workflows and campus event discovery for **Graphic Era Hill University, Bhimtal Campus**. It supports four institutional roles — **Admin**, **Registrar**, **Faculty**, and **Student** — each with dedicated dashboards, analytics, and JWT-secured permission boundaries.

Rather than treating the database as passive storage, core university invariants are enforced directly in **MySQL 8.0 (InnoDB)** alongside **Spring Boot** transactional boundaries:
- **Normalized 30-Table Schema (3NF / BCNF)** eliminating insertion, update, and deletion anomalies.
- **Automated Business Rules** via **6 database triggers**, **3 stored procedures**, and **7 analytical views**.
- **Concurrency & ACID Safety** via InnoDB Multi-Version Concurrency Control (MVCC), row-level locking, composite unique constraints, and Spring `@Transactional` boundaries.
- **10-Point GEHU Grading Scale** (`O`, `A+`, `A`, `B+`, `B`, `C`, `P`, `F`) automatically computing semester GPA and cumulative CGPA.

---

## ✨ Key Features

### 🏛️ Campus Event Showcase & Authentication
- 📅 Interactive **Upcoming & Past Campus Events** carousel on the portal landing page (*GRAFEST 2026*, *Annual Convocation*, *GEHU 24-Hour Hackathon*, *Freshers' Welcome*, *Annual Sports Meet*, *Campus Placement Drive*)
- 🔐 **JWT Authentication + BCrypt Password Hashing** with login by institutional email, Student ID, Registration No, or Faculty Employee ID
- 🆕 **Student Self-Registration (`Create Account`)** automatically provisioning a `STUDENT` account, Student ID, and Registration No

### 👨‍🎓 For Students
- 📊 **Academic Dashboard** displaying live **10.0-scale CGPA**, enrolled course count, overall attendance %, fee clearance status, and semester-wise GPA chart
- 📚 **Course Registration** gated by semester registration clearance
- 📝 **Attendance Tracker** (course-wise percentage and session history)
- 🏆 **Live & Final Results** and **Transcript / Certificate Requests**
- 💸 **Fee Ledger** (`PAID`, `PARTIAL`, `UNPAID` status in INR) and **Financial Aid** applications
- 🎓 **Convocation Applications**, **Approval Workflows**, **Teaching Evaluations**, and **Notice Board**

### 👨‍🏫 For Faculty
- 🗂️ **Faculty Dashboard** with active term (*Fall 2026*), assigned courses, total students, pending results, and dynamic **Today's Classes** schedule
- 📋 **Attendance Marking** per course offering & date, including editing past attendance records with an *"Editing Past Record"* indicator
- ⚠️ **Shortage Alerts (`< 75%`)** identifying students below the university attendance threshold
- 🧪 **Exam & Marks Entry** and single-action result publication
- 👥 **My Advisees** & **Student Approval Requests**

### 🛡️ For Admin & Registrar
- 🏫 **Academic Setup:** Manage Departments, Programs, Batches, Sections, Semesters, Academic Calendars, Courses, and Course Offerings
- 👥 **User Management:** Full management of Students, Faculty, and Registrars
- 💰 **Batch & Student Fee Management** and collection summaries
- 📈 **Analytics & Database Views:** Live dashboards powered by MySQL analytical views (course pass percentages, attendance shortages, fee collection summaries)
- 🔍 **Audit Log Trail:** Tamper-evident history of updates to `results`, `fees`, and `students`
- 📢 **Notices, Document Requests, Convocation & Financial Aid** administration

---

## 🖼️ Screenshots

### 🔐 Campus Events & Login Portal
![CampusOne Login and Events Portal](screenshots/login-portal.jpg)

### 🎓 Student Dashboard (GEHU Bhimtal)
![Student Dashboard](screenshots/student-dashboard.jpg)

### 🛡️ Admin Dashboard (GEHU Bhimtal)
![Admin Dashboard](screenshots/admin-dashboard.jpg)

---

## 🧰 Tech Stack

### Frontend
| Layer | Technology |
| :--- | :--- |
| Framework | **React 18.3** + **Vite 5.3** |
| Routing | **React Router DOM 6.23** |
| State Management | **Zustand 4.5** |
| Styling | **Tailwind CSS 3.4** |
| Animations | **Framer Motion 11** |
| Forms | **React Hook Form 7** |
| Charts | **Recharts 2.12** |
| Icons & Toasts | **Lucide React**, **React Hot Toast** |
| HTTP Client | **Axios 1.7** |

### Backend
| Layer | Technology |
| :--- | :--- |
| Language | **Java 21 (LTS)** |
| Framework | **Spring Boot 4.1.0** |
| Persistence | **Spring Data JPA** (Hibernate) |
| Security | **Spring Security + JWT (`jjwt 0.12.6`)** |
| Validation & Mail | **Jakarta Bean Validation**, **Spring Boot Starter Mail** |
| DB Driver & Build | **MySQL Connector/J**, **Maven Wrapper (`mvnw` / `mvnw.cmd`)**, **Lombok** |

### Database
| Layer | Specification |
| :--- | :--- |
| RDBMS & Engine | **MySQL 8.0+** (**InnoDB** for ACID & row-level locking) |
| Normalization | **3NF / BCNF** across **30 relational tables** |
| Programmable Objects | **6 Triggers**, **3 Stored Procedures**, **7 Views** |

---

## 🏗️ Architecture

```
┌──────────────────────────────────────────────────────────────────────┐
│                   Presentation Layer (React 18 + Vite)               │
│   Campus Events Portal │ Student Portal │ Faculty │ Admin/Registrar  │
│            (Zustand • React Router • Tailwind CSS • Axios)           │
└──────────────────────────────────┬───────────────────────────────────┘
                                   │ REST API + JWT (Bearer Token)
                                   ▼
┌──────────────────────────────────────────────────────────────────────┐
│                Application Layer (Spring Boot 4.1 / Java 21)         │
│   Spring Security (JWT) │ Controllers │ @Transactional Services │ JPA│
└──────────────────────────────────┬───────────────────────────────────┘
                                   │ JDBC (HikariCP)
                                   ▼
┌──────────────────────────────────────────────────────────────────────┐
│                     Data Layer (MySQL 8.0+ InnoDB)                   │
│   30 Normalized Tables │ 6 Triggers │ 3 Procedures │ 7 Views │ MVCC  │
└──────────────────────────────────────────────────────────────────────┘
```

---

## 🗄️ Database Design

**Entity-Relationship Diagram:** [📄 View Schema Diagram PDF](erd/Schema%20Diagram.pdf)

![ER Diagram](erd/ER%20Diagram.png)

### Schema Modules (30 Tables)
| Module | Tables |
| :--- | :--- |
| **Identity & Auditing** | `users`, `students`, `faculty`, `guardians`, `audit_logs` |
| **Academic Structure** | `departments`, `programs`, `batches`, `sections`, `semesters`, `academic_calendars`, `calendar_events` |
| **Courses & Evaluation** | `courses`, `course_offerings`, `enrollments`, `attendance`, `exams`, `results`, `grading_policies`, `evaluations` |
| **Finance & Clearance** | `fees`, `batch_semester_fees`, `semester_clearance`, `financial_aid_circulars`, `financial_aid_applications` |
| **Campus Services & Notices** | `notices`, `notice_views`, `document_requests`, `convocation_applications`, `approval_requests` |

### Database Logic Inventory
| Type | Count | Objects Implemented |
| :--- | :---: | :--- |
| **Tables** | **30** | Normalized to 3NF/BCNF with PK (`CHAR(36)` / `BIGINT`), FK cascades, `ENUM`, and composite `UNIQUE` keys |
| **Triggers** | **6** | `trg_attendance_low_warning`, `trg_enrollment_requires_clearance`, `trg_fee_auto_paid_at`, `trg_audit_results_update`, `trg_audit_fees_update`, `trg_audit_students_update` |
| **Stored Procedures** | **3** | `sp_publish_results`, `sp_get_attendance_percentage`, `sp_clear_student_registration` |
| **Views** | **7** | `v_student_semester_summary`, `v_offering_attendance_summary`, `v_student_fee_status`, `v_course_pass_percentage`, `v_attendance_shortage_list`, `v_fee_collection_summary`, `v_audit_trail` |

### Normalization & Concurrency Control
- **Normalization (1NF → 2NF → 3NF / BCNF):** Atomic fields everywhere; composite join keys (`enrollments(student_id, offering_id)`, `attendance(enrollment_id, class_date)`) eliminate partial dependencies; user identity (`users`), academic profiles (`students`), departments (`departments`), and 10-point grading rules (`grading_policies`) are separated to eliminate transitive dependencies.
- **Concurrency Control:** MySQL InnoDB runs with **MVCC** (`REPEATABLE READ` isolation) and **row-level locking**, paired with composite `UNIQUE` constraints (`uq_enrollment`, `uq_attendance`, `uq_fee`, `uq_evaluation`) and Spring `@Transactional` boundaries to prevent duplicate enrollments, race conditions, and partial writes.

---

## 🚀 Installation

### Prerequisites
| Tool | Version |
| :--- | :--- |
| **Java JDK** | **21** |
| **Node.js** | **18+** (with `npm`) |
| **MySQL Server** | **8.0+** |

### 1. Clone the Repository
```bash
git clone https://github.com/Whoisakshit/CampusOne.git
cd CampusOne
```

### 2. Configure MySQL & Backend
Edit `backend/src/main/resources/application-dev.properties` with your MySQL credentials:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/uams?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
spring.datasource.username=root
spring.datasource.password=YOUR_MYSQL_PASSWORD
spring.jpa.hibernate.ddl-auto=update
uams.db.auto-setup=true
```

> **Automatic Setup:** On first startup with `uams.db.auto-setup=true`, `DatabaseAutoSetup` automatically creates the `uams` database, runs `uams.sql`, loads GEHU Bhimtal demo data (`seed_data.sql`), and installs all views, triggers, and stored procedures.

#### (Optional) Manual SQL Import
If you prefer to import the SQL scripts manually in MySQL:

**Windows (PowerShell):**
```powershell
cd database
Get-Content uams.sql, seed_data.sql, views.sql, triggers.sql, procedures.sql | mysql -u root -p
```

**Linux / macOS:**
```bash
cd database
mysql -u root -p < uams.sql
mysql -u root -p < seed_data.sql
mysql -u root -p < views.sql
mysql -u root -p < triggers.sql
mysql -u root -p < procedures.sql
```

### 3. Run the Backend
```bash
cd backend
# Windows PowerShell
.\mvnw.cmd spring-boot:run

# Linux / macOS
./mvnw spring-boot:run
```
Backend API runs at **http://localhost:8080**.

### 4. Run the Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend app runs at **http://localhost:5173**.

---

## ▶️ Usage & Demo Logins

Default demo accounts seeded for **GEHU Bhimtal Campus** (standard role passwords and `12345678` are supported in development):

| Role | Identifier / Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@gehu.ac.in` *(also `admin1@gehu.ac.in`, `admin2@gehu.ac.in`)* | `admin123` or `12345678` |
| **Registrar** | `registrar@gehu.ac.in` | `registrar123` or `12345678` |
| **Faculty** | `anita.bhatt@gehu.ac.in` *(or Employee ID `GEHU-BH-001` ... `GEHU-BH-008`)* | `faculty123` or `12345678` |
| **Student** | `chinmay.mewari.1260@gehu.ac.in` *(or Student ID `24011260` / Reg No `111049`)* | `student123` or `12345678` |

> Students can also click **Create Account** on the login page to register a brand-new GEHU Bhimtal student profile.

---

## 📂 Project Structure

```
uams-master/
├── backend/                              # Spring Boot 4.1 REST API (Java 21)
│   ├── src/main/java/com/metamorph_x/uams/
│   │   ├── config/                       # DatabaseAutoSetup, DataInitializer, SecurityConfig
│   │   ├── controller/                   # 28 REST Controllers
│   │   ├── dto/                          # Request & Response DTOs
│   │   ├── model/                        # JPA Entities & Enums
│   │   ├── repository/                   # Spring Data JPA Repositories
│   │   ├── security/                     # JWT Filter & CustomUserDetailsService
│   │   └── service/                      # Business Logic & @Transactional Services
│   ├── src/main/resources/
│   │   ├── application.properties        # Active profile, port, JWT & campus config
│   │   ├── application-dev.properties    # Local MySQL connection & auto-setup flag
│   │   └── db/                           # Bundled SQL setup scripts
│   ├── pom.xml
│   └── mvnw, mvnw.cmd
│
├── frontend/                             # React 18 + Vite + Tailwind CSS
│   ├── public/images/                    # GEHU logo, campus background & event images
│   ├── src/
│   │   ├── api/                          # Axios API client modules
│   │   ├── components/                   # Reusable UI components & charts
│   │   ├── layouts/                      # Admin, Faculty & Student layouts
│   │   ├── pages/
│   │   │   ├── admin/                    # 29 Admin / Registrar pages
│   │   │   ├── faculty/                  # 12 Faculty pages
│   │   │   ├── student/                  # 23 Student pages
│   │   │   ├── common/                   # Notice board, profile, settings, events
│   │   │   └── auth/                     # Login, Register, Forgot & Change Password
│   │   ├── routes/                       # ProtectedRoute role guards
│   │   ├── store/                        # Zustand state stores
│   │   ├── utils/                        # university.js (GEHU branding) & events.js
│   │   └── App.jsx
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── package.json
│
├── database/                             # Standalone MySQL 8.0+ scripts
│   ├── uams.sql                          # 30 tables (3NF/BCNF)
│   ├── seed_data.sql                     # GEHU Bhimtal demo dataset
│   ├── triggers.sql                      # 6 triggers
│   ├── procedures.sql                    # 3 stored procedures
│   └── views.sql                         # 7 analytical views
│
├── erd/
│   ├── ER Diagram.png                    # Entity-Relationship diagram
│   └── Schema Diagram.pdf                # Printable relational schema diagram
│
├── screenshots/                          # Frontend portal screenshots
└── README.md
```

---

## 🔌 API Overview

All protected routes require `Authorization: Bearer <token>`.

| Group | Sample Endpoints |
| :--- | :--- |
| **Auth** | `POST /api/auth/login`, `POST /api/auth/register`, `PUT /api/auth/change-password`, `POST /api/auth/reset-password/{userId}` |
| **Dashboards** | `GET /api/dashboard/admin`, `GET /api/dashboard/faculty`, `GET /api/dashboard/student` |
| **Students & Faculty** | `GET /api/students`, `POST /api/students`, `GET /api/faculty`, `POST /api/faculty` |
| **Academic Structure** | `GET /api/departments`, `GET /api/programs`, `GET /api/batches`, `GET /api/semesters`, `GET /api/courses`, `GET /api/course-offerings` |
| **Enrollments & Clearance** | `POST /api/enrollments`, `GET /api/clearance`, `POST /api/approvals` |
| **Attendance & Results** | `POST /api/attendance/mark`, `GET /api/attendance/offering/{id}`, `POST /api/results`, `GET /api/exams` |
| **Fees & Services** | `GET /api/fees`, `POST /api/fees/pay`, `GET /api/document-requests`, `GET /api/convocation`, `GET /api/financial-aid` |
| **Analytics & Auditing** | `GET /api/analytics/...`, `GET /api/audit-logs`, `GET /api/notices` |

---

## 🛠️ Troubleshooting

| Issue | Cause | Fix |
| :--- | :--- | :--- |
| **Empty dashboard or stale DB schema** | Database partially initialized or missing GEHU seed rows | Drop the `uams` schema (`DROP DATABASE IF EXISTS uams;`) and restart the backend with `uams.db.auto-setup=true`. |
| **`Access denied for user 'root'`** | Incorrect MySQL password in `application-dev.properties` | Update `spring.datasource.password` to match your local MySQL root password. |
| **`Invalid email or password`** | Legacy/dummy password hash in existing MySQL `users` rows | Log in with `admin123` / `12345678` (dev auto-repair updates hashes on startup and login). |
| **Port `8080` or `5173` already in use** | Previous server process still running | Stop the existing Java/Node process or change `server.port` in `application.properties`. |
| **MySQL `CHECK` or view errors** | MySQL server older than `8.0.16` | Upgrade to **MySQL 8.0+**. |

---

## 📜 License

This project is licensed under the **MIT License**. See [`LICENSE`](LICENSE) for details.

---

## 👥 Team

**Department of Computer Science and Engineering — Graphic Era Hill University, Bhimtal Campus**  
*Course: Database Management Systems (TCS 503) • Submitted to: **Mrs. Senam Pandey***

| Team Member | Section | Institution | GitHub |
| :--- | :---: | :--- | :--- |
| **Akshit Khurana** | B | GEHU, Bhimtal Campus | [![GitHub](https://img.shields.io/badge/GitHub-Whoisakshit-181717?style=flat-square&logo=github)](https://github.com/Whoisakshit) |
| **Shorya Chauhan** | B | GEHU, Bhimtal Campus | — |
| **Chetan Degi** | B | GEHU, Bhimtal Campus | — |
| **Ryaan Sabri** | B | GEHU, Bhimtal Campus | — |

---

## 🙏 Acknowledgements

- **Graphic Era Hill University, Bhimtal Campus** & **Mrs. Senam Pandey** (Department of CSE) for guidance under the DBMS (`TCS 503`) PBL curriculum.
- **MySQL 8**, **Spring Boot**, **React**, **Tailwind CSS**, and **Lucide** open-source communities.

---

<div align="center">

### ⭐ CampusOne — Built for Graphic Era Hill University, Bhimtal Campus

</div>
