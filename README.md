# TaskFlow — Engineering Task Manager & REST API

[![CI - Build and Test](https://github.com/cezarnovaes/Task-Manager/actions/workflows/ci.yml/badge.svg)](https://github.com/cezarnovaes/Task-Manager/actions/workflows/ci.yml)
[![Java 21](https://img.shields.io/badge/Java-21%20LTS-orange.svg)](https://openjdk.org/)
[![Spring Boot 3.5](https://img.shields.io/badge/Spring%20Boot-3.5.7-6DB33F.svg)](https://spring.io/projects/spring-boot)
[![PostgreSQL 16](https://img.shields.io/badge/PostgreSQL-16-4169E1.svg)](https://www.postgresql.org/)
[![React + Vite](https://img.shields.io/badge/React%2019-Vite%20%2B%20TypeScript-06B6D4.svg)](https://vite.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE.txt)

A full-stack engineering task management platform featuring a production-ready **Java 21 / Spring Boot 3.5 REST API** (stateless JWT auth, dynamic JPA Specifications search, user-scoped analytics, OpenAPI 3 documentation, Docker Compose) paired with a sleek, Linear-inspired **React + TypeScript + Tailwind CSS** web client with an embedded **Live REST API Inspector**.

> **Live Interactive Demo:** [https://tasks.seusiteup.com.br](https://tasks.seusiteup.com.br)
> *(Opens directly in Interactive Demo Sandbox with zero signup wall — edits persist in `localStorage` while mirroring every Spring Boot REST request in the built-in API Inspector.)*

---

## Architecture Overview

```text
┌────────────────────────────────────────────────────────────────────────────┐
│                     React 19 + TypeScript + Vite + Tailwind                │
│   ┌──────────────┐   ┌───────────────────┐   ┌─────────────────────────┐   │
│   │ KPI Bar      │   │ Kanban & Table UI │   │ Live REST API Inspector │   │
│   └──────────────┘   └───────────────────┘   └─────────────────────────┘   │
│     • Interactive Demo Sandbox (localStorage) when VITE_API_URL is unset   │
│     • Live JWT Bearer Client when VITE_API_URL points to Spring Boot       │
└────────────────────────────────────┬───────────────────────────────────────┘
                                     │ HTTPS / JSON (Bearer JWT + CORS)
                                     ▼
┌────────────────────────────────────────────────────────────────────────────┐
│                   Spring Boot 3.5 API (Java 21 LTS)                        │
│                                                                            │
│   JwtAuthenticationFilter ──► SecurityFilterChain (Stateless / BCrypt)     │
│                                      │                                     │
│     ┌────────────────────────────────┴───────────────────────────────┐     │
│     ▼                       ▼                        ▼               ▼     │
│  AuthController       TaskController           UserController   HealthCtrl │
│  /api/auth/*          /api/tasks/**            /api/users/*     /api/health│
│                             │                                              │
│                             ▼                                              │
│                        TaskService                                         │
│         (Ownership Guards · JPA Specifications · Stats Aggregation)        │
│                             │                                              │
│                             ▼                                              │
│                Spring Data JPA + Hibernate (OSIV disabled)                 │
└────────────────────────────────────┬───────────────────────────────────────┘
                                     │ JDBC
                                     ▼
                ┌────────────────────────────────────────┐
                │  PostgreSQL 16 (Prod / Docker Compose) │
                │  H2 In-Memory  (Local Dev / CI Tests)  │
                └────────────────────────────────────────┘
```

---

## Key Features

### Backend (`Java 21` · `Spring Boot 3.5.7`)
- **Stateless JWT Security:** Spring Security 6 filter chain with HS256 JWT signing (`jjwt 0.12`), `BCryptPasswordEncoder`, and strict per-user tenant isolation on every task query and mutation.
- **Dynamic Filtering & Pagination:** Type-safe JPA `Specification<Task>` supporting case-insensitive keyword search (`q` across title, description, and category), `status`, `priority`, `category`, safe sort field whitelisting, and pagination.
- **Aggregated User Analytics (`GET /api/tasks/stats`):** Real-time server-computed totals grouped by workflow status and priority, completion rate percentage, and overdue count for active tasks.
- **Public Health Endpoint (`GET /api/health`):** Returns service status, identifier, JVM runtime version, and UTC timestamp for load balancers and container orchestrators.
- **Semantic Error Handling:** Centralized `@RestControllerAdvice` mapping domain exceptions to clean HTTP responses (`400`, `401`, `403`, `404`, `409`, `500`) with field-level Bean Validation feedback.
- **Interactive OpenAPI 3 / Swagger UI:** Full schema documentation and Bearer JWT authentication support at `/swagger-ui.html`.
- **Automated Test Suite:** 22 JUnit 5 + Mockito unit tests and full end-to-end `@SpringBootTest` MockMvc integration tests covering auth, CRUD, search/filters, stats, health, and cross-user isolation.

### Frontend (`React 19` · `TypeScript` · `Vite` · `Tailwind CSS`)
- **Zero-Friction Interactive Demo Mode:** Loads immediately with 8 realistic software-engineering tasks (including overdue alerts), persisting changes in `localStorage` with one-click **Reset Demo**.
- **Seamless Live API Switching:** Set `VITE_API_URL` to switch to JWT Sign In / Registration against a live Spring Boot backend.
- **KPI Analytics Bar:** Live overview of Total Tasks, In Progress, Completed, High/Urgent Priority, Completion Rate %, and Overdue count.
- **Kanban Board & Table Views:** Toggle between a 3-column workflow board (with 1-click status transitions) and a dense sortable table view.
- **Live REST API Inspector:** Collapsible side drawer recording every operation (`GET /api/tasks`, `POST /api/tasks`, `PUT /api/tasks/:id`, `DELETE /api/tasks/:id`, `GET /api/tasks/stats`, `GET /api/health`) with method badges, status codes, latency, and copyable JSON payloads.

---

## REST API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/health` | Public | Returns service health (`status`, `service`, `javaVersion`, `timestamp`) |
| `POST` | `/api/auth/register` | Public | Registers a new user and returns a signed JWT Bearer token |
| `POST` | `/api/auth/login` | Public | Authenticates credentials and returns a signed JWT Bearer token |
| `GET` | `/api/tasks` | Bearer JWT | Paginated task listing with dynamic search, filters, and sorting |
| `GET` | `/api/tasks/stats` | Bearer JWT | Aggregated metrics (`total`, `byStatus`, `byPriority`, `completionRate`, `overdueCount`) |
| `GET` | `/api/tasks/{id}` | Bearer JWT | Fetches a single task owned by the authenticated user |
| `POST` | `/api/tasks` | Bearer JWT | Creates a new task (`title`, `description`, `status`, `priority`, `category`, `dueDate`) |
| `PUT` | `/api/tasks/{id}` | Bearer JWT | Updates an existing task owned by the authenticated user |
| `DELETE` | `/api/tasks/{id}` | Bearer JWT | Permanently deletes a task owned by the authenticated user |

### Query Parameters for `GET /api/tasks`

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `q` | `string` | — | Case-insensitive keyword search across `title`, `description`, and `category` |
| `status` | `enum` | — | `PENDING`, `IN_PROGRESS`, `COMPLETED`, or `CANCELLED` |
| `priority` | `enum` | — | `LOW`, `MEDIUM`, `HIGH`, or `URGENT` |
| `category` | `string` | — | Exact category match (case-insensitive) |
| `page` | `integer` | `0` | Zero-based page index |
| `size` | `integer` | `20` | Items per page (`1`–`100`) |
| `sortBy` | `string` | `createdAt` | `createdAt`, `updatedAt`, `dueDate`, `priority`, `status`, `title`, `category` |
| `direction` | `string` | `DESC` | `ASC` or `DESC` |

---

## Quickstart (Docker Compose)

Spin up PostgreSQL 16 + the Spring Boot API with a single command:

```bash
docker compose up --build
```

- **API Base URL:** `http://localhost:8080`
- **Health Check:** `http://localhost:8080/api/health`
- **Swagger UI:** `http://localhost:8080/swagger-ui.html`

Override defaults via environment variables (`POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `JWT_SECRET`, `CORS_ALLOWED_ORIGINS`) as needed for production deployments.

---

## Local Development

### Prerequisites
- **Java 21 (JDK 21)**
- **Node.js 22+** & npm

### 1. Run the Backend (H2 in-memory dev profile)

```bash
cd backend

# Linux / macOS
./mvnw spring-boot:run

# Windows (PowerShell)
.\mvnw.cmd spring-boot:run
```

Run the full unit & integration test suite:

```bash
cd backend
./mvnw test      # or .\mvnw.cmd test on Windows
```

### 2. Run the Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

- By default (with `VITE_API_URL` unset), the app runs in **Interactive Demo Mode**.
- To connect to your local Spring Boot API, create `frontend/.env.local`:

```env
VITE_API_URL=http://localhost:8080
```

Build the static production bundle (`frontend/dist`):

```bash
cd frontend
npm run build
```

---

## Project Structure

```text
Task-Manager/
├── .github/workflows/ci.yml        # Parallel Backend (JDK 21) & Frontend (Node 22) CI
├── docker-compose.yml              # PostgreSQL 16 + Spring Boot API stack
├── backend/
│   ├── Dockerfile                  # Multi-stage Maven + Temurin 21 JRE Alpine image
│   ├── pom.xml                     # Spring Boot 3.5.7 / Java 21 dependencies
│   └── src/
│       ├── main/java/com/cezar/taskapi/
│       │   ├── config/             # SecurityConfig, CorsConfig, JwtFilter, OpenApi, ExceptionHandler
│       │   ├── controller/         # AuthController, TaskController, UserController, HealthController
│       │   ├── dto/                # Request/Response DTOs & Java 21 Records
│       │   ├── exception/          # Semantic domain exceptions (401/403/404/409)
│       │   ├── model/              # Task, User, TaskStatus, TaskPriority
│       │   ├── repository/         # JpaRepository + JpaSpecificationExecutor
│       │   └── service/            # AuthService, TaskService, UserService, JwtService
│       └── test/java/com/cezar/taskapi/
│           ├── controller/         # Web & End-to-End Integration Tests
│           └── service/            # Unit Tests (JUnit 5 + Mockito)
└── frontend/
    ├── src/
    │   ├── components/             # Header, KpiBar, FilterToolbar, KanbanBoard, TaskTable, TaskModal, ApiExplorerDrawer, AuthModal
    │   ├── data/                   # Realistic seeded engineering tasks
    │   ├── services/               # Dual-mode API client (Demo Sandbox & Live JWT REST)
    │   ├── types/                  # TypeScript API contracts
    │   └── utils/                  # Analytics & formatting helpers
    └── vite.config.ts
```

---

## Author

**Cezar Novaes**
- GitHub: [@cezarnovaes](https://github.com/cezarnovaes)
- LinkedIn: [Cezar Novaes](https://linkedin.com/in/cezar-novaes-12a898193/)

## License

This project is licensed under the [MIT License](LICENSE.txt).
