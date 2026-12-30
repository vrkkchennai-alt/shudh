"use client";

import dynamic from "next/dynamic";
import { useState } from "react";

const CottonScene = dynamic(() => import("./CottonScene"), { ssr: false });

export default function Hero() {
  const [manual, setManual] = useState<number | null>(null);
  const [replayKey, setReplayKey] = useState(0);
  const [progress, setProgress] = useState(0);

  return (
    <div className="marble">
      <section id="top" className="container hero">
        <div className="hero-copy rise">
          <span className="eyebrow"><span className="rule" />100% Pure Cotton Sanitary Pads</span>
          <h1>For a <em>pure</em> you.</h1>
          <p className="lead">Split a Shudh pad open and all you find is soft, breathable cotton. Made for your skin, your comfort and your peace of mind, every day of your cycle.</p>
          <div className="hero-ctas">
            <a href="#shop" className="btn btn-primary btn-lg">Shop the range</a>
            <a href="#inside" className="text-link">See what&apos;s inside</a>
          </div>
        </div>

        <div className="hero-visual">
          <div className="arch">
            <div className="arch-line" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/shudh-emblem.png" alt="" className="arch-watermark" />
            <div className="arch-glow" />
            <CottonScene manual={manual} replayKey={replayKey} onProgress={setProgress} />
            <span className="arch-caption">Pure cotton, inside and out</span>
          </div>
          <div className="scrub">
            <label htmlFor="bloom">Bloom the cotton</label>
            <input
              id="bloom"
              type="range"
              min={0}
              max={100}
              value={manual === null ? progress : Math.round(manual * 100)}
              onChange={(e) => setManual(Number(e.target.value) / 100)}
            />
            <button
              type="button"
              className="icon-btn round"
              aria-label="Bloom again"
              onClick={() => {
                setManual(null);
                setReplayKey((k) => k + 1);
              }}
            >
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7" /><path d="M4 4v4h4" /></svg>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
