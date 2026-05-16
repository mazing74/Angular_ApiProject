# Nexora Gear — Angular E-Commerce Frontend

Angular frontend for a full e-commerce system backed by the ASP.NET Core API in the companion backend project.

The app supports customer shopping flows, seller inventory management, admin operations, guest checkout, Stripe-based checkout UI, light/dark themes, and role-aware navigation.

## Tech Stack

- Angular 21
- TypeScript
- Bootstrap 5
- RxJS
- Stripe.js
- ASP.NET Core API backend

## Main Features

### Customer

- Register, login, resend email confirmation
- Browse products with search, category filters, rating filters, price filters, and pagination
- View product details and customer reviews
- Add products to cart and wishlist
- Guest cart support
- Checkout with:
  - Credit card / Stripe
  - PayPal demo flow
  - Wallet demo flow
  - Cash on delivery
- Profile management:
  - Full name
  - Saved addresses
  - Default address
  - Saved payment method label
  - Order history and order details

### Seller

- Seller onboarding
- Seller approval state
- Inventory management
- Create, edit, and delete products
- Upload product images
- View and update seller order statuses

### Admin

- User management
- Activate account / suspend / soft delete users
- Seller approval
- Category management
- Banner management
- Global order management

### Shared UI

- Responsive dark/light mode
- Hero banner carousel
- Toast notifications
- 404 page
- Role-aware dashboards and menus
- Loading and success payment overlays

## Project Structure

```text
src/
  app/
    core/
      services/        API-facing services
      guards/          auth and role guards
      interceptors/    auth token interceptor
    features/
      admin/
      auth/
      cart/
      catalog/
      home/
      profile/
      seller/
      wishlist/
    shared/            reusable UI pieces
  Components/
    header/
    footer/
```

## Routes

| Route | Purpose |
|---|---|
| `/` | Home page |
| `/store` | Product catalog |
| `/product/:id` | Product details |
| `/cart` | Shopping cart |
| `/checkout` | Checkout |
| `/wishlist` | Wishlist |
| `/profile/*` | Customer profile pages |
| `/seller/*` | Seller dashboard |
| `/admin/*` | Admin dashboard |
| `/auth/login` | Login |
| `/auth/register` | Register |
| `/404` | Not found page |

## Backend Connection

The frontend expects the API at:

```ts
https://localhost:61124/api
```

Configured in:

```text
src/environments/environment.ts
```

Before running the Angular app, make sure the backend API is running and Swagger is available at:

```text
https://localhost:61124/swagger/index.html
```

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Start the Angular app

```bash
npm start
```

Then open:

```text
http://localhost:4200
```

### 3. Build

```bash
npm run build
```

### 4. Run tests

```bash
npm test
```

## Important API Notes

- The app uses JWT authentication for protected routes.
- Customer, seller, and admin views are separated by role guards.
- Guest carts are stored with session identity and can be merged into the customer cart after login.
- Uploaded product images are served from the backend.
- Product reviews are fetched from the API; products without real reviews currently receive backend-provided mock reviews so rating counts remain visible in demo mode.

## Payment Notes

- Stripe is integrated through Stripe Elements / Checkout Session flow.
- PayPal and wallet screens currently act as demo payment flows.
- Saved card details in the profile store only a display label such as brand and last four digits; real card entry stays inside Stripe’s secure payment UI.

## Environment Configuration

Current environment file:

```ts
export const environment = {
  production: false,
  apiBaseUrl: 'https://localhost:61124/api',
  stripePublishableKey: 'your_publishable_key_here',
};
```

For deployment, replace local URLs and use environment-specific configuration.

## Development Notes

- Product list pages use server-side pagination with 10 products per page.
- The theme choice is persisted in local storage.
- Toast messages are shown in the bottom-right corner.
- Some legacy demo components still exist under `src/Components/body` and are not central to the current storefront flow.

## Suggested Demo Checklist

1. Register or log in as a customer
2. Browse the store and filter products
3. Add products to wishlist and cart
4. Complete checkout
5. View profile addresses, saved payment method, and order history
6. Log in as seller and manage inventory
7. Log in as admin and manage users, sellers, categories, banners, and orders

