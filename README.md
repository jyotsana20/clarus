# Clarus – Personal Decision Tracking Web Application

Clarus is a Java/Spring Boot backend for recording the decisions you make, the options you weighed,
why you chose what you chose, and – later – how things actually turned out. Reviewing past decisions
helps you learn from them.

## Tech Stack
Java 17 · Spring Boot 3 · Spring Data JPA · Hibernate · MySQL 8 · REST APIs · Postman · Maven

## Features
- Full CRUD REST API for decision records
- Review workflow (`PATCH /{id}/review`) to log actual outcome, lessons learned and a 1–5 rating
- Filtering by status / category, keyword search, pagination and sorting
- Stats endpoint (count of decisions per status)
- Bean Validation, consistent JSON error responses
- Swagger UI, Postman collection, integration tests (H2), Docker support

## Project Structure
```
clarus/
├── pom.xml
├── Dockerfile / docker-compose.yml
├── postman/Clarus.postman_collection.json
└── src/main/java/com/clarus
    ├── controller/   REST endpoints
    ├── service/      business logic
    ├── repository/   Spring Data JPA
    ├── model/        JPA entity + enum
    ├── dto/          request/response records
    └── exception/    global error handling
```

## Prerequisites
- JDK 17+
- Maven 3.8+
- MySQL 8 (or Docker)

## Run locally

### Option A – Docker (everything)
```bash
docker compose up --build
```
API at http://localhost:8080

### Option B – Local MySQL
1. Make sure MySQL is running (the database `clarus_db` is auto-created).
2. Set credentials if different from `root/root`:
   ```bash
   export DB_USERNAME=root
   export DB_PASSWORD=yourpassword
   # optional: DB_HOST, DB_PORT, DB_NAME
   ```
3. Start the app:
   ```bash
   mvn spring-boot:run
   ```

Tip: run only MySQL in Docker with `docker compose up -d mysql`, then `mvn spring-boot:run`.

### Tests
```bash
mvn test
```
Tests use an in-memory H2 database – no MySQL needed.

## API Reference
Base URL: `http://localhost:8080/api/decisions`

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST   | `/api/decisions` | Create a decision |
| GET    | `/api/decisions` | List (params: `status`, `category`, `keyword`, `page`, `size`, `sort`) |
| GET    | `/api/decisions/{id}` | Get one decision |
| PUT    | `/api/decisions/{id}` | Update a decision |
| PATCH  | `/api/decisions/{id}/review` | Record outcome review |
| DELETE | `/api/decisions/{id}` | Delete a decision |
| GET    | `/api/decisions/stats` | Counts per status |

Statuses: `PENDING`, `DECIDED`, `REVIEWED`, `REVERSED`.

### Example
```bash
curl -X POST http://localhost:8080/api/decisions \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Accept the job offer in Pune?",
    "category": "Career",
    "optionsConsidered": "Stay; Accept Pune offer; Freelance",
    "chosenOption": "Accept Pune offer",
    "rationale": "Better growth and mentorship",
    "expectedOutcome": "Faster skill growth in 1 year",
    "confidenceLevel": 8,
    "decisionDate": "2026-12-18",
    "reviewDate": "2027-06-18",
    "status": "DECIDED"
  }'
```

Review it later:
```bash
curl -X PATCH http://localhost:8080/api/decisions/1/review \
  -H "Content-Type: application/json" \
  -d '{"actualOutcome":"Great move","lessonsLearned":"Negotiate salary earlier","outcomeRating":4}'
```

Validation errors return `400` with field details; unknown ids return `404`.

## Postman
Import `postman/Clarus.postman_collection.json` (uses `{{baseUrl}}` = `http://localhost:8080`).
Run **Create Decision** first – it stores `decisionId` for the other requests.

## Swagger UI
http://localhost:8080/swagger-ui.html

## License
MIT
