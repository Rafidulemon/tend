# KAN-98 · Pawly Seller app UI — authoring brief

The final hi-fi design of **Pawly Seller**, the phone app for pet shops and brands that sell through the
Pawly shop. It is its own app (like Pawly Vet), on the same Moss & Marigold design system and API.

The screens are built exactly like the pet-parent and vet apps (KAN-96, KAN-97): read
**`design/SPEC-app-ui.md` first** — the artboard format, the fluid layout contract, the empty / loading /
error states contract, the shared state kit, the checks and the "don't" list all apply unchanged.
Reference artboards: `design/dc/Notifications.dc.html`, `design/dc/Cart.dc.html`, and the finished vet
app (`design/dc/VetHome.dc.html` for the home layout and tab dock, `VetEarnings.dc.html` for money,
`VetAccount.dc.html` for the Me tab). The pet-parent shop screens show the other side of the same orders
(`Shop`, `Category`, `Product`, `Cart`, `Checkout`, `OrderTracking`): keep products, prices and the order
identical.

The journeys, content and open decisions are mapped in the KAN-95 seller flows in
`src/flows/data/seller-admin.ts` (seller-onboarding, seller-add-product, seller-fulfil-order,
seller-payouts, and admin-approve-seller for the approval side). Read the flow for your screens: the
hi-fi follows its content, notes and "Wireframes assume" proposals; placeholder numbers are marked as such.

## Ticket scope (KAN-98)

- Seller sign-up and KYC (trade licence, NID, bank or bKash / Nagad payout account)
- Store profile and settings
- Dashboard: orders today, sales, low stock
- Products: list, add and edit (photos, variants, price, stock, species and category tags)
- Inventory and stock alerts
- Orders: new, accepted, packed, shipped, delivered, cancelled and returned; order detail and status updates
- Payouts, commission statement and sales reports
- Promotions and discounts, customer reviews, notifications
- Also unblocks KAN-230 (delivery pickup and shipping labels), KAN-231 (staff accounts and roles) and
  KAN-232 (account settings and support).

**Acceptance:** adding a product works in **under two minutes on a phone** (one short screen, smart
defaults, barcode scan, photos first, a visible "about 1 min" progress, nothing optional in the way);
the **order status flow matches the backend order states**: `new → accepted → packed → shipped →
delivered`, plus `cancelled` and `returned` — use exactly these seven names everywhere (chips, filters,
timeline, notes).

## Artboard names (fixed; links use them)

| Group | Artboards |
| --- | --- |
| Join and store | `SellerSignUp`, `SellerKyc`, `SellerStatus`, `SellerStore` |
| Today and products | `SellerHome`, `SellerProducts`, `SellerAddProduct`, `SellerInventory` |
| Orders | `SellerOrders`, `SellerOrder`, `SellerShip`, `SellerReturn` |
| Money | `SellerPayouts`, `SellerStatement`, `SellerReports` |
| Growth and account | `SellerPromotions`, `SellerReviews`, `SellerNotifications`, `SellerAccount` |

Files are `design/dc/<Name>.dc.html`.

## Shared chrome (all groups must match)

- **App identity:** Pawly Seller. Top-left mark on home-level screens: the Pawly paw in a 32 px Pine Ink
  rounded square plus "Pawly" and a small Marigold pill "Seller" (Pine Ink text).
- **Tab dock** (home-level screens: SellerHome, SellerOrders, SellerProducts, SellerPayouts,
  SellerAccount): the same dark pill dock as the vet app (copy the markup from `VetHome.dc.html` and
  change the items): **Home** (→ SellerHome, house), **Orders** (→ SellerOrders, box, badge 3),
  **Products** (→ SellerProducts, tag), **Payouts** (→ SellerPayouts, wallet), **Me** (→ SellerAccount,
  person). Active item: Marigold circle behind the icon; every item is icon-only with an accessible name (KAN-101).
- **Sub-screens** use the back-button header (44 px white circle + Bricolage title).
- **Order status chips** (one style everywhere): new = Marigold-20 `#FBE7BC`; accepted, packed and
  shipped = Moss-20 `#DBE8DF` with the step number (2, 3, 4 of 5); delivered = Moss `#2F5A47` with white
  text; cancelled = Hairline `#E3E8DF`; returned = Persimmon-20 `#F8E1D8`. Labels are the backend names, capitalised: New, Accepted, Packed, Shipped, Delivered,
  Cancelled, Returned.

## Facts (keep consistent)

- **Seller:** Paws & Claws Pet Shop, House 12, Road 8, Dhanmondi, Dhaka (owner **Kamrul Hasan**,
  +880 1712-650318, kamrul@pawsandclaws.example). Trade licence **TRAD/DNCC/045812/2026** (expires
  30 Jun 2027); payout to **bKash merchant ending 7741** (or bank: City Bank ••3305). Signed up and
  approved **Sun 4 Oct 2026**. Staff: Kamrul (owner), Sumi Akter (packer, orders only).
  Shop hours Sat–Thu 10:00–21:00, Friday 15:00–21:00. ★ 4.7 · 186 reviews.
- **Products (same as the pet-parent shop):** Salmon & Pea Adult Dry 2 kg ৳2,450 (member ৳2,205; also
  800 g ৳1,150 and 4 kg ৳4,600; stock 14), Enzymatic Dental Gel 70 g ৳850 (member ৳765; stock 9),
  Cactus Scratching Post 72 cm ৳1,950 (**out of stock**), Whiskas Adult Ocean Fish 1.2 kg ৳1,250
  (stock 3 — **low**), Bone Treats for dogs 500 g ৳450 (stock 22), Donut Bed medium ৳2,100 (stock 5).
  Photos: product-kibble, product-dental-b, product-scratcher, product-treats, product-bed,
  lifestyle-eating, product-supplement, product-firstaid (only these exist; blob ids in
  `scripts/blob-map.json`).
- **Today is Sat 28 Nov 2026, ~17:45.** Orders today: 7 (৳18,640 sales). **Nusrat Jahan's order
  PWL-20481** — Salmon & Pea 2 kg + Enzymatic Dental Gel 70 g (+ the scratching post that went out of
  stock, auto-refunded) — paid with bKash, Pet Plus, free delivery, Pawly Express **out for delivery
  since 11:20**. A **new order** waiting for acceptance: **PWL-20517** from **Tahmina Akter**:
  Whiskas 1.2 kg × 2 + Bone Treats, ৳2,950, cash on delivery, accept within 30 min (14 min left).
  Yesterday: Bone treats for Lalu, ৳450, cash on delivery, delivered Fri 27 Nov.
- **Rules (KAN-95 assumptions, placeholders where marked):** accept new orders within 30 minutes or they
  are cancelled and refunded; customer phone and address show only after Accept; commission **10%
  (12% toys & accessories) — placeholder** on the item price paid, delivery excluded, gateway fees paid
  by Pawly; prepaid money available **7 days after delivery**, COD 7 days after delivery or when the cash
  is remitted, whichever is later; automatic payout **every Tuesday for balances ≥ ৳500** plus one free
  on-demand request a week; returns within 7 days of delivery; Pawly Express pickup slots, or the
  seller's own courier with a printed A6 label.
- Format: `৳1,250`, `Sat 28 Nov`, `17:45`, English only, no emoji.

## Artifact canvas compatibility

The same files are published to the Pawly Seller design canvas, so the script tag's `data-props` must be
exactly:
`data-props='{"variant":{"editor":"enum","options":["default","empty","loading","error"],"default":"default"},"$preview":{"width":390,"height":844}}'`
Don't draw a fake status bar.

## Status and known gaps (Mon 7 Dec 2026)

Done: 19 Seller screens with default, empty, loading and error states, fluid from 375 × 667 to
412 × 915. The layout check on `/screens?all=1` finds nothing overflowing on any device, and every
screen and state runs in the prototype with no console errors. Also on the Pawly Seller design canvas.

Open for design QA (KAN-101):

- **Placeholders:** commission 10% / 12%, Tuesday payouts with a ৳500 minimum, the ৳60 return pickup
  fee, promotion rules (one promotion per product at a time).
- **Ledger gap:** Faisal's PWL-20437 (the order with the return request) is not listed in the
  commission statement's lines.
- **Pet-parent side:** OrderTracking shows Nusrat's order PWL-20481 as placed "Sat 17:51" on a Sun 29 Nov
  screen; the seller side uses placed Fri 27 Nov 17:51, out for delivery since 11:20 on Sat 28 Nov.
- **Buttons with no destination yet:** See all orders / reviews, Help centre, support chat, report a
  problem, legal rows, Compare plans-style links, document viewers.
- **Whiskas photo:** no pack photo exists; screens use the cat-eating photo.
- **Own-courier delivery:** assumes the customer confirms delivery in her app (open under KAN-213).
