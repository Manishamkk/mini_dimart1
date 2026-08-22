# Mini D-Mart

Full-stack grocery store assessment starter: React + Vite frontend and Java 17 Spring Boot REST API with JPA/Hibernate and MySQL.

## Features

- Responsive grocery storefront with search, category chips, stock badges and a quick-add cart
- Customer registration/login, role-aware API security, cart quantity validation and checkout
- Delivery or scheduled store pickup, order history and status timeline
- Staff inventory/order overview endpoints and seed data
- Global API error responses, validation, BCrypt passwords and environment-based database secrets

## Project structure

```
mini-dmart/
  backend/       Import this Maven project into Eclipse / Spring Tool Suite
  frontend/      npm install && npm run dev
```

## Run locally

1. Install JDK 17+, Maven 3.9+, Node.js 18+, and MySQL 8+.
2. Create a database: `CREATE DATABASE mini_dmart;`
3. In `backend/src/main/resources/application.yml`, change the local username/password, or export `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD`.
4. Run backend from Eclipse as `MiniDmartApplication`, or:
   `cd backend && mvn spring-boot:run`
5. Run frontend:
   `cd frontend && npm install && npm run dev`
6. Open http://localhost:5173.

The backend seeds demo products and users on first run. Demo accounts:

| Role | Email | Password |
|---|---|---|
| Customer | customer@dmart.local | password |
| Staff | staff@dmart.local | password |
| Admin | admin@dmart.local | password |

For production, replace demo passwords and set `JWT_SECRET` to a long random value.

## API quick reference

`POST /api/auth/register`, `POST /api/auth/login`, `GET /api/products`, `GET /api/products/{id}`, `POST /api/orders`, `GET /api/orders/my`, `PATCH /api/orders/{id}/cancel`, `GET /api/staff/summary`.

## Notes

The frontend runs independently during development. Configure `VITE_API_URL` when the API is not on `http://localhost:8080`. Never commit `.env` or real credentials.