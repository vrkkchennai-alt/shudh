"use client";

import { useEffect, useState } from "react";
import { store } from "@/config/store";
import { useCart } from "./CartContext";
import { cartTotals, rupees } from "@/lib/order";
import Checkout from "./Checkout";

export default function CartDrawer() {
  const { lines, setQty, remove, open, setOpen, toast } = useCart();
  const [checkout, setCheckout] = useState(false);
  const t = cartTotals(lines);
  const toFree = store.freeDeliveryAbove - t.subtotal;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  return (
    <>
      <div className={"drawer-backdrop" + (open ? " open" : "")} onClick={() => setOpen(false)} aria-hidden="true" />
      <aside className={"drawer" + (open ? " open" : "")} aria-label="Your bag" aria-hidden={!open} inert={!open}>
        <div className="drawer-head">
          <h2>Your bag</h2>
          <button className="icon-btn" onClick={() => setOpen(false)} aria-label="Close bag">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>

        {t.items.length === 0 ? (
          <div className="drawer-empty">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/shudh-emblem.png" alt="" width={64} height={87} />
            <p>Your bag is empty.</p>
            <a href="#shop" className="btn btn-primary" onClick={() => setOpen(false)}>Shop pads</a>
          </div>
        ) : (
          <>
            <ul className="drawer-items">
              {t.items.map((i) => (
                <li key={i.product.id}>
                  <div className="thumb">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/images/layer-top.webp" alt="" />
                  </div>
                  <div className="info">
                    <strong>Shudh {i.product.name}</strong>
                    <small>{i.product.size} · pack of {i.product.pack}</small>
                    <div className="stepper">
                      <button onClick={() => setQty(i.product.id, i.qty - 1)} aria-label={`Fewer ${i.product.name}`}>−</button>
                      <span>{i.qty}</span>
                      <button onClick={() => setQty(i.product.id, i.qty + 1)} aria-label={`More ${i.product.name}`}>+</button>
                    </div>
                  </div>
                  <div className="price">
                    <span>{rupees(i.total)}</span>
                    <button className="link-btn" onClick={() => remove(i.product.id)}>Remove</button>
                  </div>
                </li>
              ))}
            </ul>
            <div className="drawer-foot">
              {toFree > 0 && <p className="free-note">Add {rupees(toFree)} more for free delivery</p>}
              <div className="row"><span>Subtotal</span><span>{rupees(t.subtotal)}</span></div>
              <div className="row"><span>Delivery</span><span>{t.delivery === 0 ? "Free" : rupees(t.delivery)}</span></div>
              <div className="row total"><span>Total</span><span>{rupees(t.total)}</span></div>
              <button className="btn btn-primary btn-block" onClick={() => setCheckout(true)}>Checkout</button>
              <p className="muted center">Orders are confirmed on WhatsApp</p>
            </div>
          </>
        )}
      </aside>

      {checkout && <Checkout onClose={() => { setCheckout(false); setOpen(false); }} />}
      {toast && <div className="toast" role="status">{toast}</div>}
    </>
  );
}
