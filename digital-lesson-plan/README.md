Your frontend (React) should follow 3 main principles:

Role-based UI (Teacher / HOD / Principal)

API-based architecture

Component reuse

Below is a complete frontend architecture for your React project.

1. React Project Folder Structure

Use Vite + React.

frontend/
│
├── public/
│
├── src/
│
│   ├── assets/                 # images, logos
│
│   ├── components/             # reusable UI components
│   │   ├── Navbar.jsx
│   │   ├── Sidebar.jsx
│   │   ├── LessonPlanCard.jsx
│   │   ├── LessonPlanTable.jsx
│   │   ├── Loader.jsx
│   │   └── ProtectedRoute.jsx
│   │
│   ├── pages/
│   │
│   │   ├── auth/
│   │   │   └── Login.jsx
│   │   │
│   │   ├── teacher/
│   │   │   ├── TeacherDashboard.jsx
│   │   │   ├── CreateLessonPlan.jsx
│   │   │   ├── MyLessonPlans.jsx
│   │   │   ├── EditLessonPlan.jsx
│   │   │   └── LessonPlanDetails.jsx
│   │   │
│   │   ├── hod/
│   │   │   ├── HODDashboard.jsx
│   │   │   ├── ReviewLessonPlans.jsx
│   │   │   ├── CreateTeacher.jsx
│   │   │   └── TeacherList.jsx
│   │   │
│   │   ├── principal/
│   │   │   ├── PrincipalDashboard.jsx
│   │   │   ├── CreateHOD.jsx
│   │   │   ├── UserManagement.jsx
│   │   │   └── AllLessonPlans.jsx
│   │   │
│   │   └── common/
│   │       ├── SearchLessonPlans.jsx
│   │       ├── PrintLessonPlan.jsx
│   │       └── Profile.jsx
│   │
│   ├── services/               # API calls
│   │   ├── api.js
│   │   ├── authService.js
│   │   ├── userService.js
│   │   └── lessonPlanService.js
│   │
│   ├── context/                # global state
│   │   └── AuthContext.jsx
│   │
│   ├── routes/
│   │   └── AppRoutes.jsx
│   │
│   ├── utils/
│   │   ├── token.js
│   │   └── constants.js
│   │
│   ├── styles/
│   │   └── global.css
│   │
│   ├── App.jsx
│   └── main.jsx
│
└── package.json
2. Pages You Must Build

Your backend clearly shows three roles.

So frontend must contain pages for each role.

3. Authentication Pages
Login Page
/login

Fields

Email
Password
Login button

Flow

POST /api/users/login

Response returns:

token
user role

Store in:

localStorage

Then redirect based on role.

Teacher → /teacher/dashboard
HOD → /hod/dashboard
Principal → /principal/dashboard
4. Teacher Flow

Teacher features come from APIs:

Create lesson plan

Edit lesson plan

Submit lesson plan

View own plans

Search

Print approved plan

All of these are defined in backend.

Teacher Pages
1 Teacher Dashboard
/teacher/dashboard

Show

Total lesson plans
Draft plans
Submitted plans
Approved plans
Rejected plans
2 Create Lesson Plan
/teacher/create-lesson-plan

Form fields

BSM
Subject
Topic
Date
Faculty Name
General Objective
Specific Objectives
Mapping POs
Real Time Example

API

POST /api/lesson-plans

Status becomes

draft
3 My Lesson Plans
/teacher/my-lesson-plans

API

GET /api/lesson-plans/my

Table

Topic
Subject
Status
Date
Actions

Actions

View
Edit
Submit
4 Edit Lesson Plan
/teacher/edit/:id

API

PUT /api/lesson-plans/:id

Allowed only when

draft
rejected
5 Submit Lesson Plan

Button in table.

API

PATCH /api/lesson-plans/:id/submit

Status becomes

submitted
6 Print Lesson Plan
/lesson-plan/print/:id

API

GET /api/lesson-plans/:id/print

Only works if

approved
5. HOD Flow

HOD permissions from backend.

Approve lesson plan
Reject lesson plan
Create teacher
View all lesson plans
Search lesson plans
HOD Pages
HOD Dashboard
/hod/dashboard

Cards

Submitted lesson plans
Approved lesson plans
Rejected lesson plans
Teachers count
Review Lesson Plans
/hod/review

API

GET /api/lesson-plans/search?status=submitted

Actions

Approve
Reject
View
Approve Lesson Plan

API

PATCH /api/lesson-plans/:id/approve
Reject Lesson Plan

Popup with reason.

API

PATCH /api/lesson-plans/:id/reject
Create Teacher
/hod/create-teacher

API

POST /api/users/create-teacher
Teacher List
/hod/teachers

API

GET /api/users

Filter

role=Teacher
6. Principal Flow

Principal permissions.

Create HOD
Delete users
View lesson plans
Search lesson plans
Principal Pages
Principal Dashboard
/principal/dashboard

Cards

Total teachers
Total HODs
Total lesson plans
Approved plans
Create HOD
/principal/create-hod

API

POST /api/users/create-hod
User Management
/principal/users

Table

Name
Email
Role
Actions

Actions

Edit
Delete

API

GET /api/users
DELETE /api/users/:id
All Lesson Plans
/principal/lesson-plans

API

GET /api/lesson-plans/search
7. Application Routing

Example routes.

/login

/teacher/dashboard
/teacher/create-lesson-plan
/teacher/my-lesson-plans
/teacher/edit/:id

/hod/dashboard
/hod/review
/hod/create-teacher
/hod/teachers

/principal/dashboard
/principal/create-hod
/principal/users
/principal/lesson-plans

/lesson-plan/:id
/lesson-plan/print/:id
8. Frontend API Layer

Example file

src/services/api.js
import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api"
});

API.interceptors.request.use((req) => {
  const token = localStorage.getItem("token");
  if (token) req.headers.Authorization = `Bearer ${token}`;
  return req;
});

export default API;
9. Protected Routes

Example

Teacher routes → Teacher role only
HOD routes → HOD role only
Principal routes → Principal role only

Use

ProtectedRoute.jsx
10. Full User Flow

Complete system flow based on backend logic.

Principal Login
     ↓
Create HOD
     ↓
HOD Login
     ↓
Create Teacher
     ↓
Teacher Login
     ↓
Create Lesson Plan
     ↓
Edit Lesson Plan
     ↓
Submit Lesson Plan
     ↓
HOD Review
     ↓
Approve OR Reject
     ↓
If rejected → Teacher edits & resubmits
     ↓
If approved → Lesson plan printable
11. Components You Should Reuse

To reduce code duplication:

Navbar
Sidebar
Table
FormInput
Modal
StatusBadge
Loader
12. Recommended UI Layout

For dashboards

Sidebar (left)

Dashboard / Pages (right)

Pages contain

Cards
Tables
Forms