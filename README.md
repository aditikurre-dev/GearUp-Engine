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

## Features

1. User Authentication & Profile Management
Secure Login System: Role-based access control for normal riders and admin users.

User-Scoped Profiles: Individual user profiles featuring unique, isolated profile picture/avatar uploading to prevent cross-account overlap.

2. Booking & Rental History Dashboard
Active Bookings Tracker: Real-time overview of current bike rentals, pick-up dates, drop-off dates, and duration calculations.

Comprehensive History: Complete log of past and completed trips with status badges.

3. Dynamic Date Extensions & Approvals
Seamless Extension Requests: Riders can request date extensions directly from their dashboard.

Admin Verification Workflow: Admins can review, Accept, or Reject incoming extension requests with automated status updates.

Line-by-Line Extension Tracking: Full audit history logging multiple extension charges and days independently per booking.

4. Automated Extension Payments
Integrated Payment Flow: Seamless navigation to secure extension checkouts (Confirm & Pay).

Instant Calculation: Dynamic computation of extra daily charges and updated total amounts.

5. AI-Powered Help Chatbot
Instant Support Assistant: A floating chat widget helping users navigate common concerns.

Topic-Based Ticketing: Riders can select issues like Cancel Booking, Refund Pending, Bike Complaint, or Other Queries.

Live AI Integration: Powered by LLMs to answer support questions contextually and automatically route unresolved queries to the admin control panel.

6. Admin Control Panel
System-Wide Oversight: Centralized dashboard for tracking all active rider bookings and trip details.

Live Support Ticketing Hub: Real-time queue of support queries from the chatbot, allowing admins to instantly dispatch resolutions, process refunds, or cancel bookings.

Trip Completion (Drop-off): Ability to mark rentals as completed and close active cycles.

7. Dark Mode Support
Theme Customization: Fully integrated light and dark mode styling with persistent user preferences across sessions.

> Building something specific? Open an issue or check the [roadmap](#-roadmap) — contributions are welcome.

## 🛠 Tech stack

| Category | Technology / Tool | Purpose |
| :--- | :--- | :--- |
| **Frontend** | React.js (v18+) | Component-based UI and single-page routing |
| **Routing** | React Router DOM | Client-side navigation across dashboards and gateways |
| **Styling** | CSS Modules / Inline UI | Responsive layouts & Light/Dark mode themes |
| **Backend** | Java 17+ & Spring Boot | Enterprise REST APIs and application logic |
| **ORM & DB** | Spring Data JPA / H2 / MySQL | Database management and entity persistence |
| **State / Cache** | Browser LocalStorage | Session management and isolated user-scoped profiles |
| **AI / Support** | Groq / OpenAI LLM APIs | Intelligent chatbot for instant user concern resolution |

---

## System Architecture

graph TD
    %% Client Layer
    subgraph Client Layer [Frontend - React.js SPA]
        User[Rider / Admin User] -->|Interacts with UI| UI[React Components]
        UI -->|Profile & Theme Data| LocalStorage[(Browser LocalStorage)]
        UI -->|Chat Queries| Chatbot[AI Help Chatbot Widget]
    end

    %% Communication Layer
    Chatbot -->|API Requests| API[Axios API Client]
    UI -->|REST Calls / JSON| API

    %% Backend Layer
    subgraph Server Layer [Backend - Spring Boot REST API]
        API -->|HTTP / REST| Controller[Spring Boot Controllers]
        Controller -->|Business Logic| Service[Service Layer]
        Service -->|Data Persistence| JPA[Spring Data JPA / Hibernate]
    end

    %% External & Database Layer
    subgraph Storage & External Services
        JPA -->|Reads/Writes| DB[(MySQL / H2 Database)]
        Chatbot -.->|Prompt / Response| LLM[Groq / OpenAI LLM API]
    end

    %% Admin Feedback Loop
    Controller -->|Support Tickets / Bookings| AdminPanel[Admin Dashboard]
    AdminPanel -->|Accept/Reject / Drop-off| UI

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

## Installation and Setup

### Prerequisites

- JDK 17
- Springboot
- MySQL Server
- Git
- VS Code / Eclipse

### 1. Clone the repository

```bash
git clone https://github.com/<your-username>/GearUp-Engine.git
cd GearUp-Engine
```

### 2. Backend setup

```bash
cd backend
```

Configure your database in `src/main/resources/application.properties`:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/gearup_engine
spring.datasource.username=your_db_user
spring.datasource.password=your_db_password
spring.jpa.hibernate.ddl-auto=update
jwt.secret=your_jwt_secret
```

Run the backend:

```bash
mvn spring-boot:run
```

The API will be available at `http://localhost:8080`.

### 3. Frontend setup

```bash
cd ../frontend
npm install
npm run dev
```

The app will be available at `http://localhost:5173` (or `http://localhost:3000`, depending on your setup).

## 📡 API overview

| Method | Endpoint | Description | Auth required |
|---|---|---|---|
| `POST` | `/api/auth/register` | Register a new user | No |
| `POST` | `/api/auth/login` | Log in and receive a JWT | No |
| `GET` | `/api/bikes` | List all available bikes | No |
| `GET` | `/api/bikes/{id}` | Get details for a specific bike | No |
| `POST` | `/api/bikes` | Add a new bike to the fleet | Admin |
| `PUT` | `/api/bikes/{id}` | Update bike details | Admin |
| `DELETE` | `/api/bikes/{id}` | Remove a bike from the fleet | Admin |
| `POST` | `/api/bookings` | Create a new booking | Rider |
| `GET` | `/api/bookings/my` | View your booking history | Rider |
| `PUT` | `/api/bookings/{id}/cancel` | Cancel a booking | Rider |

*(Update this table as your controllers evolve — it's meant as a starting reference.)*

## 🗺 Roadmap

- [ ] Real-time GPS tracking for active rentals
- [ ] In-app payment gateway integration
- [ ] Loyalty points / rewards for frequent riders
- [ ] Multi-language support
- [ ] Mobile app (React Native)

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

1. Fork the project
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a pull request

Please open an issue first for major changes so we can discuss what you'd like to do.

## 📄 License

Distributed under the MIT License. See [`LICENSE`](./LICENSE) for more information.

## 📬 Contact

Have questions or ideas? Open an issue on this repo, or reach out directly.

---

<div align="center">
Built with 🏍️ by the GearUp-Engine team
</div>
