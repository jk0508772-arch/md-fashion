# MD Shop - Luxury Ladies Bags E-Commerce

A fully functional, beautiful multi-page e-commerce website for ladies' bags.

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

### Setup

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
# Edit .env with your MongoDB URI if needed
# Default: mongodb://localhost:27017/mdshop

# 3. Seed the database with products & demo users
npm run seed

# 4. Start the development server
npm run dev
```

Visit: **http://localhost:3000**

## Demo Accounts

| Role  | Email               | Password  |
|-------|---------------------|-----------|
| Admin | admin@mdshop.com    | admin123  |
| User  | user@mdshop.com     | user123   |

## Pages

| Page              | URL                    |
|-------------------|------------------------|
| Home              | /                      |
| Shop              | /shop                  |
| Product Detail    | /product/:id           |
| Cart              | /cart                  |
| Checkout          | /orders/checkout       |
| Order Confirm     | /orders/confirmation/:id |
| Login             | /auth/login            |
| Register          | /auth/register         |
| Wishlist          | /wishlist              |
| About             | /about                 |
| Contact           | /contact               |
| My Orders         | /orders/my-orders      |
| **Admin Panel**   | **/admin**             |

## Tech Stack

- **Backend**: Node.js + Express.js
- **Database**: MongoDB + Mongoose
- **Templating**: EJS
- **Auth**: express-session + bcryptjs
- **Styling**: Custom CSS (Playfair Display + Poppins)

## Features

- Product catalogue with filtering, sorting, search & pagination
- Add to cart / update quantity / remove items
- Session-based cart (no login required)
- User registration & login
- Wishlist (heart icon on products)
- Checkout with shipping address & payment method selection
- Order confirmation page
- My Orders history
- Product reviews & ratings
- Admin panel: dashboard stats, product CRUD, order management
- Fully responsive (mobile, tablet, desktop)
- Smooth animations & hover effects
- Flash message notifications
- Newsletter subscription section
