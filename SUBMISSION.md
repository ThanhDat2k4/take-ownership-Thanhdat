# Submission — Take Ownership Web Shop

## Team

ThanhDat2k4

---

## What was built

A complete web shop for Take Ownership, a refurbished device store. The app runs locally with `npm run dev` and covers every required feature plus all five bonus items.

### Store (customer-facing)

- **Home page** — 10-device grid with photo, name, price (VND), condition grade badge and battery percentage. Live search by name (case-insensitive), filter by category and grade, sort by price or battery.
- **Product detail** (`/products/:id`) — large photo, full description, grade badge with meaning text, battery bar + percentage (hidden for accessories), stock count or "Sold out", quantity picker capped at stock, Add to cart and Buy now buttons.
- **Cart** (`/cart`) — persists across browser refreshes via localStorage. Shows line items with photo, quantity picker, remove button, subtotal, shipping fee, and total. Shipping is free from 500.000 ₫, otherwise 30.000 ₫.
- **Checkout** (`/checkout`) — four required fields (name, phone, email, address). Empty fields show inline errors. Phone must be exactly 10 digits starting with 0; email must match `name@domain` format. Submits to `POST /api/orders`; server-side stock is re-validated at checkout time.
- **Confirmation** (`/confirmation/:orderCode`) — shows the generated order code, line items, shipping, and total. Cart is cleared on success.

### Admin

- **Products** (`/admin/products`) — full product table with grade badge, battery percentage, and price. Add button opens a modal form; Edit button pre-fills it. Photo is chosen from a dropdown of images already in `seed/images/`. Battery field is hidden when category is Accessory. Delete asks for confirmation before removing.
- **Orders** (`/admin/orders`) — all orders, newest first. Shows order code, customer name and phone, line items, total, status badge, and date. An inline dropdown changes the status; moving an order to Cancelled automatically restores stock.
- **Overview** (`/admin`) — total revenue (sum of all non-cancelled order totals), order count, and a low-stock table (stock ≤ 3, including sold-out).

### Extras completed

| Bonus | Detail |
|---|---|
| Sort products | By price ascending/descending and by battery descending |
| Cart survives refresh | localStorage, key `take-ownership-cart` |
| Phone and email validation | 10 digits starting with 0; `name@domain` pattern |
| Delete product | Confirmation dialog before delete |
| Change order status | Dropdown in admin; Cancelled restores stock |
| Order lookup | `/orders/lookup` — customer enters phone, sees all their orders and statuses |
| Admin overview | Revenue, order count, devices with stock ≤ 3 |

### Extra feature (own choice)

**Admin sidebar layout** — the admin area uses a persistent left-nav sidebar (`/admin`, `/admin/products`, `/admin/orders`) with active-link highlighting. This makes the admin section feel like a separate tool within the same app, with no full-page reload between sections.

---

## Technical notes

**Stack:** Node 22 + TypeScript + React 18 + Vite 6 on the frontend; Python 3.12 + FastAPI + SQLAlchemy Core + SQLite on the backend. `uv` manages Python deps; `concurrently` runs both servers with `npm run dev`.

**Data:** One SQLite file at `data/shop.db`. Auto-seeded from `seed/seed-products.json` on first run. `npm run seed` wipes orders and products and re-inserts the original 10 devices.

**Money:** All prices are integer VND throughout. The frontend formats them with `toLocaleString('vi-VN')` + ` ₫`.

**Tests:**
- 30 Vitest unit tests: `cart.ts` logic (addToCart stock cap, updateQty clamp, calcShipping boundaries) and `api.ts` helpers
- 15 pytest tests: 8 parametrized shipping-rule tests (0 ₫ to 1 M ₫), 7 stock-validation and order-creation tests
- 3 Playwright E2E tests: full order flow, empty-form validation, invalid phone validation

**Images:** Backend serves `seed/images/` at `/static/images/`; Vite proxies `/static` to the backend in dev.

---

## Running the project

```bash
npm install      # installs JS deps and runs uv sync
npm run dev      # backend :8000 + frontend :5173
npm run seed     # reset to sample data
npm test         # Vitest + pytest + Playwright
```
