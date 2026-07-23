# GharKharcha – Smart Expense Tracker for Indian Households

A full-stack MERN (MongoDB, Express, React, Node.js) expense tracker built with an MVC architecture.

## Project Structure

```
ghar-kharcha/
├── backend/          # Node.js + Express + MongoDB API
└── frontend/         # React (Vite) + Tailwind CSS
```

## Features (v1.0 — as documented)

1. **Authentication** – Register, Login, Logout, Protected Routes, JWT
2. **Expense Management** – Add / Edit / Delete / View expenses
3. **Categories** – Milk, Grocery, Vegetables, Electricity, Rent, Petrol, EMI, Recharge, Medicine, Entertainment, Others
4. **Dashboard** – Total expense, monthly expense, budget remaining, recent transactions, highest spending category
5. **Budget** – Set monthly budget, budget used/remaining/percentage
6. **Search & Filter** – Search by name; filter by category, date, month; sort by latest/oldest/highest/lowest
7. **Reports** – Pie chart, bar chart, line chart (Recharts)

## Tech Stack

- **Frontend:** React.js (Vite), Tailwind CSS, React Router, Axios, Context API, React Hook Form, Recharts, React Icons
- **Backend:** Node.js, Express.js
- **Database:** MongoDB Atlas, Mongoose
- **Auth:** JWT, bcryptjs

## Getting Started

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env and add your MongoDB URI and JWT secret
npm run dev
```

Backend runs on `http://localhost:5000` by default.

### 2. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
# Edit .env if your backend runs on a different URL
npm run dev
```

Frontend runs on `http://localhost:5173` by default.

### 3. Environment Variables

**backend/.env**
```
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/gharkharcha
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

**frontend/.env**
```
VITE_API_BASE_URL=http://localhost:5000/api
```

## API Endpoints

### Authentication
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/profile` (protected)
- `PUT /api/auth/profile` (protected — update display name)

### Expenses
- `GET /api/expenses` (supports `?search=&category=&date=&month=&sort=`)
- `GET /api/expenses/:id`
- `POST /api/expense`
- `PUT /api/expense/:id`
- `DELETE /api/expense/:id`

### Budget
- `GET /api/budget`
- `PUT /api/budget`

### Dashboard
- `GET /api/dashboard`

### Categories
- `GET /api/categories`

## Deployment

- **Frontend** → Vercel
- **Backend** → Render
- **Database** → MongoDB Atlas

Set the `CLIENT_URL` env var on the backend to your deployed frontend URL, and `VITE_API_BASE_URL` on the frontend to your deployed backend API URL.

## Notes

This is v1.0 of the project, matching the original documentation exactly. Future (v2.0) features like Dark Mode, AI Expense Analysis, OCR Receipt Scanner, etc. are intentionally NOT included in this version.
