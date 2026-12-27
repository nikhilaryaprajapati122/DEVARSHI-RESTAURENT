# Devarshi Restaurant — Pure-Veg QR Ordering System

A complete restaurant system in **plain HTML, CSS and JavaScript** (no framework, no build step):
guests scan a table QR → the menu opens instantly → they order, track the food live, play while they wait, pay and get a receipt;
the kitchen and admin run everything from a staff panel.

> **Please read:** the restaurant, menu, prices, GSTIN, server names and the sample analytics are **demo data**. Card / net-banking / wallet use a **demo gateway** (no real money moves). UPI payments are real only in the sense that guests pay *your* UPI QR — your staff confirm the money in the PhonePe app and then tap **Payment received**.

---

## Quick start (Hinglish)
1. Zip extract karo.
2. **Sabse aasan:** `standalone.html` double-click karo — guest app khulta hai. `standalone.html#staff` = staff panel, `standalone.html#demo` = dono saath (live sync), `standalone.html#t7` = Table 7, `standalone.html#wish` = shubhkamnayein page.
3. **Asli folder version:** `index.html` (guest) aur `staff.html` (staff) browser ke alag tabs mein kholo. Table ke liye `index.html?t=7`.
4. **Alag-alag phones par sync:** Node install karke `node server.js` chalao, phir `http://<computer-ka-IP>:3000/` kholo.
5. **Customers ke liye QR:** folder ko GitHub Pages / Netlify par upload karo, phir apni live site par `qr.html` kholo aur table QR print karo.

## GitHub Pages publish (free, frontend only)

1. GitHub par ek **Public** repository banao (example: `DEVARSHI`).
2. Is ZIP ke andar ke saare files/folders repository ke **root** mein upload karo — `devarshi/` naam ka extra parent folder mat banana. `.github/workflows/pages.yml` aur `.nojekyll` bhi upload hone chahiye.
3. Repository → **Settings → Pages** → Build and deployment mein **GitHub Actions** select karo.
4. `main` branch par push/upload ke baad **Actions** tab mein deployment complete hone do. Site URL `https://<github-username>.github.io/<repository-name>/` hoga.
5. Live site par `/qr.html` kholo. URL auto-fill verify karo, **Generate** dabao, phir **Print** se naye QR cards banao. Purane `qr-codes/` PNGs preview-link wale hain; unhe dobara print mat karna.

**Important limitation:** GitHub Pages sirf static frontend host karta hai; `server.js` execute nahi hota. Isliye is publish-only step mein guest aur staff data har device/browser mein alag rahega — customer orders phone se Admin/Staff ke phone par live sync nahi honge. Multi-device ordering ke liye `server.js` ko alag Node.js host aur persistent database par deploy karke frontend ko us backend se connect karna hoga. Public launch se pehle staff PIN/authentication aur payment settings bhi secure/verify karo.

## What's inside
| File | Purpose |
|------|---------|
| `index.html` | Guest app: front page → menu → order → tracker → play → bill → pay → receipt |
| `staff.html` | Staff panel — sign in as **Kitchen (PIN 1111)**, **Waiter (2222)** or **Admin (1234)** |
| `wish.html` | “Shubhkamnayein” page with the host's photo (opened by the receipt QR / wishes QR) |
| `qr.html` | Prints QR codes: entrance (choose table), best wishes, and every table |
| `standalone.html` | One-file build of everything above (see Quick start) |
| `server.js` | Zero-dependency Node server that syncs all devices live |
| `qr-codes/` | Ready-to-print QR cards (see below) |
| `js/config.js` | **Your payment details** (UPI ID + PhonePe QR image) |
| `js/data.js` | The 100 % vegetarian menu (27 dishes) — edit freely |
| `css/`, `js/`, `assets/` | Styles, scripts, host photo |

## The QR codes (`qr-codes/`)
| Card | What happens when scanned |
|------|---------------------------|
| `00-Devarshi-Entrance-QR-choose-table.png` | Opens the **front page** (welcome, introduction, host photo). The guest taps their own table number (1–16), then **Start dining**. |
| `Table-01.png` … `Table-16.png` | Opens the restaurant **instantly at that table** — short welcome splash, then the menu. No form, no scanner screen. |
| `00-Devarshi-Wishes-QR.png` | Opens the **best-wishes page** with the host's photo. (The QR printed on every receipt does the same.) |

These cards currently point to the **preview link** (`claude.ai/artifact/…`), which only you can open until you share it.
**For real customers:** host the folder (GitHub Pages / Netlify / any host), open `qr.html` on the live site, and print the new cards — they will contain *your* website address.
URL formats understood by the app: `…/index.html?t=7` or `…/index.html#t7` (table 7). Without a table number the front page asks for one.

## Guest experience
- **Front page:** welcome, introduction of Devarshi (100 % pure veg, sattvic/Jain options), the host (Nikhil Arya Prajapati, photo, links), opening hours, liquid-glass visuals.
- **Dashboard:** Journey Dial (Arrived → Ordered → Cooking → Served → Billing → Paid), live **kitchen load** tank (computed from open orders), offers with countdown, chef's picks, announcements.
- **Menu:** prices, per-item offers (struck-through old price), prep time, calories, allergens, spice level, notes to the chef, search, favourites, sold-out items.
- **Order tracker:** real status from the kitchen — received → confirmed → cooking (per-dish progress) → plating → on the way → served, with a liquid wave ETA tank.
- **While waiting:** chef stories, Dish Catcher, Tic-Tac-Toe vs the chef, Lucky Spin (wins a real coupon), Memory, Trivia, Doodle pad, ambient music, live-kitchen scene. “Call server” (water, cutlery, bill…).
- **Bill & payment:** coupons (`DEV10`, `WELCOME15`), tip, service charge, GST, split-bill. Methods: **UPI (your QR)**, pay at table (cash / card machine), room charge, gift voucher `DEV-GIFT-1234` (demo), and demo-gateway card / net banking / wallet.
- **Receipt:** paper-style with PAID stamp, print / save-as-PDF, download, share, star feedback, loyalty points, and a QR that opens the best-wishes page.
- Works on **mobile, tablet and desktop**.

## Staff panel
- **Kitchen display:** New → Cooking → Ready columns, timers that turn amber/red, station filters, allergy notes highlighted, alert sound for new orders.
- **Floor:** live map of 16 tables (free / seated / cooking / dining / bill requested / paid) with payment and clear-table actions.
- **Orders · Calls · Billing:** search & filter, serve/cancel, waiter requests, **payments waiting for confirmation**, cash/card/UPI settlement, CSV export.
- **Menu:** price, offer % and **sold-out** switches (instantly visible on every guest phone), add/remove dishes.
- **Offers:** coupon codes and a live announcement banner. **Analytics:** revenue, orders, top dishes, categories, payment mix, 7-day trend. **Feedback.**
- **Settings:** your payment QR, DEMO ⇄ LIVE mode, service charge %, GST %, export / reset data.

## Payments — your PhonePe QR is already set
`js/config.js` contains: **UPI ID `9084169757-2@ybl`**, name shown in UPI apps **NIKHIL KUMAR**, and your PhonePe QR image.
- Guests see an **amount-filled QR** for that UPI ID (works offline — the QR library is bundled in `js/qr.js`).
- In **Admin ▸ Settings ▸ Your payment QR** you can change the UPI ID / name, upload a different QR image, or choose *“My uploaded QR image”* instead of the amount-filled QR.
- Flow: guest pays → taps **I have paid** → staff see it in **Billing ▸ Payments waiting for confirmation** → check your PhonePe app → **Payment received** → the guest's receipt appears.
- This is a **personal** UPI QR. For a business, a PhonePe Business / merchant QR is better; just replace the UPI ID.
- Real card / net-banking payments need a payment gateway (Razorpay, PayU …) — not included.

## Demo mode vs LIVE mode
- **Demo (default):** an *auto-chef* moves orders along by itself and the analytics include sample history, so the system looks alive with no staff.
- **LIVE** (*Admin ▸ Settings ▸ Go LIVE*): auto-chef and sample data are switched off, demo orders are cleared, and your staff run the kitchen in real time.

## Multi-device sync
- Same browser: the guest app and staff panel sync through `localStorage` automatically (open them in two tabs).
- Many devices: run `node server.js` (Node 16+). Everyone on the same network opens `http://<your-computer-IP>:3000/` (guests) and `…/staff.html` (staff). Data is saved in `data.json`.
- On static hosting (GitHub Pages / Netlify) there is no shared server, so sync stays per-browser. For a real restaurant host `server.js` on any Node host (Render, Railway, a VPS…).

## Customising
- Menu, categories, stories, trivia: `js/data.js` · Number of tables: `TABLES` in `js/front.js` and `js/staff.js`
- Restaurant name, tax %, service charge %: Admin ▸ Settings · Coupons & announcement: Admin ▸ Offers
- Staff PINs: `ROLES` at the top of `js/staff.js` (**change the demo PINs before going live**)
- Host photo and info: `assets/owner.webp`, the text in `index.html` / `wish.html`

## Known limits (honest notes)
- Demo content (menu, prices, GSTIN, server names); sample taxes (service 10 %, GST 5 %) must be set to your real rates.
- No automatic payment verification, no login for guests, no real printer integration.
- The live-sync server stores the whole state in one JSON file — fine for one restaurant, not for a chain.

## Folder structure
```
devarshi/
├── index.html  staff.html  wish.html  qr.html  standalone.html
├── server.js   package.json   README.md
├── css/   style.css  staff.css
├── js/    config.js data.js qr.js store.js app.js wait.js games.js pay.js front.js staff.js
├── assets/ owner.webp
└── qr-codes/ 00-Devarshi-Entrance-QR-choose-table.png · 00-Devarshi-Wishes-QR.png · Table-01 … Table-16
```
