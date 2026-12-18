# Delivro — MERN Stack Food Delivery Application

Delivro is a two-sided food ordering application designed to connect customers with restaurants. Customers can discover nearby restaurants, browse menus, add food to a cart, save delivery addresses and follow order progress. Restaurant owners can register a restaurant, maintain its menu and photos, manage incoming orders and view dashboard metrics.

Delivro is an existing development project intended for demonstration and review. The implementation includes persistent data for users, restaurants, products and orders, along with real-time order status events. It is not represented as a production-ready service.

## Features

### Customer experience

- Account registration, sign-in and sign-out with JWT-based authentication.
- Restaurant discovery by location, restaurant name and cuisine, with location-aware ordering of results.
- Restaurant detail pages with menu categories, vegetarian filtering, reviews, ratings and images.
- Shopping cart with quantity controls, per-user browser-storage keys and a one-restaurant basket rule.
- Saved delivery addresses stored against the authenticated user in MongoDB.
- Checkout interface with a cash-on-delivery option and code for an online payment integration; demonstration and validation should use isolated test data only.
- Customer dashboard with database-backed order history and real-time order status updates.
- Responsive navigation and animated interface.

### Restaurant-owner experience

- Restaurant-role registration and protected dashboard routes.
- Create and update a restaurant profile, service settings, opening status, location and restaurant images.
- Create, read, update and delete menu categories and food products.
- Manage product availability, menu photos and restaurant gallery images.
- View restaurant orders and update their status (Placed, Preparing, Out for Delivery, Delivered or Cancelled).
- View dashboard summary metrics for orders, order-value totals, products and categories.
- Receive new-order and order-status events via Socket.IO.

## Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, Vite 7, React Router, Tailwind CSS 4 |
| UI | Lucide React, React Icons, Framer Motion |
| Backend | Node.js, Express 5, ES modules |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Tokens, bcryptjs |
| API communication | Axios, Fetch API |
| Real-time communication | Socket.IO and Socket.IO Client |
| Maps and geocoding | Leaflet, React Leaflet, OpenStreetMap/Nominatim |
| Image storage | Cloudinary, Multer |
| Checkout integration in source | Stripe SDK and React Stripe.js (not verified against a live service) |
| Tooling | npm, Git, ESLint, Nodemon |

## Application architecture

```mermaid
flowchart TD
    C[Customer] --> UI[React and React Router]
    R[Restaurant owner] --> UI
    UI --> API[Node.js and Express REST API]
    UI <--> WS[Socket.IO order events]
    API --> AUTH[JWT authentication and role checks]
    AUTH --> CTRL[Business logic controllers]
    CTRL --> DB[(MongoDB / Mongoose models)]
    CTRL --> WS
    CTRL --> IMG[Cloudinary image storage]
    UI --> MAP[Browser geolocation and map services]
    UI --> CART[Local cart and session state]
```

The frontend uses React Context for authentication and cart state. Express routes separate the domain APIs from controllers; Mongoose models represent the database collections. Restaurant discovery uses a geospatial index and aggregation pipeline when coordinates are available. The order API retrieves product records to calculate item totals and stores an order in MongoDB. Socket.IO provides event-based communication between the owner and customer interfaces.

## Project structure

```text
delivro/
├── backend/
│   ├── config/              # Database and image-service configuration
│   ├── controllers/         # Auth, restaurants, menu, orders, reviews, etc.
│   ├── middleware/          # Authentication and upload handling
│   ├── models/              # Mongoose schemas
│   ├── routes/              # REST API routes
│   ├── scripts/             # Development seed script (destructive; see warning)
│   ├── utils/               # Token generation
│   ├── server.js            # Express and Socket.IO entry point
│   ├── package.json
│   └── package-lock.json
├── frontend/
│   ├── public/              # Images and other public assets
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   │   └── dashboard/   # Restaurant management screens
│   │   ├── sections/
│   │   ├── config.js        # Central backend URL
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
└── README.md
```

## Installation and local development

### Prerequisites

- Node.js and npm; Node.js 24 was used for the backend syntax checks.
- An isolated MongoDB development database.
- Development-only image-service configuration for backend startup and uploads.

Never use a production database, live payment credentials, real customer information or real orders during assessment testing.

### 1. Install and configure the backend

From the repository root, run:

```bash
cd backend
npm ci
```

Create a private `backend/.env` file with development-only values supplied through the appropriate services. The following are placeholders, not real credentials:

```dotenv
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/delivro_dev
JWT_SECRET=replace_with_a_long_random_development_secret
JWT_EXPIRES_IN=7d
CLOUDINARY_CLOUD_NAME=your_development_cloud_name
CLOUDINARY_API_KEY=your_development_api_key
CLOUDINARY_API_SECRET=your_development_api_secret
```

The backend requires MongoDB connectivity and Cloudinary configuration to start. The optional payment functionality in the existing source references `STRIPE_SECRET_KEY` and `VITE_STRIPE_PUBLISHABLE_KEY`; do not copy keys from the uploaded archive into the repository. Leave payment functionality unconfigured for non-payment assessment workflows.

Start the backend:

```bash
npm run dev
```

Alternatively:

```bash
npm start
```

The default backend URL is `http://localhost:5000`. Its root endpoint is a basic health response.

### 2. Configure and start the frontend

In another terminal, from the project root:

```bash
cd frontend
npm ci
```

The source currently points `frontend/src/config.js` to an existing Render backend. For an isolated local development run, set its central API URL in a development copy to:

```javascript
const API_BASE_URL = 'http://localhost:5000';
```

Do not use a hosted production API to create assessment test accounts or orders without the owner's approval. The frontend's Stripe integration may require development-only configuration for the checkout route; do not use real payment details or enable live payments for this assessment.

```bash
npm run dev
```

Open the local Vite URL shown in the terminal (normally `http://localhost:5173`).

### 3. Create a frontend production build

```bash
npm run build
```

The output is created in `frontend/dist/`. Run `npm run lint` to invoke the configured frontend lint check.

### Development data

Register fictional customer and restaurant accounts and use the application's owner dashboard to create sample restaurant and menu data in an isolated development environment.

**Warning:** `backend/scripts/seed.js` contains destructive database reset operations and sample credentials. Do not run it against an existing or production database, and do not use its sample credentials for public accounts.

## API overview

Protected routes require a valid bearer token. Restaurant-specific mutations also use role and/or restaurant ownership checks in the routes and controllers. Check the implementation and authorization before deploying publicly.

| Area | Methods and routes | Purpose |
| --- | --- | --- |
| Health | `GET /` | Server health response |
| Authentication | `POST /api/auth/register`, `POST /api/auth/login` | Register and log in |
| User profile | `GET /api/auth/me`, `GET /api/auth/profile` | Authenticated profile |
| Restaurants | `GET /api/restaurants`, `GET /api/restaurants/:id` | Browse and retrieve restaurant details |
| Restaurant management | `POST /api/restaurants`, `GET /api/restaurants/my`, `PATCH /api/restaurants/my`, `PATCH /api/restaurants/status` | Manage owned restaurant |
| Public menu | `GET /api/menu/full/:restaurantId` | Restaurant, categories, products and reviews |
| Categories | `GET /api/menu/categories`, `POST /api/menu/category`, `PATCH /api/menu/category/:id`, `DELETE /api/menu/category/:id` | Category management |
| Products | `GET /api/menu/products`, `POST /api/menu/product`, `PATCH /api/menu/product/:id`, `DELETE /api/menu/product/:id` | Product management and images |
| Orders | `GET /api/orders`, `GET /api/orders/user`, `POST /api/orders`, `PATCH /api/orders/:id/status` | Create, list and track orders |
| Photos | `GET /api/photos`, `POST /api/photos`, `DELETE /api/photos/:id`, `DELETE /api/photos/main` | Image management |
| Reviews | `POST /api/reviews`, `GET /api/reviews/restaurant/:id` | Restaurant reviews and ratings |
| Addresses | `GET /api/users/address`, `POST /api/users/address` | View and save delivery addresses |
| Payment integration | Payment-related routes under `/api/payment` | Existing checkout integration, unverified; excluded from real-money testing |

Requests for product and restaurant images use multipart uploads. Provide only fictional test data, and never include valid credentials or authentication tokens in screenshots or logs.

## Database design

| Collection | Purpose and relationships |
| --- | --- |
| User | Registered identity, hashed password, role, embedded addresses and favorite restaurant references |
| Restaurant | Owner reference, location coordinates, cuisine, service settings, images and average rating |
| Category | Restaurant reference and category name; unique category name per restaurant |
| Product | Restaurant and category references, price, description, diet type, availability and image |
| Order | User and restaurant references, item snapshots, total, delivery address, payment metadata and order status |
| Photo | Restaurant reference, image URL, uploader and photo type |
| Review | Restaurant and user references, rating and comment |

MongoDB persists the main domain records. Browser storage is used for frontend session and cart state; the cart itself is not a MongoDB collection.

## Demonstration and screenshots

Add the actual deployed frontend link here after confirming that it works and matches the submitted source. No frontend deployment URL has been verified from the supplied archive.

A suggested walkthrough with fictional test accounts and no real payment or fulfilment:

1. Sign in as a restaurant owner and create a sample restaurant.
2. Add sample menu categories and food products.
3. Sign in as a customer and browse the restaurant and its menu.
4. Add a product to the cart, adjust its quantity and select a fictional delivery address.
5. In the isolated test environment, verify order creation, order history and the owner/customer status-update workflow.
6. Review the owner dashboard and restaurant review workflow.

Add screenshots of the customer home page, restaurant menu, cart, customer order history, owner dashboard and menu-management interface after testing. Remove personal information, credentials and private data from the screenshots. The archive also contains an existing `documentation.pdf`; review it for private information before including it in a public repository.

## Testing and debugging

**Static verification completed:** All 30 backend JavaScript source files passed Node.js syntax checks. The source was inspected to confirm the route groups, models, authentication middleware, data storage and real-time event wiring.

**Runtime verification:** Not independently performed. Frontend builds, database operations, image uploads, order events and external services have not been exercised in this review. The backend package does not provide an automated test script.

Fill in the observed results after executing the following tests with an isolated development database and fictional data.

| Test case | Expected behavior | Actual result |
| --- | --- | --- |
| Register a valid account | Account is created and password is hashed | Not run |
| Register duplicate email or use invalid credentials | Appropriate validation error | Not run |
| Open a protected route without authentication | Authentication rejected | Not run |
| Attempt an owner-only operation with a customer account | Authorization rejected | Not run |
| Create a sample restaurant and menu category | Data persisted against the owner | Not run |
| Create, edit and remove a product | Menu changes are persisted | Not run |
| Browse menus and apply vegetarian filtering | Relevant available items displayed | Not run |
| Search restaurants or provide test coordinates | Matching restaurants shown | Not run |
| Add cart items and adjust quantities | Bill and quantity update | Not run |
| Save a fictional address | Address is returned for the authenticated user | Not run |
| Create an isolated demonstration order | Order persists and appears in owner/customer histories | Not run |
| Update order status | Authorized change saved and event received | Not run |
| Add a restaurant review | Review stored, restaurant rating recalculated | Not run |
| Reject unsupported/oversized image upload | Validation error | Not run |

## AI development experience — Code0

Code0 usage has not been independently confirmed for this project. To document the assessment accurately, the project author should use the [Code0 VS Code extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0) for genuine review and development activities, then replace the pending cells below with their actual experience, verification and results. Existing code can be reviewed without adding features.

| Proposed activity | Code0 assistance received | Independently verified | Final outcome |
| --- | --- | --- | --- |
| Authentication and role-based routing review | Pending | Pending | Pending |
| Restaurant and menu API / schema review | Pending | Pending | Pending |
| Geospatial search and frontend data flow review | Pending | Pending | Pending |
| Order creation and real-time status review | Pending | Pending | Pending |
| Validation, error handling and test-case preparation | Pending | Pending | Pending |

## Known limitations and improvements

- The project is an application prototype, not a production-ready commercial delivery system. There is no verified live fulfilment or driver dispatch workflow.
- The frontend uses a fixed delivery fee in the cart; restaurant distance is calculated separately from the checkout fee.
- The online payment and order-validation paths require further server-side verification, trusted fee calculation and payment-state reconciliation before any live use. Do not expose live payment functionality based on this static review.
- Socket.IO room subscription authorization and event payload privacy require hardening before exposing real customer or restaurant information.
- The seeded data, demo credentials and placeholder ratings should be treated as illustrative; review all public-facing data before deploying.
- The frontend cart has inconsistent role naming and needs further testing around account switching and persistence.
- Dashboard order-value metrics are not verified financial revenue and may include orders that have not been completed or paid.
- The database schema defines additional roles and favorites, but a complete admin or courier workflow is not implemented by the supplied routes.
- API base URL configuration is a hardcoded value in the frontend source; an environment-based configuration would improve portability.
- Runtime integration tests, stricter input validation, comprehensive authorization checks and production security review are still needed.

## Public repository checklist

- Include the root README, source code, package manifests, lockfiles and sanitized example environment templates.
- Add a root `.gitignore` that excludes `.env`, `.env.*` (except `.env.example`), `node_modules/`, `dist/`, `build/`, `coverage/` and logs.
- The uploaded archive contains `frontend/.env`, and the existing frontend ignore file does not explicitly exclude it. Do not commit the file. Remove or rotate any previously exposed credentials and review Git history before publishing.
- Review the source, seed script and existing PDF for personal information, sample passwords, secrets and third-party asset permissions.
- Preserve authentic development history and authorship. Document only actually completed Code0 and testing activities.
