# 🧭 Clarus – Personal Decision Tracking Web Application

Clarus helps you record the decisions you make, the options you weighed, and why you chose what you chose. Later, you come back and record what actually happened, so you can compare your **expectation with reality** and learn from it.

Built with **Java, Spring Boot, Spring Data JPA, Hibernate and MySQL**, with a simple web interface and a complete REST API.

![Clarus home page](screenshots/home.png)

## ✨ Features

- **Add and manage decisions:** create, view, edit and delete decision records
- **Record outcomes:** log what actually happened, lessons learned, and a 1–5 outcome rating
- **Expectation vs. reality:** see what you expected next to the real result
- **Search and filter:** by status, category or keyword, with pagination
- **Review reminders:** decisions past their review date show a "Review due" badge
- **Dashboard counts:** see how many decisions are in each stage
- **Validation and clear errors:** helpful messages for bad input
- **Responsive UI** with dark mode support, no Node.js or build step needed

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Language | Java 17 |
| Framework | Spring Boot 3 |
| Persistence | Spring Data JPA, Hibernate |
| Database | MySQL 8 |
| API | RESTful APIs, tested with Postman |
| Frontend | HTML, CSS, JavaScript (served by Spring Boot) |
| Build tool | Maven |
| Testing | JUnit 5, MockMvc, H2 (in-memory) |

## 📁 Project Structure

```
clarus/
├── pom.xml
├── Dockerfile / docker-compose.yml
├── postman/Clarus.postman_collection.json
└── src/
    ├── main/java/com/clarus/
    │   ├── controller/   REST endpoints
    │   ├── service/      business logic
    │   ├── repository/   Spring Data JPA repositories
    │   ├── model/        JPA entity and status enum
    │   ├── dto/          request and response objects
    │   └── exception/    global error handling
    ├── main/resources/
    │   ├── application.properties
    │   └── static/       web UI (index.html, css/, js/)
    └── test/             integration tests
```

## 🚀 Getting Started

### Prerequisites
- JDK 17 or higher
- Maven 3.8 or higher
- MySQL 8

### 1. Clone the repository
```bash
git clone https://github.com/jyotsana20/clarus.git
cd clarus
```

### 2. Configure the database
Make sure MySQL is running. The database `clarus_db` is created automatically.

The app uses `root` / `root` by default. If your MySQL password is different, set it before running.

**Windows (Command Prompt):**
```cmd
set DB_USERNAME=root
set DB_PASSWORD=your_password
```
**Mac / Linux:**
```bash
export DB_USERNAME=root
export DB_PASSWORD=your_password
```
Optional variables: `DB_HOST`, `DB_PORT`, `DB_NAME`, `SERVER_PORT`.

### 3. Run the application
```bash
mvn spring-boot:run
```

### 4. Open it
- **Web app:** http://localhost:8080
- **API base URL:** http://localhost:8080/api/decisions

### Run with Docker (optional)
```bash
docker compose up --build
```

### Run the tests
```bash
mvn test
```
Tests use an in-memory H2 database, so MySQL is not needed.

## 📡 REST API

Base URL: `http://localhost:8080/api/decisions`

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/decisions` | Create a decision |
| `GET` | `/api/decisions` | List decisions (supports filters and paging) |
| `GET` | `/api/decisions/{id}` | Get one decision |
| `PUT` | `/api/decisions/{id}` | Update a decision |
| `PATCH` | `/api/decisions/{id}/review` | Record the outcome |
| `DELETE` | `/api/decisions/{id}` | Delete a decision |
| `GET` | `/api/decisions/stats` | Count of decisions per status |

**Query parameters for `GET /api/decisions`:** `status`, `category`, `keyword`, `page`, `size`, `sort`

**Statuses:** `PENDING`, `DECIDED`, `REVIEWED`, `REVERSED`

### Example: create a decision
```bash
curl -X POST http://localhost:8080/api/decisions \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Accept the job offer in Pune?",
    "category": "Career",
    "optionsConsidered": "Stay; Accept Pune offer; Freelance",
    "chosenOption": "Accept Pune offer",
    "rationale": "Better growth and mentorship",
    "expectedOutcome": "Faster skill growth in one year",
    "confidenceLevel": 8,
    "decisionDate": "2026-12-30",
    "reviewDate": "2027-06-30",
    "status": "DECIDED"
  }'
```

### Example: record the outcome
```bash
curl -X PATCH http://localhost:8080/api/decisions/1/review \
  -H "Content-Type: application/json" \
  -d '{
    "actualOutcome": "Great move, learned a lot",
    "lessonsLearned": "Negotiate salary earlier",
    "outcomeRating": 4
  }'
```

### Error responses
| Code | Meaning |
|------|---------|
| `400` | Validation failed, with details for each field |
| `404` | Decision not found |
| `500` | Unexpected server error |

## 🗄️ Database

Tables are created automatically by Hibernate (`ddl-auto=update`). The `decisions` table stores:

| Column | Description |
|--------|-------------|
| `id` | Primary key |
| `title`, `description`, `category` | What the decision is about |
| `options_considered`, `chosen_option`, `rationale` | The reasoning |
| `expected_outcome`, `confidence_level` | Your expectation (1–10 confidence) |
| `decision_date`, `review_date` | Key dates |
| `status` | `PENDING`, `DECIDED`, `REVIEWED` or `REVERSED` |
| `actual_outcome`, `lessons_learned`, `outcome_rating` | Filled in at review (1–5 rating) |
| `created_at`, `updated_at` | Set automatically |

## 📬 Postman

Import `postman/Clarus.postman_collection.json` into Postman. Run **Create Decision** first, since it saves the new id for the other requests.

## 🔮 Future Improvements

- User accounts and login, so each person has a private journal
- Email reminders when a review date arrives
- Charts showing how well your decisions turn out over time
- Tags and file attachments

## 👩‍💻 Author

**Jyotsana**
GitHub: [@jyotsana20](https://github.com/jyotsana20)

## 📄 License

This project is licensed under the MIT License.