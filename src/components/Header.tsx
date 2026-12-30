"use client";

import { useCart } from "./CartContext";
import { cartTotals } from "@/lib/order";

export default function Header() {
  const { lines, setOpen } = useCart();
  const count = cartTotals(lines).count;
  return (
    <header className="site-header">
      <div className="container header-row">
        <a href="#top" aria-label="Shudh home" className="brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/shudh-emblem.png" alt="" className="brand-emblem" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/shudh-wordmark.png" alt="Shudh" className="brand-word" />
        </a>
        <nav className="nav" aria-label="Main">
          <a href="#inside">Inside the pad</a>
          <a href="#fit">Find your fit</a>
          <a href="#shop">Shop</a>
          <a href="#faq">FAQ</a>
        </nav>
        <button className="bag-btn" onClick={() => setOpen(true)} aria-label={`Open bag, ${count} items`}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 8h14l-1.2 12H6.2z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>
          Bag · {count}
        </button>
      </div>
    </header>
  );
}
