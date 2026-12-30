"use client";

import { useEffect, useState } from "react";
import { products, store } from "@/config/store";
import { rupees, whatsappLink } from "@/lib/order";
import { useCart } from "./CartContext";
import { WhatsAppIcon } from "./Checkout";

/* ───────── Marquee ───────── */
export function Marquee() {
  const items = (
    <>
      <span>100% pure cotton</span><i>✦</i><em>Gentle on skin</em><i>✦</i>
      <span>Breathable all day</span><i>✦</i><em>For a pure you</em><i>✦</i>
    </>
  );
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">{items}{items}</div>
    </div>
  );
}

/* ───────── Inside the pad ───────── */
const layerData = [
  { name: "Soft cotton top", tech: "Hydrophilic cottony top sheet", x: 80, y: 18, desc: "The soft layer that touches your skin. It soaks up fluid fast, so you feel dry and comfortable." },
  { name: "Spreading layer", tech: "Air-laid layer", x: 27, y: 42, desc: "Spreads fluid evenly across the pad, so it does not collect in one spot." },
  { name: "Absorbing core", tech: "Plant-based SAP", x: 84, y: 50, desc: "The heart of the pad. Made from plants, it holds the fluid and locks it away." },
  { name: "Extra soft layer", tech: "Air-laid layer", x: 29, y: 61, desc: "Adds more softness and helps the pad absorb evenly." },
  { name: "Leak-stop base", tech: "Leak-proof bottom sheet", x: 87, y: 66, desc: "The bottom layer that stops leaks, so your clothes stay clean." },
  { name: "Peel-off strip", tech: "Release sheet", x: 25, y: 80, desc: "Covers the sticky part. Peel it off and stick the pad to your underwear. No sticky marks left." },
  { name: "Wrap & throw pouch", tech: "Disposal pouch", x: 62, y: 94, desc: "Every pad comes in its own pouch. Keeps it fresh, and you can wrap the used pad in it to throw away neatly." },
];

export function Inside() {
  const [active, setActive] = useState(0);
  const [pinned, setPinned] = useState(false);
  useEffect(() => {
    if (pinned) return;
    const id = window.setInterval(() => setActive((a) => (a + 1) % layerData.length), 3200);
    return () => window.clearInterval(id);
  }, [pinned]);
  const pick = (i: number) => {
    setActive(i);
    setPinned(true);
  };
  return (
    <section id="inside" className="container split">
      <div className="layers-stage">
        <div className="layers-pic">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/pad-layers.webp" alt="Exploded view of the seven layers inside a Shudh pad" />
          {layerData.map((l, i) => (
            <button
              key={i}
              className={"pin" + (active === i ? " on" : "")}
              style={{ left: `${l.x}%`, top: `${l.y}%` }}
              onClick={() => pick(i)}
              aria-label={l.name}
            >
              {i + 1}
            </button>
          ))}
          <span
            className={"chip" + (layerData[active].x > 50 ? " left" : "")}
            style={{ left: `${layerData[active].x}%`, top: `${layerData[active].y}%` }}
            aria-hidden="true"
          >
            {layerData[active].name}
          </span>
        </div>
      </div>
      <div className="stack-copy">
        <span className="eyebrow">Inside every Shudh pad</span>
        <h2>Comfort in <em>every layer.</em></h2>
        <p className="muted">Seven simple layers, each with one job. Tap a number to see what it does.</p>
        <div role="tablist" aria-label="Pad layers" className="layer-tabs">
          {layerData.map((l, i) => (
            <button key={i} role="tab" aria-selected={active === i} className={active === i ? "on" : ""} onClick={() => pick(i)}>
              <span className="num">{i + 1}</span>
              <span className="txt">
                <strong>{l.name}</strong>
                {active === i && (
                  <>
                    <span>{l.desc}</span>
                    <small className="tech">Technical name: {l.tech}</small>
                  </>
                )}
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────── Key features ───────── */
const features = [
  { icon: "gentle", title: "Gentle on skin", desc: "Designed for a gentle, comfortable feel." },
  { icon: "fragrance", title: "No added fragrance", desc: "Free from added fragrance." },
  { icon: "leak", title: "Leakage confidence", desc: "Designed to help you feel secure." },
  { icon: "chemicals", title: "No harsh chemicals", desc: "Made with thoughtfully selected materials." },
  { icon: "rash", title: "Rash-free comfort", desc: "Gentle care for your intimate area." },
  { icon: "pouch", title: "Moisture-lock pouch", desc: "Protects pads from external moisture." },
  { icon: "residue", title: "No sticky residue", desc: "Easy to remove without leaving adhesive traces on your underwear." },
];

export function Features() {
  return (
    <section className="marble features">
      <div className="container">
        <div className="features-head">
          <span className="eyebrow">Key features</span>
          <h2>Care that <em>feels natural.</em></h2>
          <p className="muted">Thoughtfully designed menstrual care for complete comfort.</p>
        </div>
        <div className="features-grid">
          {features.map((f) => (
            <div key={f.icon} className="feature lift">
              <div className="badge">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/images/icon-${f.icon}.png`} alt="" />
              </div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
          <div className="feature feature-hero">
            <span className="big">100%</span>
            <h3>Natural cotton</h3>
            <p>A naturally gentle touch for your period days.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────── Find your fit ───────── */
const flows = [
  { id: "light", label: "Light", product: "regular", desc: "Slim, soft and barely-there comfort for lighter days." },
  { id: "medium", label: "Medium", product: "regular", desc: "Everyday cotton comfort with wings for medium flow days." },
  { id: "heavy", label: "Heavy", product: "xxl", desc: "XXL 320 mm coverage and wider wings for your heaviest days." },
  { id: "night", label: "Night", product: "xxl", desc: "XXL 320 mm coverage so you can sleep without worry." },
];

export function FindFit() {
  const [flow, setFlow] = useState("medium");
  const { add, showToast } = useCart();
  const f = flows.find((x) => x.id === flow)!;
  const p = products.find((x) => x.id === f.product)!;
  return (
    <section id="fit" className="band">
      <div className="container center-col">
        <span className="eyebrow">Find your fit</span>
        <h2>How&apos;s your flow today?</h2>
        <div role="radiogroup" aria-label="Flow" className="pills">
          {flows.map((x) => (
            <button key={x.id} role="radio" aria-checked={flow === x.id} className={"pill" + (flow === x.id ? " on" : "")} onClick={() => setFlow(x.id)}>
              {x.label}
            </button>
          ))}
        </div>
        <div className="fit-card">
          <div className="fit-pic">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/layer-top.webp" alt="" style={{ height: Math.min(260, p.padHeight + 30) }} />
          </div>
          <div className="fit-info">
            <span className="eyebrow">We recommend</span>
            <h3>Shudh {p.name}</h3>
            <p>{f.desc}</p>
            <span className="muted">{p.size} · pack of {p.pack} · {rupees(p.price)}</span>
            <button className="btn btn-primary" onClick={() => { add(p.id, 1); showToast(`Shudh ${p.name} added to your bag`); }}>Add to bag</button>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────── Shop ───────── */
export function Shop() {
  const { add, showToast, setOpen } = useCart();
  const [qty, setQty] = useState<Record<string, number>>(Object.fromEntries(products.map((p) => [p.id, 1])));
  return (
    <section id="shop" className="container section">
      <div className="section-head">
        <h2>The Shudh range</h2>
        <p>Made with verified organic cotton components. Our XXL pad gives 320 mm of coverage, with 15 pads in every pack.</p>
      </div>
      <div className="grid-3">
        {products.map((p) => (
          <article key={p.id} className="card lift">
            <div className="card-pic">
              <span className="tag">100% Cotton</span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/layer-top.webp" alt={`Shudh ${p.name} pad`} style={{ height: p.padHeight }} />
            </div>
            <div className="card-title">
              <h3>{p.name}</h3>
              <span>{p.size}</span>
            </div>
            <p className="muted">{p.desc}</p>
            <span className="price">{rupees(p.price)} <small>· pack of {p.pack}</small></span>
            <div className="card-actions">
              <div className="stepper">
                <button onClick={() => setQty((q) => ({ ...q, [p.id]: Math.max(1, q[p.id] - 1) }))} aria-label="Decrease quantity">−</button>
                <span>{qty[p.id]}</span>
                <button onClick={() => setQty((q) => ({ ...q, [p.id]: Math.min(9, q[p.id] + 1) }))} aria-label="Increase quantity">+</button>
              </div>
              <button
                className="btn btn-primary grow"
                onClick={() => {
                  add(p.id, qty[p.id]);
                  showToast(`${qty[p.id]} × Shudh ${p.name} added to your bag`);
                }}
              >
                Add to bag
              </button>
            </div>
          </article>
        ))}
      </div>
      <div className="center">
        <button className="text-link" onClick={() => setOpen(true)}>View bag &amp; checkout</button>
      </div>
    </section>
  );
}

/* ───────── Story ───────── */
export function Story() {
  return (
    <section className="green-band">
      <div className="container split">
        <div className="story-emblem">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/shudh-emblem.png" alt="Shudh emblem" />
        </div>
        <div className="story-copy">
          <span className="eyebrow light">Shudh · शुद्ध</span>
          <h2>Shudh means <em>pure.</em></h2>
          <p>We started Shudh with one simple belief: what touches you every month should be as pure as you are. So we kept it to cotton, and kept it honest.</p>
          <div className="values">
            <div><strong>Pure</strong><span>Cotton you can feel</span></div>
            <div><strong>Gentle</strong><span>No added fragrance</span></div>
            <div><strong>Honest</strong><span>Every layer listed</span></div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────── FAQ ───────── */
const faqData = [
  { q: "How do I order?", a: "Add pads to your bag and tap Checkout. Enter your address and WhatsApp number, choose UPI or cash on delivery, and your order opens in WhatsApp ready to send. You can also save a copy of the order to your own WhatsApp. We confirm every order on WhatsApp." },
  { q: "How do I contact customer care?", a: `Call or WhatsApp ${store.careNumberDisplay}, or email ${store.careEmail}.` },
  { q: "How do I pay?", a: "Pay by UPI (scan the QR or tap to open your UPI app) and add the transaction ID before sending the order. Cash on delivery is also available." },
  { q: "Are Shudh pads really 100% cotton?", a: "Shudh pads are made with 100% natural cotton and verified organic cotton components, with a plant-based absorbent core. Every layer is shown on this page and on our pack." },
  { q: "Are they suitable for sensitive skin?", a: "Cotton is soft and breathable, and we add no fragrance, which is why many people with sensitive skin prefer it. If you have a skin condition, check with your doctor." },
  { q: "How often should I change my pad?", a: "Change every 4 to 6 hours, or sooner if it feels full, even on light days." },
  { q: "Where do you deliver?", a: store.deliveryNote },
];

export function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <section id="faq" className="container narrow section">
      <h2 className="center">Questions, answered</h2>
      <div className="faq">
        {faqData.map((x, i) => (
          <div key={x.q} className="faq-item">
            <button aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
              {x.q}
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true" className={open === i ? "rot" : ""}><path d="M12 5v14M5 12h14" /></svg>
            </button>
            {open === i && <p>{x.a}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}

/* ───────── Join + footer ───────── */
export function Join() {
  return (
    <section className="join-wrap">
      <div className="join marble">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/shudh-lockup.png" alt="Shudh — For a Pure You" className="lockup" />
        <p>Questions, bulk orders or help with an order? Our customer care team is happy to help.</p>
        <div className="contact-row">
          <a className="btn btn-whatsapp btn-lg" href={whatsappLink("Hi Shudh! I'd like to know more about your pure cotton pads.", store.careNumber)} target="_blank" rel="noopener">
            <WhatsAppIcon /> WhatsApp us
          </a>
          <a className="btn btn-ghost btn-lg" href={`tel:+${store.careNumber}`}>Call {store.careNumberDisplay}</a>
        </div>
        <a className="text-link" href={`mailto:${store.careEmail}`}>{store.careEmail}</a>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-row">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/shudh-wordmark.png" alt="Shudh" className="footer-word" />
        <nav aria-label="Footer">
          <a href="#inside">Inside the pad</a>
          <a href="#shop">Shop</a>
          <a href="#faq">FAQ</a>
        </nav>
        <div className="footer-contact">
          <a href={`tel:+${store.careNumber}`}>Customer care: {store.careNumberDisplay}</a>
          <a href={`mailto:${store.careEmail}`}>{store.careEmail}</a>
        </div>
        <span>© {new Date().getFullYear()} Shudh. For a Pure You.</span>
      </div>
    </footer>
  );
}
