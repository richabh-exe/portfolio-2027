"use client";

import { useState } from "react";
import type { LabExperiment } from "@/lib/content";
import { RippleExperiment } from "./ripple-experiment";
import { SpringExperiment } from "./spring-experiment";
import { WeightExperiment } from "./weight-experiment";

const controls = {
  weight: { label: "Reach", values: ["Narrow", "Wide"], Stage: WeightExperiment },
  spring: { label: "Spring", values: ["Soft", "Snappy"], Stage: SpringExperiment },
  ripple: { label: "Wave", values: ["Slow", "Fast"], Stage: RippleExperiment },
};

export function ExperimentStage({ slug }: { slug: LabExperiment["slug"] }) {
  const [alternate, setAlternate] = useState(false);
  const { Stage, label, values } = controls[slug];
  return (
    <div>
      <div className="lab-window"><Stage alternate={alternate} /></div>
      <div role="group" aria-label={label + " setting"} className="lab-settings">
        <span className="label">{label}</span>
        {values.map((value, index) => <button key={value} type="button" aria-pressed={alternate === Boolean(index)} onClick={() => setAlternate(Boolean(index))}>{value}</button>)}
      </div>
    </div>
  );
}
