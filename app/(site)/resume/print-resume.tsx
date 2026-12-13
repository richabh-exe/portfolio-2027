"use client";

export function PrintResume() {
  return <button type="button" className="action-pill" onClick={() => window.print()}>Print or save PDF ↓</button>;
}
