# GripInvest Mini Investment Platform (Backend)

## Quickstart (Docker)
```bash
docker compose up --build
# API at http://localhost:8080/api
# Health: GET http://localhost:8080/api/health
````

## Env

Copy `.env.example` → `.env` (if running locally). For Docker, env is in compose file.

## Prisma

```bash
npm run prisma:migrate
npm run seed
```

## Auth

* `POST /api/auth/signup` → { token, user, passwordAdvice }
* `POST /api/auth/login` → { token, user }
* `POST /api/auth/request-password-reset` (email)
* `POST /api/auth/reset-password` (email, otp, newPassword)

## Products

* `GET /api/products`
* `GET /api/products/recommend` (JWT)
* `POST /api/products` (admin via ADMIN_EMAILS)
* `PATCH /api/products/:id` (admin)
* `DELETE /api/products/:id` (admin)

## Wallet

* `GET /api/wallet` (JWT)
* `POST /api/wallet/topup { amount }` (JWT)

## Investments

* `POST /api/investments { product_id, amount }` (JWT)
* `GET  /api/investments/portfolio` (JWT) → includes AI insights

## Logs

* `GET /api/logs?userId=&email=` (JWT)
* `GET /api/logs/summary?userId=&email=` (JWT)

## Health

* `GET /api/health` → { service, db }

## AI usage notes

* Password strength feedback uses zxcvbn (source: Dropbox).
* Product description, recommendations, portfolio and error summaries use a lightweight heuristic or OpenAI if `OPENAI_API_KEY` is set.
* Email OTP via Nodemailer SMTP.

## Testing

```bash
npm run test:cov
# Coverage threshold is set to 75% lines/statements (see jest.config.ts).
```

## Docker logs

```bash
docker logs -f gripinvest_winter_internship_backend-backend-1
```

## API Docs (Swagger)
- UI: http://localhost:8080/api/docs
- JSON: http://localhost:8080/api/docs-json  *(auto-served by Nest SwaggerModule)*

## Security
- HTTP headers via Helmet (main.ts).
- Rate limiting on `/api/auth/*` (env: `RATE_LIMIT_WINDOW_MINUTES`, `RATE_LIMIT_MAX`).
- JWT issuer/audience validated and 60m TTL; configure `JWT_SECRET`, `JWT_ISSUER`, `JWT_AUDIENCE`.

## SMTP (OTP)
- For port 465, set `secure: true` (implicit TLS).
- For port 587 (default), the transport will use STARTTLS with `requireTLS: true`.
