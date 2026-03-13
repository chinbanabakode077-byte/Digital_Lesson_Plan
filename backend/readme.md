# Digital Lesson Plan Management System — Backend API Documentation

> **Version:** 1.0.0
> **Base URL:** `http://localhost:5000/api`
> **Author:** Backend Team
> **Last Updated:** March 2026

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Tech Stack](#2-tech-stack)
3. [Project Structure](#3-project-structure)
4. [Getting Started](#4-getting-started)
5. [Environment Variables](#5-environment-variables)
6. [Authentication](#6-authentication)
7. [Roles & Permissions](#7-roles--permissions)
8. [Lesson Plan Workflow](#8-lesson-plan-workflow)
9. [Data Models](#9-data-models)
10. [User APIs](#10-user-apis)
11. [Lesson Plan APIs](#11-lesson-plan-apis)
12. [Error Handling](#12-error-handling)
13. [HTTP Status Codes](#13-http-status-codes)
14. [Testing Guide](#14-testing-guide)

---

## 1. Project Overview

The **Digital Lesson Plan Management System** is a backend REST API built to manage the creation, review, and approval of academic lesson plans. It supports three user roles — **Teacher**, **HOD**, and **Principal** — each with specific permissions and access levels.

### Core Features
- Role-based authentication using JWT
- Full lesson plan lifecycle management (draft → submitted → approved/rejected)
- Role-restricted API access
- Search and filter lesson plans
- Print-ready lesson plan retrieval (approved only)

---

## 2. Tech Stack

| Technology | Purpose |
|------------|---------|
| Node.js | Runtime environment |
| Express.js | Web framework |
| MongoDB | Database |
| Mongoose | MongoDB object modeling |
| bcryptjs | Password hashing |
| jsonwebtoken | JWT authentication |
| dotenv | Environment variable management |

---

## 3. Project Structure

```
backend/
├── index.js                          # Server entry point, DB connection
├── .env                              # Environment variables
├── package.json
│
├── model/
│   ├── user.model.js                 # User schema (Teacher / HOD / Principal)
│   └── lessonPlan.model.js           # Lesson Plan schema
│
├── middleware/
│   └── auth.middleware.js            # JWT verification + role guard
│
├── service/
│   ├── user.service.js               # User business logic
│   └── lessonPlan.service.js         # Lesson plan business logic
│
├── controller/
│   ├── user.controller.js            # User HTTP handlers
│   └── lessonPlan.controller.js      # Lesson plan HTTP handlers
│
├── routes/
│   ├── user.routes.js                # User API routes
│   └── lessonPlan.routes.js          # Lesson plan API routes
│
├── utils/
│   └── response.utils.js             # Standard response helpers
│
└── seed/
    ├── createPrincipal.js            # One-time Principal account seeder
    └── generateHash.js               # Bcrypt hash generator utility
```

---

## 4. Getting Started

### Prerequisites
- Node.js v16+
- MongoDB Atlas account (or local MongoDB)
- Postman or Thunder Client for testing

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd backend

# Install dependencies
npm install

# Create .env file and fill in values (see Section 5)

# Seed the Principal account (run only once)
node seed/createPrincipal.js

# Start the development server
npm run dev

# Start the production server
npm start
```

Server runs at: `http://localhost:5000`

---

## 5. Environment Variables

Create a `.env` file in the root of the `backend/` folder:

```env
PORT=5000
MONGO_URI=mongodb+srv://chinmay:root@digitallessonplan.f2sn20v.mongodb.net/digitallessonplan
JWT_SECRET=digital_lesson_plans_secret_key
```

| Variable | Description |
|----------|-------------|
| `PORT` | Port the server runs on (default: 5000) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret key used to sign JWT tokens |

---

## 6. Authentication

This API uses **JWT (JSON Web Token)** for authentication.

### How it works

1. Call the **Login API** with email and password.
2. A token is returned in the response.
3. Include this token in the `Authorization` header for all protected routes.

### Token Format

```
Authorization: Bearer <your_token_here>
```

### Token Expiry

Tokens are valid for **7 days**. After expiry, the user must log in again.

### Example Header in Postman

```
Key:   Authorization
Value: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## 7. Roles & Permissions

| Permission | Teacher | HOD | Principal |
|------------|:-------:|:---:|:---------:|
| Login | ✅ | ✅ | ✅ |
| Create lesson plan | ✅ | ❌ | ❌ |
| Edit lesson plan (draft/rejected only) | ✅ | ❌ | ❌ |
| Submit lesson plan to HOD | ✅ | ❌ | ❌ |
| View own lesson plans | ✅ | ❌ | ❌ |
| Approve lesson plan | ❌ | ✅ | ❌ |
| Reject lesson plan | ❌ | ✅ | ❌ |
| View all lesson plans | ❌ | ✅ | ✅ |
| Search lesson plans | ✅ (own only) | ✅ (all) | ✅ (all) |
| Print approved lesson plans | ✅ | ✅ | ✅ |
| Create Teacher accounts | ❌ | ✅ | ❌ |
| Create HOD accounts | ❌ | ❌ | ✅ |
| Delete users | ❌ | ❌ | ✅ |

---

## 8. Lesson Plan Workflow

```
Teacher creates lesson plan
          │
          ▼
      status: draft  ◄─────────────────────────┐
          │                                     │
    Teacher edits                               │
          │                                     │
          ▼                                     │
    Teacher submits                             │
          │                                     │
          ▼                                     │
   status: submitted                            │
          │                                     │
     HOD reviews                                │
          │                                     │
    ┌─────┴─────┐                               │
    ▼           ▼                               │
 Approved    Rejected ──► status: rejected ─────┘
    │            (Teacher can edit & resubmit)
    ▼
status: approved
    │
    ▼
Lesson plan can now be printed
```

### Status Values

| Status | Description |
|--------|-------------|
| `draft` | Created by teacher, not yet submitted |
| `submitted` | Submitted to HOD for review |
| `approved` | Approved by HOD, can be printed |
| `rejected` | Rejected by HOD, teacher can edit and resubmit |

---

## 9. Data Models

### User Model

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `_id` | ObjectId | Auto | MongoDB auto-generated |
| `firstName` | String | ✅ | |
| `lastName` | String | ✅ | |
| `email` | String | ✅ | Must be unique, stored lowercase |
| `password` | String | ✅ | Stored as bcrypt hash |
| `role` | String | ✅ | Enum: `Teacher`, `HOD`, `Principal` |
| `createdAt` | Date | Auto | Added by timestamps |
| `updatedAt` | Date | Auto | Added by timestamps |

### Lesson Plan Model

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `_id` | ObjectId | Auto | MongoDB auto-generated |
| `bsm` | String | ✅ | Branch/Semester/Master e.g. `CO6K-A` |
| `subject` | String | ✅ | |
| `topic` | String | ✅ | |
| `date` | Date | ✅ | |
| `facultyName` | String | ✅ | Name & Faculty |
| `generalObjective` | String | ✅ | |
| `specificObjectives` | String | ✅ | Topic outcomes |
| `mappingPOs` | [String] | ❌ | Array e.g. `["PO1", "PO2"]` |
| `realTimeExample` | String | ✅ | |
| `status` | String | Auto | Enum: `draft`, `submitted`, `approved`, `rejected` |
| `rejectionReason` | String | ❌ | Set by HOD on rejection |
| `createdBy` | ObjectId | ✅ | Ref: User (Teacher) |
| `reviewedBy` | ObjectId | ❌ | Ref: User (HOD) |
| `createdAt` | Date | Auto | |
| `updatedAt` | Date | Auto | |

---

## 10. User APIs

### Base URL: `/api/users`

---

### POST `/api/users/login`
**Description:** Login for all roles (Teacher, HOD, Principal).
**Auth Required:** ❌ No

**Request Body:**
```json
{
  "email": "principal@school.com",
  "password": "principal123"
}
```

**Success Response `200`:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "64a1b2c3d4e5f6a7b8c9d0e1",
      "firstName": "Admin",
      "lastName": "Principal",
      "email": "principal@school.com",
      "role": "Principal"
    }
  }
}
```

**Error Response `401`:**
```json
{
  "success": false,
  "message": "Invalid email or password"
}
```

---

### POST `/api/users/create-teacher`
**Description:** HOD creates a Teacher account.
**Auth Required:** ✅ HOD token

**Request Body:**
```json
{
  "firstName": "Rahul",
  "lastName": "Sharma",
  "email": "rahul.teacher@gmail.com",
  "password": "teacher123"
}
```

**Success Response `201`:**
```json
{
  "success": true,
  "message": "Teacher account created successfully",
  "data": {
    "_id": "64a1b2c3d4e5f6a7b8c9d0e2",
    "firstName": "Rahul",
    "lastName": "Sharma",
    "email": "rahul.teacher@gmail.com",
    "role": "Teacher",
    "createdAt": "2026-03-13T10:00:00.000Z",
    "updatedAt": "2026-03-13T10:00:00.000Z"
  }
}
```

---

### POST `/api/users/create-hod`
**Description:** Principal creates an HOD account.
**Auth Required:** ✅ Principal token

**Request Body:**
```json
{
  "firstName": "Sneha",
  "lastName": "Kulkarni",
  "email": "sneha.hod@gmail.com",
  "password": "hod123"
}
```

**Success Response `201`:**
```json
{
  "success": true,
  "message": "HOD account created successfully",
  "data": {
    "_id": "64a1b2c3d4e5f6a7b8c9d0e3",
    "firstName": "Sneha",
    "lastName": "Kulkarni",
    "email": "sneha.hod@gmail.com",
    "role": "HOD",
    "createdAt": "2026-03-13T10:00:00.000Z",
    "updatedAt": "2026-03-13T10:00:00.000Z"
  }
}
```

---

### GET `/api/users`
**Description:** Get all users.
**Auth Required:** ✅ HOD or Principal token

**Success Response `200`:**
```json
{
  "success": true,
  "message": "Users fetched successfully",
  "data": [
    {
      "_id": "64a1b2c3d4e5f6a7b8c9d0e2",
      "firstName": "Rahul",
      "lastName": "Sharma",
      "email": "rahul.teacher@gmail.com",
      "role": "Teacher",
      "createdAt": "2026-03-13T10:00:00.000Z"
    }
  ]
}
```

---

### GET `/api/users/:id`
**Description:** Get a single user by ID.
**Auth Required:** ✅ HOD or Principal token

**URL Param:** `id` — MongoDB ObjectId of the user

**Success Response `200`:**
```json
{
  "success": true,
  "message": "User fetched successfully",
  "data": {
    "_id": "64a1b2c3d4e5f6a7b8c9d0e2",
    "firstName": "Rahul",
    "lastName": "Sharma",
    "email": "rahul.teacher@gmail.com",
    "role": "Teacher"
  }
}
```

---

### PUT `/api/users/:id`
**Description:** Update a user's details.
**Auth Required:** ✅ HOD or Principal token

**URL Param:** `id` — MongoDB ObjectId of the user

**Request Body** (send only the fields to update):
```json
{
  "firstName": "Rahul Updated",
  "lastName": "Sharma Updated"
}
```

**Success Response `200`:**
```json
{
  "success": true,
  "message": "User updated successfully",
  "data": {
    "_id": "64a1b2c3d4e5f6a7b8c9d0e2",
    "firstName": "Rahul Updated",
    "lastName": "Sharma Updated",
    "email": "rahul.teacher@gmail.com",
    "role": "Teacher"
  }
}
```

---

### DELETE `/api/users/:id`
**Description:** Delete a user.
**Auth Required:** ✅ Principal token only

**URL Param:** `id` — MongoDB ObjectId of the user

**Success Response `200`:**
```json
{
  "success": true,
  "message": "User deleted successfully"
}
```

---

## 11. Lesson Plan APIs

### Base URL: `/api/lesson-plans`

---

### POST `/api/lesson-plans`
**Description:** Teacher creates a new lesson plan. Status is automatically set to `draft`.
**Auth Required:** ✅ Teacher token only

**Request Body:**
```json
{
  "bsm": "CO6K-A",
  "subject": "Software Engineering",
  "topic": "SDLC Models",
  "date": "2026-03-15",
  "facultyName": "Rahul Sharma",
  "generalObjective": "Students will understand the Software Development Life Cycle and its phases.",
  "specificObjectives": "1. Define SDLC\n2. Explain Waterfall model\n3. Compare Agile vs Waterfall",
  "mappingPOs": ["PO1", "PO2", "PO5"],
  "realTimeExample": "Building a hospital management system using Agile sprints."
}
```

**Success Response `201`:**
```json
{
  "success": true,
  "message": "Lesson plan created successfully",
  "data": {
    "_id": "64a1b2c3d4e5f6a7b8c9d0f1",
    "bsm": "CO6K-A",
    "subject": "Software Engineering",
    "topic": "SDLC Models",
    "date": "2026-03-15T00:00:00.000Z",
    "facultyName": "Rahul Sharma",
    "generalObjective": "Students will understand the Software Development Life Cycle and its phases.",
    "specificObjectives": "1. Define SDLC\n2. Explain Waterfall model\n3. Compare Agile vs Waterfall",
    "mappingPOs": ["PO1", "PO2", "PO5"],
    "realTimeExample": "Building a hospital management system using Agile sprints.",
    "status": "draft",
    "rejectionReason": null,
    "createdBy": "64a1b2c3d4e5f6a7b8c9d0e2",
    "reviewedBy": null,
    "createdAt": "2026-03-13T10:00:00.000Z",
    "updatedAt": "2026-03-13T10:00:00.000Z"
  }
}
```

---

### PUT `/api/lesson-plans/:id`
**Description:** Teacher updates a lesson plan. Only allowed when status is `draft` or `rejected`.
**Auth Required:** ✅ Teacher token only

**URL Param:** `id` — MongoDB ObjectId of the lesson plan

**Request Body** (send only fields to update):
```json
{
  "topic": "SDLC Models - Updated",
  "realTimeExample": "Building an e-commerce platform using Scrum methodology.",
  "mappingPOs": ["PO1", "PO3", "PO6"]
}
```

**Success Response `200`:**
```json
{
  "success": true,
  "message": "Lesson plan updated successfully",
  "data": {
    "_id": "64a1b2c3d4e5f6a7b8c9d0f1",
    "topic": "SDLC Models - Updated",
    "status": "draft"
  }
}
```

**Error — Editing after submission `400`:**
```json
{
  "success": false,
  "message": "Lesson plan cannot be edited. It has already been submitted or approved."
}
```

---

### PATCH `/api/lesson-plans/:id/submit`
**Description:** Teacher submits the lesson plan to HOD. Status changes from `draft`/`rejected` → `submitted`.
**Auth Required:** ✅ Teacher token only

**URL Param:** `id` — MongoDB ObjectId of the lesson plan

**Request Body:** None required

**Success Response `200`:**
```json
{
  "success": true,
  "message": "Lesson plan submitted to HOD successfully",
  "data": {
    "_id": "64a1b2c3d4e5f6a7b8c9d0f1",
    "status": "submitted"
  }
}
```

---

### GET `/api/lesson-plans/my`
**Description:** Get all lesson plans created by the logged-in Teacher.
**Auth Required:** ✅ Teacher token only

**Request Body:** None

**Success Response `200`:**
```json
{
  "success": true,
  "message": "Your lesson plans fetched successfully",
  "data": [
    {
      "_id": "64a1b2c3d4e5f6a7b8c9d0f1",
      "bsm": "CO6K-A",
      "subject": "Software Engineering",
      "topic": "SDLC Models",
      "status": "draft",
      "createdAt": "2026-03-13T10:00:00.000Z"
    }
  ]
}
```

---

### GET `/api/lesson-plans/search`
**Description:** Search lesson plans by filters. Teachers see only their own; HOD and Principal see all.
**Auth Required:** ✅ Any role token

**Query Parameters** (all optional, can be combined):

| Param | Type | Example |
|-------|------|---------|
| `subject` | String | `?subject=Software` |
| `topic` | String | `?topic=SDLC` |
| `status` | String | `?status=approved` |
| `bsm` | String | `?bsm=CO6K-A` |

**Example URLs:**
```
GET /api/lesson-plans/search?subject=Software
GET /api/lesson-plans/search?status=submitted
GET /api/lesson-plans/search?bsm=CO6K-A&status=approved
GET /api/lesson-plans/search?topic=SDLC&subject=Software
```

**Success Response `200`:**
```json
{
  "success": true,
  "message": "Search results fetched successfully",
  "data": [
    {
      "_id": "64a1b2c3d4e5f6a7b8c9d0f1",
      "bsm": "CO6K-A",
      "subject": "Software Engineering",
      "topic": "SDLC Models",
      "status": "approved",
      "createdBy": {
        "_id": "64a1b2c3d4e5f6a7b8c9d0e2",
        "firstName": "Rahul",
        "lastName": "Sharma"
      }
    }
  ]
}
```

---

### GET `/api/lesson-plans/:id`
**Description:** Get full details of a single lesson plan by ID.
**Auth Required:** ✅ Any role token

**URL Param:** `id` — MongoDB ObjectId of the lesson plan

**Success Response `200`:**
```json
{
  "success": true,
  "message": "Lesson plan fetched successfully",
  "data": {
    "_id": "64a1b2c3d4e5f6a7b8c9d0f1",
    "bsm": "CO6K-A",
    "subject": "Software Engineering",
    "topic": "SDLC Models",
    "date": "2026-03-15T00:00:00.000Z",
    "facultyName": "Rahul Sharma",
    "generalObjective": "Students will understand the SDLC.",
    "specificObjectives": "1. Define SDLC\n2. Explain Waterfall model",
    "mappingPOs": ["PO1", "PO2", "PO5"],
    "realTimeExample": "Building a hospital management system.",
    "status": "approved",
    "rejectionReason": null,
    "createdBy": {
      "_id": "64a1b2c3d4e5f6a7b8c9d0e2",
      "firstName": "Rahul",
      "lastName": "Sharma",
      "email": "rahul.teacher@gmail.com",
      "role": "Teacher"
    },
    "reviewedBy": {
      "_id": "64a1b2c3d4e5f6a7b8c9d0e3",
      "firstName": "Sneha",
      "lastName": "Kulkarni",
      "email": "sneha.hod@gmail.com",
      "role": "HOD"
    },
    "createdAt": "2026-03-13T10:00:00.000Z",
    "updatedAt": "2026-03-13T11:00:00.000Z"
  }
}
```

---

### PATCH `/api/lesson-plans/:id/approve`
**Description:** HOD approves a submitted lesson plan. Status changes to `approved`.
**Auth Required:** ✅ HOD token only

**URL Param:** `id` — MongoDB ObjectId of the lesson plan

**Request Body:** None required

**Success Response `200`:**
```json
{
  "success": true,
  "message": "Lesson plan approved successfully",
  "data": {
    "_id": "64a1b2c3d4e5f6a7b8c9d0f1",
    "status": "approved",
    "reviewedBy": "64a1b2c3d4e5f6a7b8c9d0e3"
  }
}
```

**Error — Not submitted yet `400`:**
```json
{
  "success": false,
  "message": "Only submitted lesson plans can be approved"
}
```

---

### PATCH `/api/lesson-plans/:id/reject`
**Description:** HOD rejects a submitted lesson plan with a reason. Status changes to `rejected`.
**Auth Required:** ✅ HOD token only

**URL Param:** `id` — MongoDB ObjectId of the lesson plan

**Request Body:**
```json
{
  "reason": "General objective is too vague. Please describe measurable learning outcomes."
}
```

**Success Response `200`:**
```json
{
  "success": true,
  "message": "Lesson plan rejected",
  "data": {
    "_id": "64a1b2c3d4e5f6a7b8c9d0f1",
    "status": "rejected",
    "rejectionReason": "General objective is too vague. Please describe measurable learning outcomes.",
    "reviewedBy": "64a1b2c3d4e5f6a7b8c9d0e3"
  }
}
```

---

### GET `/api/lesson-plans/:id/print`
**Description:** Get lesson plan data for printing. Only works if status is `approved`.
**Auth Required:** ✅ Any role token

**URL Param:** `id` — MongoDB ObjectId of the lesson plan

**Success Response `200`:**
```json
{
  "success": true,
  "message": "Lesson plan ready for print",
  "data": {
    "_id": "64a1b2c3d4e5f6a7b8c9d0f1",
    "bsm": "CO6K-A",
    "subject": "Software Engineering",
    "topic": "SDLC Models",
    "date": "2026-03-15T00:00:00.000Z",
    "facultyName": "Rahul Sharma",
    "generalObjective": "Students will understand the SDLC.",
    "specificObjectives": "1. Define SDLC\n2. Explain Waterfall model",
    "mappingPOs": ["PO1", "PO2", "PO5"],
    "realTimeExample": "Building a hospital management system.",
    "status": "approved",
    "createdBy": {
      "firstName": "Rahul",
      "lastName": "Sharma",
      "email": "rahul.teacher@gmail.com"
    },
    "reviewedBy": {
      "firstName": "Sneha",
      "lastName": "Kulkarni"
    }
  }
}
```

**Error — Not approved `403`:**
```json
{
  "success": false,
  "message": "Only approved lesson plans can be printed"
}
```

---

## 12. Error Handling

All error responses follow this format:

```json
{
  "success": false,
  "message": "Description of what went wrong"
}
```

### Common Errors

| Error Message | Cause | Fix |
|---------------|-------|-----|
| `Access denied. No token provided` | Authorization header missing | Add `Bearer <token>` header |
| `Invalid or expired token` | Token expired or wrong | Login again to get a new token |
| `Access denied. Only HOD can perform this action` | Wrong role | Use the correct role's token |
| `User with this email already exists` | Duplicate email | Use a different email address |
| `Invalid email or password` | Wrong credentials | Check email and password |
| `Lesson plan not found` | Wrong ID | Check the lesson plan ID |
| `You are not allowed to edit this lesson plan` | Not the owner | Only the creator can edit |
| `Lesson plan cannot be edited` | Status is not draft/rejected | Can only edit before submitting |
| `Only submitted lesson plans can be approved` | Wrong status | Submit the plan first |
| `Only submitted lesson plans can be rejected` | Wrong status | Submit the plan first |
| `Only approved lesson plans can be printed` | Not approved yet | HOD must approve first |
| `Rejection reason is required` | Missing reason in body | Add `reason` field in request body |

---

## 13. HTTP Status Codes

| Code | Meaning |
|------|---------|
| `200` | Success — request completed |
| `201` | Created — new resource created |
| `400` | Bad Request — invalid data or business rule violation |
| `401` | Unauthorized — missing or invalid token |
| `403` | Forbidden — valid token but insufficient role/permission |
| `404` | Not Found — resource does not exist |
| `500` | Internal Server Error — unexpected server error |

---

## 14. Testing Guide

### Recommended Testing Order

```
Step 1:  Seed Principal account      →  node seed/createPrincipal.js
Step 2:  Login as Principal          →  save Principal token
Step 3:  Create HOD account          →  POST /api/users/create-hod  (Principal token)
Step 4:  Login as HOD                →  save HOD token
Step 5:  Create Teacher account      →  POST /api/users/create-teacher  (HOD token)
Step 6:  Login as Teacher            →  save Teacher token
Step 7:  Create lesson plan          →  POST /api/lesson-plans  (Teacher token)
Step 8:  Update lesson plan          →  PUT /api/lesson-plans/:id  (Teacher token)
Step 9:  Submit lesson plan          →  PATCH /api/lesson-plans/:id/submit  (Teacher token)
Step 10: View submitted plan         →  GET /api/lesson-plans/:id  (any token)
Step 11: Approve or Reject           →  PATCH /api/lesson-plans/:id/approve  (HOD token)
Step 12: If rejected → edit & resubmit  →  PUT then PATCH /submit  (Teacher token)
Step 13: Print lesson plan           →  GET /api/lesson-plans/:id/print  (any token)
Step 14: Search lesson plans         →  GET /api/lesson-plans/search?status=approved
```

### Setting Up Postman

1. Create a new **Collection** called `Digital Lesson Plans`
2. Create **3 environments**: `Teacher`, `HOD`, `Principal`
3. In each environment, add a variable called `token`
4. After login, save the returned token to that environment's `token` variable
5. In the Authorization tab of each request, set: `Bearer {{token}}`

---

*This documentation covers the complete backend API for the Digital Lesson Plan Management System v1.0.0. For questions or issues, contact the backend team.*