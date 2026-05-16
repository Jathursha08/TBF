# TBF-US — Travel Buddy Finder for University Students

> **Module:** Web Services and Technology (IT2234)
> **Level:** 2nd Year Information Technology
> **Technology Stack:** Node.js · Express.js · MongoDB · React.js (Vite)

---

# Introduction

## TBF-US (Travel Buddy Finder for University Students)

University students frequently travel long distances for academic activities, sports events, competitions, personal matters, and emergency situations. Most students travel alone using buses, trains, vans, or private vehicles. This often leads to several challenges such as:

- High transportation expenses
- Safety concerns during travel
- Difficulty finding trusted travel companions
- Poor communication among students travelling on the same route

To address these problems, **TBF-US (Travel Buddy Finder for University Students)** was developed. The platform helps university students connect with others travelling on similar routes within the same university community.

The system allows students to:

- Post travel plans
- Search for travel buddies
- Send and manage travel requests
- Communicate through in-app messaging
- Build trusted travel connections within their university

---

# Problem Description

University students face many transportation-related challenges that affect their safety, finances, and overall travel experience.

---

## 1. Difficulty Finding Students on the Same Route

Many students travel independently because there is no organized system to identify others travelling along the same route.

### Example

A student travelling from **Jaffna to Vavuniya** may not know that several other university students are travelling on the same bus or at the same time.

### Effects

- Students travel alone unnecessarily
- Missed opportunities for ride-sharing
- Reduced social interaction among students

---

## 2. Safety Concerns During Travel

Travelling alone, especially during early mornings or late nights, can be unsafe for students.

### Common Risks

- Waiting alone at bus stands
- Travelling through isolated areas
- Travelling with unknown strangers
- Facing emergencies without support

### Effects

- Fear and anxiety during travel
- Increased concern from parents and guardians
- Higher security risks for students

---

## 3. High Transportation Costs

Transportation expenses can become a significant financial burden for students travelling frequently or over long distances.

### Reasons

- Individual taxi or van charges
- Increasing fuel prices
- Lack of cost-sharing opportunities
- Frequent travel between home and university

### Effects

- Increased student expenses
- Reduced savings
- Financial pressure on students

---

## 4. Lack of Trusted Travel Communities

Existing ride-sharing applications mainly connect strangers. Students may not feel comfortable travelling with unknown people.

### Problem

There is no dedicated platform restricted only to verified university students.

### Effects

- Trust and safety concerns
- Fear of scams or unsafe situations
- Low confidence in ride-sharing

---

## 5. Poor Travel Coordination

Students often struggle to coordinate travel schedules with others.

### Problems Include

- No centralized platform for trip coordination
- Difficulty sharing travel plans
- Lack of direct communication methods

### Effects

- Wasted time
- Miscommunication
- Difficulty organizing shared travel

---

# Proposed Solution

## Overview

**TBF-US (Travel Buddy Finder for University Students)** is a university-based travel buddy platform designed specifically for students. The system creates a secure and trusted environment where students can connect with others travelling on similar routes.

The platform operates exclusively within the university community, increasing trust, safety, and reliability.

### System Workflow

1. Students register and wait for admin approval
2. Approved users log in to the system
3. Users create and manage travel trips
4. Other students send buddy requests for trips
5. Trip owners accept or reject requests
6. Accepted users can communicate through chat
7. Users rate travel partners after trips

---

# Key Features

## Authentication and Security

- JWT-based authentication
- Secure password hashing using bcrypt
- Protected API routes
- Admin approval system before user access

## Admin Panel

- Approve pending registrations
- Reject invalid users
- Manage student access

## Trip Management

- Create travel trips
- View available trips
- Update trip details
- Delete trips

## Buddy Request System

- Send travel buddy requests
- Accept or reject requests
- Manage request status

## In-App Messaging

- Chat with accepted travel buddies
- View unread messages
- Track message notifications

## University-Based Access Control

- Users can only view trips and profiles from their own university

## User Ratings

- Rate travel partners after completed trips
- Improve trust and reliability among students

## Input Validation and Error Handling

- Proper validation for user inputs
- Consistent API error responses

---

# Technologies Used

| Layer           | Technology           |
| --------------- | -------------------- |
| Backend Runtime | Node.js              |
| Web Framework   | Express.js v5        |
| Database        | MongoDB + Mongoose   |
| Authentication  | JWT + bcrypt         |
| Security        | CORS, body-parser    |
| Frontend        | React.js (Vite)      |
| Styling         | Tailwind CSS         |
| API Testing     | Postman              |
| Design Tools    | Stitch AI, Claude AI |
| Version Control | Git & GitHub         |
| Code Editor     | Cursor               |

---

# API Endpoints

## Base URL

```bash
http://localhost:3000
```

---

# Authentication Routes

| Method | Endpoint                      | Description            | Access |
| ------ | ----------------------------- | ---------------------- | ------ |
| POST   | `/auth/register`              | Register a new user    | Public |
| POST   | `/auth/login`                 | User login             | Public |
| POST   | `/auth/admin/login`           | Admin login            | Public |
| GET    | `/auth/admin/users`           | Get all users          | Admin  |
| GET    | `/auth/admin/pending`         | Get pending users      | Admin  |
| PATCH  | `/auth/admin/approve/:userId` | Approve user           | Admin  |
| DELETE | `/auth/admin/reject/:userId`  | Reject and remove user | Admin  |

---

# User Routes

| Method | Endpoint             | Description                    | Access |
| ------ | -------------------- | ------------------------------ | ------ |
| GET    | `/users`             | Get users from same university | User   |
| GET    | `/users/:id`         | Get user profile               | User   |
| PATCH  | `/users/:id`         | Update own profile             | User   |
| DELETE | `/users/:id`         | Delete own account             | User   |
| POST   | `/users/:id/ratings` | Rate a travel partner          | User   |

---

# Trip Routes

| Method | Endpoint     | Description                        | Access     |
| ------ | ------------ | ---------------------------------- | ---------- |
| GET    | `/trips`     | Get all trips from same university | User       |
| GET    | `/trips/:id` | Get single trip                    | User       |
| POST   | `/trips`     | Create new trip                    | User       |
| PATCH  | `/trips/:id` | Update own trip                    | Trip Owner |
| DELETE | `/trips/:id` | Delete own trip                    | Trip Owner |

---

# Request Routes

| Method | Endpoint                  | Description                   | Access     |
| ------ | ------------------------- | ----------------------------- | ---------- |
| GET    | `/requests`               | Get all requests              | User       |
| POST   | `/requests`               | Send buddy request            | User       |
| PATCH  | `/requests/:id`           | Accept or reject request      | Trip Owner |
| PATCH  | `/requests/:id/mark-seen` | Mark accepted request as seen | Requester  |

---

# Message Routes

| Method | Endpoint                   | Description                | Access |
| ------ | -------------------------- | -------------------------- | ------ |
| GET    | `/messages/unread-count`   | Get unread message count   | User   |
| GET    | `/messages/unread-senders` | Get unread message senders | User   |
| GET    | `/messages/:requestId`     | Get messages for a request | User   |
| POST   | `/messages/:requestId`     | Send message               | User   |

---

# API Testing Guide

## Admin Flow

### 1. Admin Login

```http
POST http://localhost:3000/auth/admin/login
```

```json
{
  "username": "admin@123",
  "password": "123456"
}
```

> Save the returned token as `ADMIN_TOKEN`.

---

### 2. View Pending Users

```http
GET http://localhost:3000/auth/admin/pending
```

```http
Authorization: ADMIN_TOKEN
```

---

### 3. Approve a User

```http
PATCH http://localhost:3000/auth/admin/approve/:userId
```

```http
Authorization: ADMIN_TOKEN
```

---

### 4. Reject a User

```http
DELETE http://localhost:3000/auth/admin/reject/:userId
```

```http
Authorization: ADMIN_TOKEN
```

---

# User Flow

## 1. Register User

```http
POST http://localhost:3000/auth/register
```

```json
{
  "username": "john123",
  "name": "John Doe",
  "studentId": "2022ICT001",
  "email": "john@university.edu",
  "phone": "0771234567",
  "university": "University Of Vavuniya",
  "faculty": "Applied Science",
  "department": "Computer Science",
  "profilePicture": "https://example.com/pic.jpg",
  "password": "123456"
}
```

> Users must wait for admin approval before logging in.

---

## 2. Login User

```http
POST http://localhost:3000/auth/login
```

```json
{
  "identity": "john@university.edu",
  "password": "123456"
}
```

> Save the returned token as `USER_TOKEN`.

---

## 3. Create a Trip

```http
POST http://localhost:3000/trips
```

```http
Authorization: USER_TOKEN
```

```json
{
  "from": "Vavuniya",
  "to": "Colombo",
  "travelDate": "2026-06-01",
  "vehicleType": "Bus",
  "seatsAvailable": 3,
  "costPerPerson": 500
}
```

### Validation Rules

| Field          | Requirement            |
| -------------- | ---------------------- |
| from           | Required               |
| to             | Required               |
| travelDate     | Required (YYYY-MM-DD)  |
| vehicleType    | Required               |
| seatsAvailable | Optional (1–50)        |
| costPerPerson  | Optional (0 or higher) |

---

## 4. Send a Buddy Request

```http
POST http://localhost:3000/requests
```

```http
Authorization: USER_TOKEN
```

```json
{
  "tripId": "TRIP_ID_HERE"
}
```

---

## 5. Accept or Reject Request

```http
PATCH http://localhost:3000/requests/:requestId
```

```http
Authorization: TRIP_OWNER_TOKEN
```

```json
{
  "status": "Accepted"
}
```

### Allowed Status Values

- `"Accepted"`
- `"Rejected"`

---

## 6. Chat with Accepted Buddy

```http
POST http://localhost:3000/messages/:requestId
```

```http
Authorization: USER_TOKEN
```

```json
{
  "text": "Hi! Ready for the trip?"
}
```

> Messaging is only available after the request has been accepted.

---

## 7. Rate a Travel Partner

```http
POST http://localhost:3000/users/:userId/ratings
```

```http
Authorization: USER_TOKEN
```

```json
{
  "score": 5,
  "comment": "Great travel buddy!"
}
```

### Rating Rules

- Score must be between **1 and 5**
- Users cannot rate themselves
- Only accepted travel partners can be rated

---

# Restricted Actions

| Action                                 | Expected Response |
| -------------------------------------- | ----------------- |
| Login before admin approval            | `403 Forbidden`   |
| Update another user's trip             | `403 Forbidden`   |
| Send messages without accepted request | `403 Forbidden`   |
| Rate yourself                          | `400 Bad Request` |
| Access another university's data       | `403 Forbidden`   |

---

# Setup Instructions

## Prerequisites

- Node.js v18 or higher
- MongoDB running locally on port `27017`
- Git (optional)

---

## 1. Extract the Project

```bash
unzip TBF_Final.zip && cd TBF
```

---

## 2. Install Backend Dependencies

```bash
cd backend
npm install
```

---

## 3. Configure Environment Variables

Create a `.env` file inside the `backend` folder:

```env
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/tbf-us
JWT_SECRET=your_secret_key_here
FRONTEND_URL=http://localhost:5173
```

---

## 4. Run Backend Server

```bash
npm run dev
```

---

## 5. Install Frontend Dependencies

```bash
cd ../tbf-us-frontend
npm install
```

---

## 6. Run Frontend Application

```bash
npm run dev
```

### Application URLs

- Backend → `http://localhost:3000`
- Frontend → `http://localhost:5173`

---

# System Workflow

1. Students register accounts
2. Admin reviews and approves registrations
3. Approved users log in and receive JWT tokens
4. Users create travel trips
5. Other students browse trips and send requests
6. Trip owners accept or reject requests
7. Accepted buddies communicate through chat
8. Users rate travel partners after trips

---

# Project Structure

```bash
TBF/
├── backend/
│   ├── index.js
│   ├── .env
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── auth.js
│   │   ├── messages.js
│   │   ├── requests.js
│   │   ├── trips.js
│   │   └── users.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── adminMiddleware.js
│   ├── models/
│   │   ├── Message.js
│   │   ├── Request.js
│   │   ├── Trip.js
│   │   └── User.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── messages.js
│   │   ├── requests.js
│   │   ├── trips.js
│   │   └── users.js
│   └── data/
│       ├── request.json
│       ├── trips.json
│       └── users.json
│
└── tbf-us-frontend/
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.mjs
    ├── package.json
    ├── .env
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── api/
        ├── components/
        ├── context/
        ├── layouts/
        ├── pages/
        ├── routes/
        ├── styles/
        └── utils/
```

---

# Limitations of the Current System

1. No map or GPS-based location tracking system
2. Limited protection against advanced security attacks
3. No email verification or password recovery functionality
4. No emergency safety support features
5. Admin cannot manage or delete approved users

---

# Future Improvements

1. Add GPS and map integration for route tracking
2. Improve security with HTTPS, rate limiting, and advanced authentication
3. Implement email verification and forgot password functionality
4. Add emergency safety features such as:
   - SOS alerts
   - Emergency contacts
   - Live location sharing

5. Allow admins to manage and remove approved users
6. Improve chat functionality using Socket.IO for real-time messaging
7. Add secure image upload support using Cloudinary
8. Improve mobile responsiveness and overall user experience

---

# Important Notes

- Set the `Authorization` token inside the **Headers** tab in Postman
- Default admin credentials:

```text
Username: admin@123
Password: 123456
```

- Users can only access data related to their own university
- Messaging is available only for accepted travel buddy requests

---

# Academic Information

| Field               | Details                                              |
| ------------------- | ---------------------------------------------------- |
| Module              | Web Services and Technology (IT2234)                 |
| Project Title       | TBF-US — Travel Buddy Finder for University Students |
| Student Name        | Jathursha M                                          |
| Registration Number | 2022/ICT115                                          |
| Academic Level      | 2nd Year IT                                          |
| Assignment          | ICA-03 Project                                       |
| Year                | 2026                                                 |

---

# Conclusion

TBF-US provides a secure and reliable platform for university students to find trusted travel companions within their university community. The system improves student safety, reduces transportation costs, enhances communication, and creates better travel coordination among students.

The project demonstrates the practical implementation of full-stack web technologies using **Node.js, Express.js, MongoDB, and React.js** while solving a real-world transportation problem faced by university students.
