<div align="center">

# GearUp-Engine - A full-stack motorbike rental management system

<img src="./assets/gearup-engine-logo-light.png" alt="GearUp-Engine logo" width="260"/>

Book. Ride. Return. All in a few clicks.

[![Java](https://img.shields.io/badge/Java-17-ED8B00?logo=openjdk&logoColor=white)](#)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.x-6DB33F?logo=springboot&logoColor=white)](#)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](#)
[![Vite](https://img.shields.io/badge/Vite-5.x-646CFF?logo=vite&logoColor=white)](#)

[Features](#-features) • [Tech stack](#-tech-stack) • [Getting started](#-getting-started) • [API](#-api-overview) • [Roadmap](#-roadmap)

</div>

---

## About

**GearUp-Engine** is a full-stack motorbike rental platform — a Spring Boot REST API paired with a React SPA. It gives riders fast, no-friction booking, and gives operators the core tools they need to run a fleet: inventory, bookings, users, and payments, built to scale from a single shop to a city-wide service.

## Problem Statement

Traditional motorbike rental operations and standard commercial apps often struggle with slow paperwork, lack of secure user verification, and poor communication when customers need to extend their bookings. Furthermore, independent fleet owners lack flexible, low-commission control systems to track active trips in real time, manage customer support tickets, and handle mid-trip changes smoothly.

## Proposed Solution

GearUp-Engine provides an all-in-one digital platform featuring a Spring Boot REST API backend and a React single-page application frontend. It replaces manual processes with secure multi-tier OTP authentication, real-time booking and extension workflows, and an AI-powered chat assistant that instantly handles customer inquiries while automatically routing complex support tickets to a centralized admin control panel.

## Key Features

### Authentication & User Security
* **User Registration:** Username/Email/Password
* **Email Verification Code:** Two-step verification process sending a 6-digit OTP to the user's email inbox using Spring's JavaMailSender.
* **Phone Verification Code:** Separate mobile verification layer utilizing a 6-digit phone OTP generation and verification flow.
* **Aadhaar Validation:** Built-in validation checks integrated into user onboarding to verify identity documents.
* **Driving License Validation:** Verification mechanism capturing and validating official driving license credentials for secure rentals.
* **Confirm Password Match:** Mandatory client and server-side validation.
* **Username/Password Login:** Secure authentication process validating user credentials against stored database records.
* **Forgot Password Flow:** Account recovery mechanism requiring a matching username and email pair to trigger a secure reset link sent directly to the user's email.

### Fleet & Booking Management

* **Fleet Inventory Display:** Browse all available motorbikes with real-time availability status and a direct Book Now action button.

* **Reservation Lifecycle:** Seamless booking flow capturing specific pick-up and drop-off dates and schedules.

* **Payment Processing:** Integrated success state confirming payment completion upon successful booking checkout.

* **Mid-Trip Date Extensions:** Dedicated extension workflow enabling riders to request extra rental days for ongoing trips.

* **Admin Review Queue:** Administrative control mechanism allowing operators to review, accept, or reject incoming date extension requests dynamically.

### User Profile Page & Activities

* **View Profile:** Easily see personal account details and verified IDs saved during signup (like username, email, Aadhaar, and driving license).

* **Edit Profile:** A simple interface to update personal info and account details whenever needed.

* **Profile Picture & Avatars:** Choose, upload, or pick preset avatar images to personalize your account profile.

* **Past Trip History:** A complete log of past bike rentals to easily review previous bookings, drop-off dates, and completed trips.

* **Request Date Extensions:** An interactive feature allowing riders to directly ask admins to extend their bike drop-off dates.

### AI Support Chatbot

* **Topic-Based Support Routing:** Streamlined categorization for specific user pain points, including:

**Cancel Booking:** Direct automated assistance for cancelling active reservations.

**Pending Refunds:** Quick-check inquiry routing for tracking financial return statuses.

**Bike Complaints:** Dedicated logging options for reporting vehicle mechanical issues or cleanliness feedback.

**Other Inquiries:** General troubleshooting and platform guidance.

* **Admin Review & Response:** Admins can view all incoming queries in one place, take action, and send updates or solutions back to the user through the platform.

### Admin Control Panel

* **Extend Bookings:** Admins can easily approve or reject requests from riders who want to keep their bikes longer.

* **Return Bikes:** Admins can mark a trip as finished when a bike is returned, which automatically adds it back to the available inventory.

* **Resolve Support Tickets:** Admins can view and respond to chat questions (like cancellations, refunds, or complaints) sent from the AI chatbot.

* **Manage Users:** Admins have full access to view rider profiles, account info, and past trip history.

### Dark & Light Mode

Users can easily switch between light and dark themes, and the app remembers their choice even after closing or refreshing.

> Building something specific? Open an issue or check the [roadmap](#-roadmap) — contributions are welcome.

## 🛠 Tech stack

### Frontend

| Technology | Purpose |
| :--- | :--- |
| React.js (v18+) | User Interface |
| Vite | Fast development and build tool |
| React Router DOM | Page routing |
| Axios | API communication |
| CSS | Custom styling, theme handling, and responsive UI |

### Backend

| Technology | Purpose |
| :--- | :--- |
| Java 17+ | object-oriented programming language |
| Spring Boot 3.x | application framework |
| Spring Mail (`JavaMailSender`) | email communication and SMTP integration |
| Maven | Build automation and dependency management tool |

### Database

| Technology | Purpose |
| :--- | :--- |
| MySQL Server | Relational Database Management System - RDBMS |
| Spring Data JPA / Hibernate | ORM & Persistence Framework |
| MySQL Workbench | GUI-based database administration tools |

---

## System Architecture

```mermaid
flowchart TD
    UI["React UI<br/>Login, booking, admin"]
    API["Axios API call"]
    Auth["Auth controller<br/>Login, JWT auth"]
    Rental["Rental controller<br/>Bookings, fleet"]
    Service["Service layer<br/>Business logic"]
    Repo["Repository layer<br/>Spring Data JPA"]
    DB[("MySQL database<br/>Bikes, riders, bookings")]

    UI --> API
    API --> Auth
    API --> Rental
    Auth --> Service
    Rental --> Service
    Service --> Repo
    Repo --> DB
```

## 📁 Project structure

```
GearUp-Engine/
│
├── ApiRentalMotorcycle/          # Spring Boot Backend (Java)
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/example/demo
│   │   │   │   ├── ApiRentalMotorcycleApplication.java
│   │   │   │   ├── controller/    
|   |   |   |   |   ├──  AuthController.java
|   |   |   |   |   └── RentalController.java
│   │   │   │   ├── model/           
│   │   │   │   │   ├── Motorcycle.java
│   │   │   │   │   ├── Reservation.java
│   │   │   │   │   ├── Rider.java
│   │   │   │   │   └── User.java
│   │   │   │   ├── repository/      
│   │   │   │   │   ├── MotorcycleRepository.java
│   │   │   │   │   ├── ReservationRepository.java
│   │   │   │   │   ├── RiderRepository.java
│   │   │   │   │   └── UserRepository.java
│   │   │   │   └── service/
│   │   │   └── resources/
│   │   │       └── application.properties
│   └── pom.xml
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── Booking.jsx
│   │   │   ├── ChatWidget.jsx
│   │   │   ├── ExtendBooking.jsx
│   │   │   ├── ExtensionPayment.jsx
│   │   │   ├── ExtensionSuccess.jsx
│   │   │   ├── Fleet.jsx
│   │   │   ├── ForgotPassword.jsx
│   │   │   ├── HelpChatbot.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Payment.jsx
│   │   │   ├── PaymentSuccess.jsx
│   │   │   ├── Profile.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── ResetPassword.jsx
│   │   │   └── RiderDetails.jsx
│   │   ├── api.js
│   │   ├── App.css
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   └── package.json
└── README.md
```

*(Adjust this tree once your actual folder layout is finalized — this reflects a typical Spring Boot + React split.)*

## Environment Variables

**Backend for Local Development:**

Spring Boot utilizes `application.properties` (located in `src/main/resources/`) to manage configuration settings and local development variables.

```properties
spring.application.name=ApiRentalMotorcycle

# Server Configuration
server.port=8080
server.error.whitelabel.enabled=false

# Database Connection (MySQL & Spring Data JPA)
spring.datasource.url=jdbc:mysql://localhost:3306/your_database_name?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
spring.datasource.username=root
spring.datasource.password=your_database_password
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true

# Email & Two-Step Verification (SMTP / JavaMailSender)
spring.mail.host=smtp.gmail.com
spring.mail.port=587
spring.mail.username=your_email@gmail.com
spring.mail.password=your_email_app_password
spring.mail.properties.mail.smtp.auth=true
spring.mail.properties.mail.smtp.starttls.enable=true

# Admin & Security Default Credentials
admin.default.username=admin
admin.default.password=admin123

```
**Frontend for Local Development:**
```env
# Base URL for communicating with your Spring Boot backend REST APIs
VITE_API_BASE_URL=http://localhost:8080
```
## Installation and Setup

### Prerequisites

- JDK 17
- Springboot
- MySQL Server
- Git
- VS Code
- Eclipse

### 1. Clone the repository

```bash
git clone <your-repository-url>
cd gearUp-Engine
```

### 2. Start MySQL
```bash
mysql://localhost:3306/rentaldb
```

### 3. Backend setup

```bash
cd backend
```
Run the backend:

```bash
mvn spring-boot:run
```
The API will be available at 
```bash
http://localhost:8080
```

### 4. Frontend setup

```bash
cd ../frontend
npm install
npm run dev
```

The app will be available at 
```bash
http://localhost:5173
```

## Application Routes

### # Public & Authentication Routes
| Route | Description | Component |
| :--- | :--- | :--- |
| `/login` | User login portal | Public |
| `/register` | New user sign-up page |Public |
| `/forgot-password` | Account recovery trigger page | Public |
| `/reset-password` | Set a new password | Public |

### # Rider & Fleet Management Routes
| Route | Description | Component |
| :--- | :--- | :--- |
| `/fleet` | Browse available motorbikes | Rider / Authenticated |
| `/booking` | Select pick-up/drop-off schedules | Rider |
| `/payment` | Process initial booking payment | Rider |
| `/payment-success` | Booking confirmation screen | Rider |
| `/profile` | View profile, avatars, and history | Rider |

### # Booking Extension Routes
| Route | Description | Component |
| :--- | :--- | :--- |
| `/extend-booking` | Request extra rental days | Rider |
| `/extension-payment` | Pay for booking extensions | Rider |
| `/extension-success` | Extension payment confirmation | Rider |

### # Administrator & Oversight Routes
| Route | Description | Component |
| :--- | :--- | :--- |
| `/admin-dashboard` | Manage fleet, extensions, and tickets | Admin Only |
| `/rider-details/:username` | View specific rider history | Admin Only |
| `/rider-details/:username` | View specific rider history | Admin Only |
| `/chat-widget` | AI support chat assistant. | Rider / Authenticated |

## Backend API Endpoints

### # Authentication

| Method | EndPoint | Description |
| :--- | :--- | :--- |
| **GET** | `/api/auth/logout` | Invalidates current user session and logs out. |
| **POST** | `/api/auth/login` | Authenticates user credentials and creates a session. |
| **POST** | `/api/auth/register` | Registers a new user account in the database. |
| **POST** | `/api/auth/send-otp` | Generates and sends a 6-digit phone OTP. |
| **POST** | `/api/auth/verify-otp` | Verifies the entered 6-digit phone OTP. |
| **POST** | `/api/auth/send-email-otp` | Generates and emails a 6-digit email OTP. |
| **POST** | `/api/auth/verify-email-otp` | Verifies the entered 6-digit email OTP. |
| **POST** | `/api/auth/verify-email` | Validates username/email pair and triggers a password reset link. |
| **POST** | `/api/auth/forgot-password` | Updates and saves the user's new password. |

### # User & Fleet Endpoints
| Method | EndPoint | Description |
| :--- | :--- | :--- |
| **GET** | `/api/rentals/fleet` | Get all available motorbikes. |
| **POST** | `/api/rentals/book` | Process a new booking or update existing. |
| **GET** | `/api/rentals/trips` | Get past trip history for a user. |
| **PUT** | `/api/rentals/return/{resId}` | Return a rented bike. |
| **POST** | `/api/rentals/request-extension` | Submit a rental date extension request. |
| **POST** | `/api/rentals/extend` | Finalize and pay for an extension. |
| **POST** | `/api/rentals/forgot-password` | Reset password using email. |
| **POST** | `/api/rentals/support/request` | Submit an AI/support request ticket. |
| **GET** | `/api/rentals/user/profile` | Fetch user profile details. |
| **POST** | `/api/rentals/register` | Register a new user. |
| **PUT** | `/api/rentals/user/update` | Update user profile information. |

### # Admin Endpoints
| Method | EndPoint | Description |
| :--- | :--- | :--- |
| **GET** | `/api/rentals/admin/users` | Fetch all registered users. |
| **GET** | `/api/rentals/admin/bookings` | Fetch all platform bookings. |
| **POST** | `/api/rentals/admin/complete-booking` | Complete booking and restore fleet stock. |
| **POST** | `/api/rentals/admin/accept-extension` | Accept rider's date extension request. |
| **POST** | `/api/rentals/admin/reject-extension` | Reject rider's date extension request. |
| **GET** | `/api/rentals/admin/support-requests` | Fetch all pending support tickets. |

*(Update this table as your controllers evolve — it's meant as a starting reference.)*

## Future Scope & Enhancements

* **Add Real Payment Gateway Integration**
* **Add JWT & OAuth2 Authentication**
* **SMS Gateway Integration:**
* **Automated Late Fee Calculations:** 
* **GPS Fleet Tracking:**
* **Advanced Analytics Dashboard:**

## Conclusion

This project is a full-stack motorcycle rental platform built with a React frontend and a Spring Boot with MySQL backend. It features secure multi-step verification (email/phone OTP and identity tracking), real-time fleet inventory management, role-based access control, an AI-powered support chatbot, and a complete admin dashboard for seamless booking operations.

---

<div align="center">
Built with 🏍️ by the GearUp-Engine team
</div>