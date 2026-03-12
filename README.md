# LMS-LITE — HRMS Lite Frontend

A web-based HRMS (Human Resource Management System) Lite application that allows an admin to manage employee records and track daily attendance. Built as a professional, production-ready frontend that consumes a separate REST API backend.

## Project Overview

LMS-LITE provides a clean, single-admin HR dashboard with three core views:

- **Dashboard** — Summary stats (total employees, present/absent today, departments) with recent employees and attendance tables.
- **Employee Management** — Add new employees (with validation), search/filter the employee list, and delete employees with confirmation.
- **Attendance Management** — Mark daily attendance (Present/Absent) for any employee, filter records by date or employee, and view a per-employee summary of total present days.

### Key UI Features

- Meaningful UI states for **loading**, **empty**, and **error** scenarios on every page.
- Toast notifications for success and error feedback.
- Reusable component library (Button, Modal, FormField, StatsCard, StatusBadge, EmptyState, Loader, ConfirmDialog).
- Responsive layout with a collapsible sidebar on mobile.
- Client-side form validation (required fields, email format, duplicate employee ID check).

## Tech Stack

| Layer          | Technology                                      |
| -------------- | ----------------------------------------------- |
| Framework      | React 19                                        |
| Build Tool     | Vite 8                                          |
| Routing        | React Router DOM v7                             |
| Icons          | Lucide React                                    |
| Date Utilities | date-fns                                        |
| Notifications  | react-hot-toast                                 |
| Styling        | CSS Modules (scoped, no external CSS framework) |
| Linting        | ESLint 9                                        |

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Button.jsx       # Primary, secondary, danger, ghost variants
│   ├── ConfirmDialog.jsx# Destructive action confirmation modal
│   ├── EmptyState.jsx   # Empty content placeholder with icon
│   ├── ErrorState.jsx   # Error display with retry action
│   ├── FormField.jsx    # Input/select with label and validation
│   ├── Header.jsx       # Top bar with page title and date
│   ├── Loader.jsx       # Spinner loading state
│   ├── Modal.jsx        # Reusable modal (header/body/footer)
│   ├── Sidebar.jsx      # Fixed sidebar navigation
│   ├── StatsCard.jsx    # Dashboard metric cards
│   └── StatusBadge.jsx  # Present/Absent status pill
├── hooks/
│   └── useApi.js        # Generic async data-fetching hook
├── layouts/
│   └── AppLayout.jsx    # Sidebar + Header + content shell
├── pages/
│   ├── Dashboard.jsx    # Stats overview + recent tables
│   ├── Employees.jsx    # Employee list, add, search, delete
│   └── Attendance.jsx   # Mark attendance, filter, summary tab
├── services/
│   └── api.js           # REST API service layer
├── App.jsx              # Route definitions
├── main.jsx             # Entry point (Router + Toaster)
└── index.css            # Global design tokens and reset
```

## Prerequisites

- **Node.js** >= 18.x
- **npm** >= 9.x
- A running backend API server (default: `http://localhost:8000/api`)

## Steps to Run Locally

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd LMS-lite
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure the API URL** (optional)

   Create a `.env` file in the project root if your backend runs on a different URL:

   ```env
   VITE_API_URL=http://localhost:8000/api
   ```

   If no `.env` file is provided, the app defaults to `http://localhost:8000/api`.

4. **Start the development server**

   ```bash
   npm run dev
   ```

   The app will be available at **http://localhost:5173**.

5. **Build for production**

   ```bash
   npm run build
   ```

   Output is written to the `dist/` directory. Preview the production build with:

   ```bash
   npm run preview
   ```

## Backend API Requirements

The frontend expects the following REST endpoints on the backend:

| Method   | Endpoint                            | Purpose                     |
| -------- | ----------------------------------- | --------------------------- |
| `GET`    | `/api/employees`                    | List all employees          |
| `GET`    | `/api/employees/:id`                | Get a single employee       |
| `POST`   | `/api/employees`                    | Create a new employee       |
| `DELETE` | `/api/employees/:id`                | Delete an employee          |
| `GET`    | `/api/attendance`                   | List all attendance records |
| `GET`    | `/api/attendance?date=&employeeId=` | Filter attendance           |
| `GET`    | `/api/attendance/employee/:id`      | Attendance for one employee |
| `POST`   | `/api/attendance`                   | Mark attendance             |

Error responses should follow the format: `{ "message": "..." }`.

## Assumptions and Limitations

1. **Single admin user** — No authentication or login flow is implemented. The app assumes a single admin has full access.
2. **Frontend-only** — This repository contains only the frontend. A separate backend must be running for data persistence.
3. **No offline support** — The app requires an active connection to the backend API; there is no local caching or service worker.
4. **Client-side validation only** — While the frontend validates required fields, email format, and duplicate employee IDs (against the currently loaded list), the backend should enforce its own server-side validation.
5. **Out of scope** — Leave management, payroll, role-based access control, and other advanced HR features are not included.
6. **Browser support** — Targets modern evergreen browsers (Chrome, Firefox, Safari, Edge). No IE11 support.
7. **No pagination** — Employee and attendance lists are loaded in full. For large datasets, backend pagination would be needed.
