# Midori Art House - Frontend

A modern, responsive e-commerce frontend built with React, Vite, and Tailwind CSS.

## Features

- 🎨 **Modern UI/UX** - Beautiful, responsive design with Tailwind CSS
- 🛒 **Shopping Cart** - Guest cart and user cart with automatic merging
- 🔐 **Authentication** - User login/signup with cart merging
- 📱 **Responsive** - Mobile-first design
- 🎯 **Product Types** - Support for Paintings, jewellery, Crafts, and Key Holders
- 👨‍💼 **Admin CMS** - Complete admin panel for managing products and orders
- 🛍️ **Checkout Flow** - Complete order and payment flow

## Getting Started

### Installation

```bash
cd frontend
npm install
```

### Development

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

### Build

```bash
npm run build
```

## Project Structure

```
src/
├── components/       # Reusable components
│   ├── admin/       # Admin components
│   ├── common/      # Common components
│   ├── layout/     # Layout components
│   └── products/   # Product-related components
├── contexts/        # React Context providers
├── layouts/         # Page layouts
├── pages/           # Page components
│   ├── admin/      # Admin pages
│   └── user/       # User-facing pages
└── utils/           # Utility functions
```

## Environment Variables

Create a `.env` file:

```
VITE_API_URL=http://localhost:3000/api
```

## Features Overview

### User Site
- Home page with hero, categories, and featured items
- Product listing pages (Paintings, jewellery, Crafts, Key Holders)
- Product detail pages
- Shopping cart (guest and authenticated)
- Checkout and order placement
- Order history
- User authentication

### Admin CMS
- Dashboard with statistics
- Product management (CRUD) for all product types
- Order management
- Responsive admin panel

## API Integration

All API calls are handled through `src/utils/api.js` with proper error handling and authentication.
