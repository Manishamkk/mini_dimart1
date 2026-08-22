# Security notes

- Passwords are hashed using BCrypt; raw passwords are never persisted.
- APIs use stateless bearer tokens and role checks for staff/admin operations.
- Request DTO validation rejects invalid quantities, email addresses and required fields.
- Product stock is checked again at checkout, not only when an item enters the cart.
- Database credentials and JWT signing material are environment variables.
- CORS is restricted to the configured frontend origin.

Known limitation for this assessment bundle: JWT access tokens are intentionally short and there is no refresh-token store. Add refresh-token rotation, rate limiting, HTTPS-only deployment, database migrations and centralized audit storage before production.