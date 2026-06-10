# Nexachain Backend

Express/MongoDB backend for the investment and referral assessment.

## Setup

```bash
npm install
npm run dev
```

Create `.env` from `.env.example`.

Required variables:

- `MONGODB_URI`
- `DB_NAME`
- `JWT_SECRET`
- `PORT`
- `CORS_ORIGIN`
- `CRON_TIMEZONE`
- `ENABLE_CRON`

## API

Base URL: `/api/v1`

### Auth

- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/logout`
- `GET /auth/me`

Register body:

```json
{
  "fullName": "Demo User",
  "email": "demo@example.com",
  "mobileNumber": "9999999999",
  "password": "password123",
  "referralCode": "OPTIONAL"
}
```

Login body:

```json
{
  "email": "demo@example.com",
  "password": "password123"
}
```

### Investments

- `POST /investments`
- `GET /investments`

Create body:

```json
{
  "investmentAmount": 10000,
  "planName": "Starter",
  "durationDays": 180,
  "dailyRoiPercentage": 1
}
```

### Dashboard

- `GET /dashboard`

Returns total investments, investment count, active investments, daily ROI, total ROI earned, total level income earned, wallet balance, ROI history, and referral income history.

### Referrals

- `GET /referrals/direct`
- `GET /referrals/tree`

## Business Logic Assumptions

- Referral income is paid when an investment is created.
- Level income rates are configured in `src/constants.js`.
- Daily ROI is credited for active investments through the cron job.
- ROI idempotency is enforced by a unique index on `investment + roiDate`.
- Referral income idempotency is enforced by a unique index on `receiver + generatedBy + investment + level`.
