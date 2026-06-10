# 🚢 Boat Reservation Management System

Full-stack web application built with Node.js, Express, Oracle DB, React + Tailwind CSS.

---

## 📁 Project Structure

```
boat-reservation/
├── backend/          → Node.js + Express API
├── frontend/         → React + Vite + Tailwind
├── database/         → Oracle SQL scripts
└── README.md
```

---

## ⚙️ Setup Instructions

### 1. Database (Oracle SQL Developer)

Run scripts in this order:
```
1. database/01_schema.sql    → Tables, sequences, triggers, views
2. database/02_procedures.sql → Stored procedures
3. database/03_seed.sql       → Sample data
4. database/04_indexes.sql    → Performance indexes
```

> Note: Files `07_` and `08_` are legacy migrations already included in `01_schema.sql`. Do not run them separately.

### 2. Backend Setup

```bash
cd backend
npm install

# Copy env file and fill in your values
cp .env.example .env
# Edit .env with your Oracle credentials and Gmail App Password

npm run dev
```

Backend runs on: http://localhost:5000

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on: http://localhost:5173

---

## 🔑 Default Admin Login

After running seed data, create admin via Oracle SQL:

```sql
-- First register via frontend, then promote to admin:
UPDATE USERS SET role = 'admin', is_verified = 1 WHERE email = 'your@email.com';
COMMIT;
```

---

## 📧 Gmail App Password Setup

1. Go to Google Account → Security
2. Enable 2-Factor Authentication
3. Go to App Passwords → Generate password for "Mail"
4. Paste that password in `.env` as `EMAIL_PASS`

---

## 🛠️ Tech Stack

| Layer      | Technology                    |
|------------|-------------------------------|
| Database   | Oracle 21c + SQL Developer    |
| Backend    | Node.js + Express.js          |
| ORM/Driver | oracledb (Oracle official)    |
| Auth       | JWT + bcryptjs                |
| Email      | Nodemailer (Gmail SMTP)       |
| PDF        | PDFKit                        |
| Frontend   | React 18 + Vite               |
| Styling    | Tailwind CSS                  |
| HTTP       | Axios                         |

---

## 🌐 API Endpoints

### Auth
| Method | Route | Description |
|--------|-------|-------------|
| POST | /api/auth/register | Register user |
| GET | /api/auth/verify-email/:token | Verify email |
| POST | /api/auth/login | Login |
| POST | /api/auth/forgot-password | Forgot password |
| POST | /api/auth/reset-password/:token | Reset password |
| GET | /api/auth/profile | Get profile |
| PUT | /api/auth/profile | Update profile |
| PUT | /api/auth/change-password | Change password |

### Boats
| Method | Route | Description |
|--------|-------|-------------|
| GET | /api/boats | List boats (with filters) |
| GET | /api/boats/suggestions | Search autocomplete |
| GET | /api/boats/stats/public | Public stats (home page) |
| GET | /api/boats/availability | Check availability |
| GET | /api/boats/:id | Single boat with reviews |
| POST | /api/boats | Add boat (admin) |
| PUT | /api/boats/:id | Update boat (admin) |
| DELETE | /api/boats/:id | Remove boat (admin) |

### Reservations
| Method | Route | Description |
|--------|-------|-------------|
| POST | /api/reservations | Create booking |
| GET | /api/reservations/my | My bookings |
| GET | /api/reservations/my/:id | Single booking detail |
| PUT | /api/reservations/:id/cancel | Cancel booking |
| GET | /api/reservations/all | All bookings (admin, paginated) |
| GET | /api/reservations/detail/:id | Booking detail (admin) |
| PUT | /api/reservations/:id/status | Update status (admin) |

### Payments
| Method | Route | Description |
|--------|-------|-------------|
| GET | /api/payments/fields | Get method fields |
| GET | /api/payments/account/:method | Get account details |
| POST | /api/payments | Record payment |
| GET | /api/payments/my | My payments |
| GET | /api/payments/invoice/:id | Download invoice PDF |
| GET | /api/payments/all | All payments (admin) |
| POST | /api/payments/:id/approve | Approve payment (admin) |
| POST | /api/payments/:id/reject | Reject payment (admin) |
| POST | /api/payments/:id/refund | Refund payment (admin) |

### Reviews
| Method | Route | Description |
|--------|-------|-------------|
| POST | /api/reviews | Add review |
| GET | /api/reviews/boat/:id | Boat reviews |
| GET | /api/reviews/all | All reviews (admin) |
| DELETE | /api/reviews/:id | Delete review (admin) |

### Admin
| Method | Route | Description |
|--------|-------|-------------|
| GET | /api/admin/dashboard | Dashboard stats |
| GET | /api/admin/users | All users |
| PUT | /api/admin/users/:id/ban | Ban/unban user |
| GET | /api/admin/revenue | Revenue report |
| GET | /api/admin/messages | Contact messages |
| PUT | /api/admin/messages/:id/read | Mark message read |
| GET | /api/admin/settings | Get settings |
| PUT | /api/admin/settings | Update settings |

### Other
| Method | Route | Description |
|--------|-------|-------------|
| GET | /api/health | Health check |
| GET | /api/notifications | User notifications |
| POST | /api/contact | Submit contact form |

---

## ✅ Features Checklist

- [x] Email verification on registration
- [x] JWT authentication
- [x] Forgot/Reset password via email
- [x] Boat listing with search & filters
- [x] Booking with availability check (stored procedure)
- [x] Booking confirmation email
- [x] Cancel reservation with email notification
- [x] Payment recording + invoice PDF download
- [x] Reviews & ratings system
- [x] Admin dashboard with stats
- [x] Admin: manage boats, bookings, users
- [x] Ban/unban users
- [x] Oracle triggers, sequences, views, stored procedures
