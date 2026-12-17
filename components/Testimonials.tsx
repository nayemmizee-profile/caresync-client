"use client";

import { useEffect, useState } from "react";
import { Quote, Star } from "lucide-react";

const TESTIMONIALS = [
  {
    text: "Booked a cardiologist in Berlin at 9pm, paid online, and saw the doctor on video the next morning. The report summary arrived in my dashboard right after.",
    name: "Hannah Schneider",
    role: "Patient · Berlin",
    initials: "HS",
  },
  {
    text: "As a new shopkeeper in Hamburg, clinic queues cost me a full day's income. With CareSync I pick a slot during lunch and reach exactly on time.",
    name: "Lukas Weber",
    role: "Patient · Hamburg",
    initials: "LW",
  },
  {
    text: "The AI assistant pointed me to the right department when my daughter had a recurring rash. Two weeks of guessing ended in one evening.",
    name: "Familie Yılmaz",
    role: "Patient · Köln",
    initials: "FY",
  },
  {
    text: "Our practice schedules used to be a paper register. Now patients book ahead, I see their notes before the visit, and payments settle automatically.",
    name: "Dr. med. Thomas Richter",
    role: "Allgemeinmedizin · München",
    initials: "TR",
  },
];

export default function Testimonials() {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setIndex((i) => (i + 1) % TESTIMONIALS.length), 6000);
    return () => clearInterval(t);
  }, []);
  const item = TESTIMONIALS[index];

  return (
    <div className="quote" aria-live="polite">
      <Quote size={34} style={{ color: "var(--teal)" }} />
      <blockquote>“{item.text}”</blockquote>
      <div style={{ display: "flex", justifyContent: "center", gap: 3, color: "#f5a623", marginBottom: 10 }}>
        {[0, 1, 2, 3, 4].map((s) => <Star key={s} size={17} fill="currentColor" />)}
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12 }}>
        <span className="avatar-dot">{item.initials}</span>
        <span style={{ textAlign: "left" }}>
          <b style={{ display: "block" }}>{item.name}</b>
          <span className="meta" style={{ fontSize: 13 }}>{item.role}</span>
        </span>
      </div>
      <div className="dots">
        {TESTIMONIALS.map((_, i) => (
          <button
            key={i}
            className={i === index ? "on" : ""}
            onClick={() => setIndex(i)}
            aria-label={`Testimonial ${i + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
