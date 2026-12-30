import { products, store } from "@/config/store";

export type CartLine = { id: string; qty: number };

export type Customer = {
  name: string;
  phone: string;
  address: string;
  city: string;
  pincode: string;
  notes: string;
};

export type PaymentMethod = "upi" | "cod";

export const rupees = (n: number) => "₹" + n.toLocaleString("en-IN");

export function cartTotals(lines: CartLine[]) {
  const items = lines
    .map((l) => {
      const p = products.find((x) => x.id === l.id);
      return p ? { product: p, qty: l.qty, total: p.price * l.qty } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);
  const subtotal = items.reduce((s, i) => s + i.total, 0);
  const delivery = subtotal === 0 || subtotal >= store.freeDeliveryAbove ? 0 : store.deliveryFee;
  return { items, subtotal, delivery, total: subtotal + delivery, count: items.reduce((s, i) => s + i.qty, 0) };
}

export function newOrderId() {
  const d = new Date();
  const ymd = String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `SHD-${ymd}-${rand}`;
}

export function upiLink(amount: number, orderId: string) {
  // Built by hand: some UPI apps reject "%40" in the UPI ID or "+" for spaces.
  const pn = encodeURIComponent(store.upiPayeeName);
  const tn = encodeURIComponent(`Shudh order ${orderId}`);
  return `upi://pay?pa=${store.upiId}&pn=${pn}&am=${amount.toFixed(2)}&cu=INR&tn=${tn}`;
}

export function buildOrderMessage(opts: {
  orderId: string;
  lines: CartLine[];
  customer: Customer;
  payment: PaymentMethod;
  upiRef: string;
}) {
  const { orderId, lines, customer, payment, upiRef } = opts;
  const t = cartTotals(lines);
  const when = new Date().toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
  const itemLines = t.items.map(
    (i) => `• ${i.product.name} (${i.product.size}, pack of ${i.product.pack}) × ${i.qty} = ${rupees(i.total)}`
  );
  const paymentLines =
    payment === "upi"
      ? [
          `Method: UPI to ${store.upiId}`,
          `Amount: ${rupees(t.total)}`,
          `UPI transaction ID / UTR: ${upiRef.trim() || "(not entered — please check)"}`,
          `Status: Customer says PAID — please verify in your UPI app`,
        ]
      : [`Method: Cash on delivery`, `Amount to collect: ${rupees(t.total)}`];

  return [
    `*NEW SHUDH ORDER*`,
    `Order ID: ${orderId}`,
    `Placed: ${when}`,
    ``,
    `*Items*`,
    ...itemLines,
    `Subtotal: ${rupees(t.subtotal)}`,
    `Delivery: ${t.delivery === 0 ? "Free" : rupees(t.delivery)}`,
    `*Total: ${rupees(t.total)}*`,
    ``,
    `*Payment*`,
    ...paymentLines,
    ``,
    `*Deliver to*`,
    customer.name,
    `Phone: ${customer.phone}`,
    `Customer WhatsApp: https://wa.me/91${customer.phone.replace(/\D/g, "").slice(-10)}`,
    customer.address,
    `${customer.city} - ${customer.pincode}`,
    ...(customer.notes.trim() ? [``, `Note: ${customer.notes.trim()}`] : []),
  ].join("\n");
}

export function whatsappLink(message: string, to: string = store.whatsappNumber) {
  return `https://wa.me/${to}?text=${encodeURIComponent(message)}`;
}

/** Customer's 10-digit mobile as an Indian WhatsApp number (91XXXXXXXXXX). */
export function customerWhatsapp(phone: string) {
  return "91" + phone.replace(/\D/g, "").slice(-10);
}

/** Copy of the order the customer saves to their own WhatsApp. */
export function buildCustomerCopy(opts: { orderId: string; lines: CartLine[]; customer: Customer; payment: PaymentMethod; upiRef: string }) {
  const { orderId, lines, customer, payment, upiRef } = opts;
  const t = cartTotals(lines);
  return [
    `*Your Shudh order* ✓`,
    `Order ID: ${orderId}`,
    ``,
    ...t.items.map((i) => `• ${i.product.name} (${i.product.size}, pack of ${i.product.pack}) × ${i.qty} = ${rupees(i.total)}`),
    `Delivery: ${t.delivery === 0 ? "Free" : rupees(t.delivery)}`,
    `*Total: ${rupees(t.total)}*`,
    ``,
    payment === "upi" ? `Payment: UPI${upiRef.trim() ? ` (Ref: ${upiRef.trim()})` : ""} — we will verify and confirm` : `Cash on delivery — please keep ${rupees(t.total)} ready`,
    ``,
    `*Delivering to*`,
    customer.name,
    customer.address,
    `${customer.city} - ${customer.pincode}`,
    ``,
    `We'll confirm your order on WhatsApp shortly.`,
    `Need help? Customer care: ${store.careNumberDisplay}`,
    `Email: ${store.careEmail}`,
    ``,
    `Shudh — For a Pure You`,
  ].join("\n");
}
