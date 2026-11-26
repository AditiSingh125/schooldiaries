# schooldairies Backend

**Enterprise Multi-Tenant School ERP SaaS Platform**

schooldairies is a production-ready Node.js/Express API powering school management — students, faculty, attendance, examinations, timetables, notifications, and multi-tenant college administration.

## Tech Stack

- **Runtime:** Node.js + TypeScript
- **Framework:** Express 5
- **Database:** MongoDB (Mongoose)
- **Auth:** JWT + bcrypt (RBAC)
- **Docs:** OpenAPI 3 / Swagger UI
- **Security:** Helmet, rate limiting, CORS hardening

## Quick Start

```bash
cp .env.example .env
# Edit .env with your credentials

npm install
npm run seed        # Create super admin
npm run dev         # Development server
npm run build       # Production build
npm start           # Run compiled server
npm run test:api    # API health check suite
```

## API Documentation

Once running:

```
http://localhost:8080/api/docs
```

## Project Structure

```
src/
├── models/          # Feature modules (routes, services, validations)
├── dao/             # Data access layer
├── middlewares/     # Auth, security, tenant, upload, logging
├── utils/           # JWT, Firebase, helpers
└── docs/            # OpenAPI YAML specs

lib/
├── models/          # Mongoose schemas
├── schemas/         # TypeScript interfaces
├── enums/           # Shared enums
└── constants/       # Brand & app constants
```

## Authentication

```bash
POST /api/auth/login
{ "email": "admin@schooldairies.com", "password": "your-password" }
```

Use the returned JWT:

```
Authorization: Bearer <token>
```

## Multi-Tenant Headers

Central admins operating on behalf of a college:

```
x-college-id: <collegeObjectId>
x-branch-id:  <branchObjectId>   # optional
```

## Security

- JWT issuer/audience validation
- Rate limiting (API + auth endpoints)
- Helmet security headers
- File upload type/size restrictions
- Password hashing via bcrypt in auth service
- Sensitive field sanitization in logs

## License

Proprietary — © schooldairies. All rights reserved.

## Support

- Email: support@schooldairies.com
- Website: https://schooldairies.com
