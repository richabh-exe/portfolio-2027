"use client";

import { useState } from "react";
import { FlowNumber } from "@/components/kosh/flow-number/flow-number";
import "@/components/kosh/motion/tokens.css";
import { useStill } from "@/lib/use-still";

const pushes = [3, 4, 2, 5];
const history = [8, 11, 5, 16, 10, 13];
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function CommitDemo() {
  const [demo, setDemo] = useState({ count: 0, last: 0, pushes: 0 });
  const [calm, setCalm] = useState(false);
  const userStill = useStill();
  const still = calm || userStill;
  const week = [...history, 4 + demo.count];
  function push() {
    setDemo((current) => {
      const amount = pushes[current.pushes % pushes.length];
      return { count: current.count + amount, last: amount, pushes: current.pushes + 1 };
    });
  }

  return (
    <section className="commit-demo" aria-label="Interactive Kosh UI sample dashboard">
      <div className="demo-head"><span className="label">Commits this year · Sample data</span>
        <label><input type="checkbox" checked={still} disabled={userStill} onChange={(event) => setCalm(event.target.checked)} /> Reduced motion</label>
      </div>
      <div className="demo-data">
        <div>
          <div className="demo-number"><FlowNumber data={1286 + demo.count} motion={still ? "none" : "auto"} /></div>
          <p aria-live="polite" className="demo-change">{demo.last ? "+" + demo.last + " commits · " + (1286 + demo.count).toLocaleString("en-US") + " total" : "4 commits so far today"}</p>
        </div>
        <ol aria-label="Commits by day" className="week-chart">{week.map((n, i) => (
          <li key={days[i]} aria-label={days[i] + ", " + n + " commits"}>
            <span style={{ height: (n / Math.max(...week)) * 70, transitionDuration: still ? "0s" : "240ms" }} />
            <small>{days[i]}</small>
          </li>
        ))}</ol>
      </div>
      <button className="action-pill" type="button" onClick={push}>Push commits <span aria-hidden="true">↗</span></button>
    </section>
  );
}
