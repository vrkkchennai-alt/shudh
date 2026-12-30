"use client";

import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import { store } from "@/config/store";
import { useCart } from "./CartContext";
import { buildCustomerCopy, buildOrderMessage, cartTotals, customerWhatsapp, newOrderId, rupees, upiLink, whatsappLink, type Customer, type PaymentMethod } from "@/lib/order";

type Step = "details" | "pay" | "done";

const emptyCustomer: Customer = { name: "", phone: "", address: "", city: "", pincode: "", notes: "" };

export default function Checkout({ onClose }: { onClose: () => void }) {
  const { lines, clear } = useCart();
  const [step, setStep] = useState<Step>("details");
  const [customer, setCustomer] = useState<Customer>(emptyCustomer);
  const [payment, setPayment] = useState<PaymentMethod>("upi");
  const [upiRef, setUpiRef] = useState("");
  const [errors, setErrors] = useState<Partial<Record<keyof Customer, string>>>({});
  const [qr, setQr] = useState("");
  const [copied, setCopied] = useState(false);
  const [sentLink, setSentLink] = useState("");
  const [copyLink, setCopyLink] = useState("");
  const [orderId] = useState(newOrderId);
  const totals = useMemo(() => cartTotals(lines), [lines]);
  const payLink = upiLink(totals.total, orderId);

  useEffect(() => {
    if (step === "pay" && payment === "upi") {
      QRCode.toDataURL(payLink, { width: 240, margin: 1, color: { dark: "#2E6417", light: "#FFFFFF" } }).then(setQr).catch(() => setQr(""));
    }
  }, [step, payment, payLink]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const set = (k: keyof Customer) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setCustomer((c) => ({ ...c, [k]: e.target.value }));

  const validate = () => {
    const er: Partial<Record<keyof Customer, string>> = {};
    if (!customer.name.trim()) er.name = "Please enter your name";
    if (!/^[6-9]\d{9}$/.test(customer.phone.replace(/\D/g, "").slice(-10))) er.phone = "Enter a 10-digit mobile number";
    if (customer.address.trim().length < 8) er.address = "Please enter your full address";
    if (!customer.city.trim()) er.city = "Please enter your city";
    if (!/^\d{6}$/.test(customer.pincode.trim())) er.pincode = "Enter a 6-digit pincode";
    setErrors(er);
    return Object.keys(er).length === 0;
  };

  const sendOrder = () => {
    const msg = buildOrderMessage({ orderId, lines, customer, payment, upiRef });
    const link = whatsappLink(msg);
    setSentLink(link);
    setCopyLink(whatsappLink(buildCustomerCopy({ orderId, lines, customer, payment, upiRef }), customerWhatsapp(customer.phone)));
    window.open(link, "_blank", "noopener");
    clear();
    setStep("done");
  };

  const copyUpi = async () => {
    try {
      await navigator.clipboard.writeText(store.upiId);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="checkout-title" onClick={(e) => e.stopPropagation()}>
        <button className="icon-btn modal-close" onClick={onClose} aria-label="Close checkout">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>

        {step !== "done" && (
          <ol className="steps" aria-label="Checkout steps">
            <li className={step === "details" ? "on" : "done"}>1 · Delivery</li>
            <li className={step === "pay" ? "on" : ""}>2 · Payment &amp; send</li>
          </ol>
        )}

        {step === "details" && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (validate()) setStep("pay");
            }}
            noValidate
          >
            <h2 id="checkout-title" className="modal-title">Where should we deliver?</h2>
            <div className="form-grid">
              <Field label="Full name" error={errors.name}>
                <input value={customer.name} onChange={set("name")} autoComplete="name" />
              </Field>
              <Field label="WhatsApp number" error={errors.phone}>
                <input value={customer.phone} onChange={set("phone")} inputMode="tel" autoComplete="tel" placeholder="10-digit number" />
              </Field>
              <Field label="Address (house, street, area)" error={errors.address} wide>
                <textarea value={customer.address} onChange={set("address")} rows={2} autoComplete="street-address" />
              </Field>
              <Field label="City" error={errors.city}>
                <input value={customer.city} onChange={set("city")} autoComplete="address-level2" />
              </Field>
              <Field label="Pincode" error={errors.pincode}>
                <input value={customer.pincode} onChange={set("pincode")} inputMode="numeric" maxLength={6} autoComplete="postal-code" />
              </Field>
              <Field label="Note for us (optional)" wide>
                <input value={customer.notes} onChange={set("notes")} placeholder="Landmark, delivery time…" />
              </Field>
            </div>

            <fieldset className="pay-choice">
              <legend>How would you like to pay?</legend>
              <label className={payment === "upi" ? "on" : ""}>
                <input type="radio" name="pay" checked={payment === "upi"} onChange={() => setPayment("upi")} />
                <span><strong>UPI</strong><small>GPay, PhonePe, Paytm or any UPI app</small></span>
              </label>
              {store.allowCOD && (
                <label className={payment === "cod" ? "on" : ""}>
                  <input type="radio" name="pay" checked={payment === "cod"} onChange={() => setPayment("cod")} />
                  <span><strong>Cash on delivery</strong><small>Pay when your order arrives</small></span>
                </label>
              )}
            </fieldset>

            <Summary totals={totals} />
            <button type="submit" className="btn btn-primary btn-block">Continue</button>
          </form>
        )}

        {step === "pay" && (
          <div>
            <h2 id="checkout-title" className="modal-title">{payment === "upi" ? `Pay ${rupees(totals.total)} by UPI` : "Confirm your order"}</h2>

            {payment === "upi" ? (
              <div className="upi-box">
                <div className="upi-qr">
                  {qr ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={qr} alt={`UPI QR code to pay ${rupees(totals.total)} to ${store.upiPayeeName}`} width={200} height={200} />
                  ) : (
                    <div className="qr-wait">Loading QR…</div>
                  )}
                  <small>Scan with any UPI app</small>
                </div>
                <div className="upi-steps">
                  <a href={payLink} className="btn btn-primary mobile-only">Open UPI app to pay</a>
                  <p className="muted">UPI ID</p>
                  <div className="upi-id">
                    <code>{store.upiId}</code>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={copyUpi}>{copied ? "Copied" : "Copy"}</button>
                  </div>
                  <p className="muted">Order ID <strong>{orderId}</strong> is added to the payment note.</p>
                  <Field label="UPI transaction ID / UTR (after paying)" wide>
                    <input value={upiRef} onChange={(e) => setUpiRef(e.target.value)} placeholder="12-digit number from your UPI app" inputMode="numeric" />
                  </Field>
                </div>
              </div>
            ) : (
              <p className="muted">Please keep {rupees(totals.total)} ready. We&apos;ll confirm your order on WhatsApp.</p>
            )}

            <Summary totals={totals} />
            <div className="whatsapp-note">
              <WhatsAppIcon />
              <span>Tapping below opens WhatsApp with your order filled in. Just press <strong>Send</strong> to place it.</span>
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setStep("details")}>Back</button>
              <button type="button" className="btn btn-whatsapp" onClick={sendOrder}>
                <WhatsAppIcon /> Send order on WhatsApp
              </button>
            </div>
          </div>
        )}

        {step === "done" && (
          <div className="done">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/shudh-emblem.png" alt="" width={72} height={98} />
            <h2 id="checkout-title" className="modal-title">Thank you, {customer.name.split(" ")[0]}!</h2>
            <p>Order <strong>{orderId}</strong></p>
            <ol className="done-steps">
              <li>
                <span className="done-num">1</span>
                <div>
                  <strong>Send your order to Shudh</strong>
                  <small>WhatsApp has opened with your order. Press Send.</small>
                  <a href={sentLink} target="_blank" rel="noopener" className="btn btn-ghost btn-sm">Didn&apos;t open? Tap here</a>
                </div>
              </li>
              <li>
                <span className="done-num">2</span>
                <div>
                  <strong>Get your order copy on your WhatsApp</strong>
                  <small>Saves the order details in your own WhatsApp chat ({customer.phone}).</small>
                  <a href={copyLink} target="_blank" rel="noopener" className="btn btn-whatsapp btn-sm"><WhatsAppIcon /> Send copy to my WhatsApp</a>
                </div>
              </li>
            </ol>
            <p className="muted">Questions? Call or WhatsApp {store.careNumberDisplay} · {store.careEmail}</p>
            <button type="button" className="btn btn-ghost" onClick={onClose}>Back to shop</button>
          </div>
        )}
      </div>
    </div>
  );
}

function Field({ label, error, wide, children }: { label: string; error?: string; wide?: boolean; children: React.ReactElement }) {
  return (
    <label className={"field" + (wide ? " wide" : "") + (error ? " has-error" : "")}>
      <span>{label}</span>
      {children}
      {error && <em role="alert">{error}</em>}
    </label>
  );
}

function Summary({ totals }: { totals: ReturnType<typeof cartTotals> }) {
  return (
    <div className="summary">
      {totals.items.map((i) => (
        <div key={i.product.id} className="row"><span>{i.product.name} × {i.qty}</span><span>{rupees(i.total)}</span></div>
      ))}
      <div className="row"><span>Delivery</span><span>{totals.delivery === 0 ? "Free" : rupees(totals.delivery)}</span></div>
      <div className="row total"><span>Total</span><span>{rupees(totals.total)}</span></div>
    </div>
  );
}

export function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 20l1.3-3.9A8 8 0 1 1 8 18.8z" />
      <path d="M9 9.5c.3 1.6 1.9 3.6 3.6 4.4.5.2 1 0 1.3-.4l.4-.6-1.6-.9-.6.6c-.8-.3-1.6-1.1-2-2l.6-.6-.8-1.6-.6.3c-.3.2-.4.5-.3.8z" />
    </svg>
  );
}
