# Mini Shop — Mobile App

Expo React Native + TypeScript mobile app for MiniShop.

## Setup

```bash
npm install
cp .env.example .env
# Fill in your Supabase credentials and API URL
npx expo start
```

## Environment Variables

```
EXPO_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
EXPO_PUBLIC_API_URL=http://localhost:3000
```

> **Note:** For physical device testing, replace `127.0.0.1` / `localhost` with your machine's local IP (e.g. `192.168.1.x`).

## Test Credentials

| Role | Email | Password |
|---|---|---|
| Customer | customer@minishop.com | Customer123! |
| Admin | admin@minishop.com | Admin123! |

## Features

- **Authentication**: Login, Register, Forgot Password (Supabase Auth)
- **JWT** stored in Expo SecureStore with auto-logout on expiry
- **Shop**: Product grid with search + category filter, pull-to-refresh, loading skeletons
- **Product Detail**: Full detail page with quantity selector and add-to-cart
- **Cart**: Item list, quantity controls, subtotal, checkout
- **Checkout**: Order placement via API with confirmation screen
- **Orders**: Full order history with status badges and expandable item details
- **Profile**: User info, logout
- **Dark/Light theme** based on system preference

## Tech Stack

- Expo SDK (latest) + Expo Router
- React Native + TypeScript
- Zustand (cart & auth state)
- Expo SecureStore (JWT persistence)
- Supabase JS (auth)
