# Atelier Market — Full-Stack E-Commerce Application

A full-stack MERN e-commerce web application built with **React.js**, **Node.js**, **Express.js**, **MongoDB**, **HTML**, **CSS**, and **JavaScript**.

## Features

- **Product Browsing**: Catalog grid with category filtering, keyword search, in-stock toggle, sorting (featured, price, top-rated, newest), pagination, and product detail views with specifications and customer reviews.
- **Authentication**: User registration, sign-in, JWT-based route protection, password hashing with `bcryptjs`, and editable user profile with saved default shipping address.
- **Shopping Cart**: Guest cart stored in `localStorage` that automatically merges into the user's persistent MongoDB cart upon sign-in, with live stock checks and server-verified pricing.
- **Checkout & Orders**: Shipping address capture, payment method selection (Card, UPI, Cash on Delivery), atomic inventory decrement with rollback protection, order confirmation receipts, order history, and order cancellation with stock restoration.

## Tech Stack

- **Frontend**: React 19, React Router, Vite, custom CSS
- **Backend**: Node.js, Express.js, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`
- **Database**: MongoDB with Mongoose ODM

## Project Structure

```
├── package.json
├── server/
│   ├── app.js
│   ├── server.js
│   ├── seed.js
│   ├── config/db.js
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── tests/
│   └── utils/
└── client/
    ├── index.html
    ├── vite.config.js
    ├── public/images/products/
    └── src/
        ├── api/client.js
        ├── context/
        ├── components/
        └── pages/
```

## Getting Started

### 1. Configure Environment

Review `server/.env` (created from `server/.env.example`):

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/ecommerce_db
JWT_SECRET=dev_ecommerce_jwt_secret_2026_key
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5173
```

### 2. Install Dependencies

```bash
npm run install:all
```

### 3. Seed MongoDB

Ensure MongoDB (`mongod`) is running locally on port `27017`, then run:

```bash
npm run seed
```

Demo accounts created by the seeder:
- **Customer**: `alex@ateliermarket.dev` / `Customer123!`
- **Admin**: `admin@ateliermarket.dev` / `Admin123!`

### 4. Run Development Servers

Start the backend API (`http://localhost:5000`) and Vite frontend (`http://localhost:5173`) in separate terminals:

```bash
npm run dev:server
npm run dev:client
```

### 5. Run Tests & Production Build

```bash
npm run test:server
npm run build:client
```
