# Shudh — For a Pure You

Website for Shudh 100% pure cotton sanitary pads. Built with **Next.js 15** (static export) and **Three.js** for the 3D cotton-burst hero.

**No backend.** Every order is sent to the main WhatsApp number (**+91 81229 18181**) with the full order and payment details. The customer can also save a copy of the order to their own WhatsApp.

Customer care shown on the site: **+91 81226 18181** · **ikshanalifesciences@gmail.com**

## How ordering works

1. The customer adds pads to the bag and taps **Checkout**.
2. They enter name, mobile, address and pincode, and pick **UPI** or **Cash on delivery**.
3. **UPI:** a QR code (and an "Open UPI app" button on phones) is shown for the exact amount, with the order ID in the payment note. After paying, the customer types the UPI transaction ID / UTR.
4. They tap **Send order on WhatsApp**. WhatsApp opens with the complete order already written. They press **Send** and it arrives on the main WhatsApp (+91 81229 18181).
5. On the thank-you screen they tap **Send copy to my WhatsApp** to save the order details in their own WhatsApp chat.

The order message includes a `Customer WhatsApp` link, so the shop can tap it and confirm the order with the customer directly.

Example of the message the shop receives:

```
*NEW SHUDH ORDER*
Order ID: SHD-261207-AB12
Placed: 7 Dec 2026, 5:13 pm

*Items*
• Regular (240 mm, pack of 8) × 2 = ₹298
• XXL (320 mm, pack of 15) × 1 = ₹199
Subtotal: ₹497
Delivery: ₹49
*Total: ₹546*

*Payment*
Method: UPI to yourname@okbank
Amount: ₹546
UPI transaction ID / UTR: 412345678901
Status: Customer says PAID — please verify in your UPI app

*Deliver to*
Priya S
Phone: 9876543210
12, 2nd Street, Ashok Nagar
Chennai - 600083
```

Always check the UPI app or bank statement for the UTR before dispatching. The website can't confirm payments by itself.

## Set it up (one file)

Edit **`src/config/store.ts`**:

| Setting | What to put |
|---|---|
| `whatsappNumber` | Main WhatsApp that receives orders — set to `918122918181` |
| `careNumber`, `careNumberDisplay`, `careEmail` | Customer care contact — set to +91 81226 18181 and ikshanalifesciences@gmail.com |
| `upiId` / `upiPayeeName` | The UPI ID customers pay to |
| `deliveryFee`, `freeDeliveryAbove` | Delivery charge rules |
| `allowCOD` | `true` / `false` |
| `deliveryNote` | Delivery areas and timelines (shown in FAQ) |
| `products` | Real names, sizes, pack counts and **prices** (current values are placeholders) |

Layer names, key features and the XXL size (320 mm, 15 pads) come from the pack artwork.

## Run and publish

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # creates the static site in /out
```

Upload the **`out`** folder to any static host (Vercel, Netlify, Hostinger, GoDaddy, cPanel). On Vercel, just import the repo — no settings needed.

## Project map

- `src/config/store.ts` — WhatsApp, UPI, delivery, products
- `src/lib/order.ts` — totals, order ID, UPI link, WhatsApp message
- `src/components/CottonScene.tsx` — 3D cotton burst + pad (Three.js)
- `src/components/Checkout.tsx` — delivery form, UPI QR, send to WhatsApp
- `src/components/CartDrawer.tsx` — bag (saved in the browser)
- `src/components/Sections.tsx` — inside the pad, find your fit, shop, story, FAQ, footer
- `src/app/globals.css` — all styles (logo colours only: green, gold, white marble)

## Later: fully automatic notifications

Right now the customer presses Send in WhatsApp. If you later want orders to arrive with no customer step, and payments confirmed automatically, you'd add a small serverless function (e.g. a Vercel function) using the WhatsApp Business Cloud API and a Razorpay payment link + webhook.
