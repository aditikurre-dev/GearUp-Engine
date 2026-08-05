<div align="center">

<img src="./assets/gearup-engine-logo-light.png" alt="GearUp-Engine logo" width="260"/>

# GearUp-Engine

**A full-stack motorbike rental management system**

Book. Ride. Return. All in a few clicks.

[![Java](https://img.shields.io/badge/Java-17-ED8B00?logo=openjdk&logoColor=white)](#)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.x-6DB33F?logo=springboot&logoColor=white)](#)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](#)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](#-contributing)

[Features](#-features) • [Tech stack](#-tech-stack) • [Getting started](#-getting-started) • [API](#-api-overview) • [Roadmap](#-roadmap) • [Contributing](#-contributing)

</div>

---

## About

**GearUp-Engine** is a full-stack motorbike rental platform — a Spring Boot REST API paired with a React SPA. It gives riders fast, no-friction booking, and gives operators the core tools they need to run a fleet: inventory, bookings, users, and payments, built to scale from a single shop to a city-wide service.

## ✨ Features

- 🏍️ **Bike inventory management** — add, update, and track availability across your fleet
- 📅 **Real-time booking** — reserve a bike for a date range with live availability checks
- 👤 **User authentication & roles** — JWT-based auth with separate flows for riders and admins
- 💳 **Payment & billing** — rental cost calculation based on duration and bike category
- 📊 **Admin dashboard** — manage bikes, view bookings, and monitor fleet utilization
- 🔍 **Search & filters** — find bikes by location, type, price range, and availability
- 📱 **Responsive UI** — works smoothly across desktop and mobile

> Building something specific? Open an issue or check the [roadmap](#-roadmap) — contributions are welcome.

## 🛠 Tech stack

| Layer | Technology |
|---|---|
| Backend | Java 17, Spring Boot 3, Spring Security, Spring Data JPA |
| Database | MySQL / PostgreSQL |
| Frontend | React 18, React Router, Axios |
| Styling | CSS Modules / Tailwind *(update to match your setup)* |
| Auth | JWT (JSON Web Tokens) |
| Build tools | Maven, npm |

## 🏗 Architecture

```
┌──────────────┐        REST/JSON        ┌────────────────────┐        ┌────────────┐
│   React SPA   │ ─────────────────────▶ │  Spring Boot API   │ ─────▶ │  Database  │
│  (Frontend)   │ ◀───────────────────── │   (Backend)         │ ◀───── │            │
└──────────────┘                         └────────────────────┘        └────────────┘
```

## 📁 Project structure

```
gearup-engine/
├── backend/
│   ├── src/main/java/com/gearupengine/
│   │   ├── controller/       # REST controllers
│   │   ├── service/          # Business logic
│   │   ├── repository/       # Spring Data JPA repositories
│   │   ├── model/            # Entities (Bike, Booking, User, ...)
│   │   ├── security/         # JWT & auth config
│   │   └── GearUpEngineApplication.java
│   ├── src/main/resources/
│   │   └── application.properties
│   └── pom.xml
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/         # Axios API calls
│   │   └── App.jsx
│   ├── public/
│   └── package.json
└── README.md
```

*(Adjust this tree once your actual folder layout is finalized — this reflects a typical Spring Boot + React split.)*

## 🚀 Getting started

### Prerequisites

- Java 17+
- Maven 3.8+
- Node.js 18+ and npm
- MySQL or PostgreSQL running locally (or a connection string to a hosted instance)

### 1. Clone the repository

```bash
git clone https://github.com/<your-username>/gearup-engine.git
cd gearup-engine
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
