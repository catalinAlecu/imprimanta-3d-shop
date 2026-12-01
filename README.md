# 3D Printer Shop — Full-Stack E-Commerce Web Application

A full-stack e-commerce web application built for selling 3D printers (FDM, SLA, Industrial) and managing inventory. The project follows the **MVC (Model-View-Controller)** architecture with **Server-Side Rendering (SSR)**, persistent MongoDB sessions, anti-bot registration protection, cloud media hosting, a dedicated **Inventory & Order Manager** dashboard, and an **AdminJS** panel optimized for serverless deployment on **Vercel**.

## Core Features

### Customer Experience

* **Dynamic Catalog (`/models`)**: Server-side category filtering (`req.query.categorie`), automatic sorting (in-stock items listed first, out-of-stock items at the bottom), and real-time stock status badges (green for available, yellow for low stock `<= 2`, red for out of stock).
* **Product Detail Page (`/imprimanta/:id`)**: Responsive Bootstrap 5 layout, Cloudinary CDN images, newline-separated technical specifications rendered as structured lists (`<ul><li>`), and automatic cart button disabling when stock reaches `0`.
* **Stock-Synchronized Shopping Cart (`/cart`)**: Stored in persistent sessions (`express-session` + `MongoStore`) and synchronized with live MongoDB stock on every page load—automatically removes out-of-stock items, caps quantities to available stock, and disables the `+` button once the maximum stock is reached.
* **Checkout & Two-Layer Validation (`/checkout`)**: Auto-fills shipping details from the user's profile, enforces both HTML5 (`pattern`, `inputmode`, `maxlength`) and server-side Regex validation for phone numbers (`+40` / `0` + 9 digits) and 6-digit postal codes, decrements product stock on order placement, and preserves form inputs on validation errors.
* **Order History (`/comenzile-mele`)**: Tracks order statuses (`In asteptare`, `In curs de livrare`, `Livrata`) and allows customers to confirm delivery.

### Authentication & Security

* **Secure Registration (`/register` & `POST /api/register`)**: Password hashing via `bcryptjs` (salt 10), server-side **Cloudflare Turnstile** anti-bot verification, and automated welcome emails (`utils/email.js`).
* **Persistent Sessions & Role-Based Access**: Sessions stored in MongoDB (`user_sessions` for customers/managers, `sessions` for AdminJS), with role separation (`user`, `gestionar`, `admin`).

### Manager & Admin Dashboards

* **Order Management (`/gestionar/comenzi`)**: Protected by `esteGestionar` middleware, featuring KPI summaries, status filtering, search (by order ID, customer, phone, or city), individual status updates, and bulk actions (`mass-action`).
* **Inventory Management (`/gestionar/stocuri`)**: Displays available stock versus units currently in delivery, low-stock alerts (`<= 2`), category filtering, and quick stock updates (automatically toggling product availability).
* **AdminJS Panel (`/admin`)**: Full CRUD interface for `Imprimanta`, `Category`, `User`, and `Comanda`, `textarea` support for specifications, direct **Cloudinary** uploads (`imprimante3d/` folder), and inline React component bundling (`/admin/frontend/assets/components.bundle.js`) for full Vercel serverless compatibility.

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Backend** | Node.js (ES Modules — `import`/`export`), Express.js, `dotenv` |
| **Database** | MongoDB Atlas, Mongoose (ODM) |
| **Sessions & Auth** | `express-session`, `connect-mongo` (`MongoStore`), `bcryptjs` |
| **Security & Email** | Cloudflare Turnstile API, custom `utils/email.js` module |
| **CMS & Media** | AdminJS, `@adminjs/express`, `@adminjs/mongoose`, `@adminjs/upload`, Cloudinary v2 |
| **Frontend** | EJS (SSR), Bootstrap 5, custom CSS3 (`public/style.css` — dark theme, Glassmorphism, Material inputs) |
| **Deployment** | Vercel (Serverless Node.js) |

## Project Architecture

The application maintains strict separation of concerns (**MVC**) and avoids inline CSS—all custom styling is centralized in `public/style.css` and loaded with dynamic cache-busting (`/style.css?v=<%= Date.now() %>`).

```text
proiect-imprimante-3d/
├── server.js                  # Entry point: Express app, page & API routes, sessions, CloudinaryProvider, AdminJS, Vercel export
├── .env                       # Local environment variables (excluded from Git)
├── models/
│   ├── imprimanta.js          # Mongoose model: product (marca, model, tehnologie, stare, pret, stoc, disponibil, categorie, detaliiSuplimentare, imagine)
│   ├── categorie.js           # Mongoose model: Category (name)
│   ├── user.js                # Mongoose model: User (username, email, password, role, phone, address)
│   └── comanda.js             # Mongoose model: Comanda (user, produse, total, phone, address, status, verificata, confirmedByClient)
├── utils/
│   └── email.js               # Welcome email utility (sendFirstEmail)
├── public/
│   ├── style.css              # Centralized custom stylesheet (dark theme, glassmorphism, cart/checkout/out-of-stock styles)
│   └── images/                # Static assets (favicon, fallback image)
└── views/
    ├── partials/              # Reusable templates (navbar.ejs, footer.ejs)
    ├── index.ejs              # Landing page (Hero video, About section, glassmorphism cards)
    ├── models.ejs             # Product catalog with category filtering and stock indicators
    ├── imprimanta.ejs         # Individual product details page
    ├── cart.ejs               # Shopping cart with stock-capped quantity controls
    ├── checkout.ejs           # Checkout form and order summary
    ├── comanda-confirmata.ejs # Order confirmation page
    ├── comenzile-mele.ejs     # Customer order history and delivery confirmation
    ├── gestionar-comenzi.ejs  # Manager dashboard — orders
    ├── gestionar-stocuri.ejs  # Manager dashboard — inventory
    ├── register.ejs           # Registration page (Material Design + Cloudflare Turnstile)
    └── login.ejs              # Login page
```

## Data Models (MongoDB / Mongoose)

* **`Imprimanta`**: Stores product data (`marca`, `model`, `tehnologie`, `stare`, `pret`, `descriere`, `detaliiSuplimentare`, `stoc`, `disponibil`, `categorie` reference, and `imagine` as Cloudinary `public_id`).
* **`Category`**: Stores catalog categories (`name`), populated via `Imprimanta.find().populate('categorie', 'name')`.
* **`User`**: Stores account credentials (`username`, `email`, hashed `password`, `role`: `user` / `gestionar` / `admin`) along with saved shipping details (`phone`, `address`).
* **`Comanda`**: Stores ordered product snapshots (`produse[]`), `total`, `phone` (Regex-validated String), `address`, `status` (`In asteptare` -> `In curs de livrare` -> `Livrata`), and confirmation flags.

## Main Routes

| Method & Route | Description |
| :--- | :--- |
| `GET /`, `/models`, `/imprimanta/:id` | Home page, filterable catalog (`?categorie=...`), and product detail page |
| `GET /register`, `/login`, `/logout` | Authentication pages and session termination |
| `POST /api/register`, `POST /api/login` | JSON authentication endpoints (Turnstile + bcrypt + session) |
| `GET /cart`, `POST /cart/add/:id`, `/cart/update/:id/:action`, `/cart/remove/:id` | Shopping cart management with live MongoDB stock validation |
| `GET /checkout`, `POST /checkout` | Order checkout, Regex validation, stock deduction, and cart clearing |
| `GET /comenzile-mele`, `POST /comenzile-mele/:id/confirmare-livrare` | Customer order history and delivery confirmation |
| `GET /gestionar/comenzi`, `POST .../in-livrare`, `.../livrata`, `.../mass-action` | Manager order processing routes |
| `GET /gestionar/stocuri`, `POST /gestionar/stocuri/:id/update` | Manager inventory management routes |
| `USE /admin` | Authenticated AdminJS panel with Cloudinary image uploads |

## Local Setup

### 1. Clone and install dependencies

```bash
git clone <repository-url>
cd proiect-imprimante-3d
npm install
```

### 2. Configure environment variables (`.env`)

Create a `.env` file in the project root with the following variables:

```env
MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/<db>
SESSION_SECRET=your_session_secret
COOKIE_SECRET=your_adminjs_cookie_secret

ADMIN_EMAIL=admin@domain.com
ADMIN_PASSWORD=your_admin_password

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

TURNSTILE_SECRET_KEY=your_cloudflare_turnstile_secret
PORT=3000
NODE_ENV=development
```

### 3. Run the application

```bash
npm start
# or with nodemon in development:
npx nodemon server.js
```

The application will be available at `http://localhost:3000`, and the AdminJS dashboard at `http://localhost:3000/admin`.

## Deployment on Vercel

`server.js` exports the Express instance directly (`export default app;`) and only starts `app.listen()` when `NODE_ENV !== 'production'`. To deploy on Vercel:

1. Add all environment variables from `.env` under **Vercel Project Settings -> Environment Variables** (with `NODE_ENV=production`).
2. Add your production Vercel domain to the allowed domains list in the **Cloudflare Turnstile Dashboard**.
3. AdminJS upload components are served inline via `/admin/frontend/assets/components.bundle.js`, removing the need for a local `.adminjs` build directory on serverless runtimes.
