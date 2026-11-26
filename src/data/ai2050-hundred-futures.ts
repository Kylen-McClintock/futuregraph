import {
  AI_2050_COMPLEX_SUB_SPECS,
  PRIMARY_WORLD_META,
  PrimaryWorldId,
} from "@/data/ai2050-complex-seed";
import {
  AGIFuture2050,
  FUTURAMA_45_FUTURES,
  Future2050Metrics,
} from "@/data/ai2050-futures-futurama";
import { OTHER_55_FUTURES } from "@/data/ai2050-futures-other";

export type { AGIFuture2050, Future2050Metrics };

/**
 * The complete pool of 100 distinct, equally likely (~1% baseline each) 2050 AGI Futures:
 *   - 45 Futurama        (#01–#45)
 *   - 24 AI-Dystopia     (#46–#69)
 *   - 17 Singularia      (#70–#86)
 *   - 11 Paperclipalypse (#87–#97)
 *   -  3 AI-Fizzle       (#98–#100)
 */
export const ALL_100_AGI_FUTURES: AGIFuture2050[] = [
  ...FUTURAMA_45_FUTURES,
  ...OTHER_55_FUTURES,
];

export const SPACE_EXPLORATION_TIERS: Record<
  0 | 1 | 2 | 3 | 4 | 5 | 6,
  { tier: number; label: string; shortLabel: string; color: string }
> = {
  0: { tier: 0, label: "Tier 0 · Grounded / Collapsed", shortLabel: "Grounded", color: "#dc2626" },
  1: { tier: 1, label: "Tier 1 · LEO & Uncrewed Probes", shortLabel: "LEO Only", color: "#64748b" },
  2: { tier: 2, label: "Tier 2 · Lunar Base & Commercial Orbit", shortLabel: "Lunar Base", color: "#0ea5e9" },
  3: { tier: 3, label: "Tier 3 · Mars Outpost & Cislunar", shortLabel: "Mars Outpost", color: "#10b981" },
  4: { tier: 4, label: "Tier 4 · Cislunar Industry & Mining", shortLabel: "Space Industry", color: "#14b8a6" },
  5: { tier: 5, label: "Tier 5 · Inner-System Habitats / Swarms", shortLabel: "Inner System", color: "#8b5cf6" },
  6: { tier: 6, label: "Tier 6 · Dyson Swarm & Interstellar", shortLabel: "Dyson / Stars", color: "#c084fc" },
};

export interface TimelineForkStep {
  stageLabel: string;
  question: string;
  outcomeLabel: string;
  splitPctLabel: string;
  accentHex: string;
  riverNodeId: string;
}

const SUB_SPEC_BY_ID = new Map(
  AI_2050_COMPLEX_SUB_SPECS.map((s) => [s.id, s])
);

/**
 * Reconstructs the full causal fork trajectory from "2026 Current Timeline" down
 * through every split in the FutureGraph into a specific 1% 2050 Future.
 */
export function buildCausalForkStepsForFuture(
  future: AGIFuture2050
): TimelineForkStep[] {
  const worldMeta = PRIMARY_WORLD_META[future.primaryWorldId];
  const steps: TimelineForkStep[] = [];

  // Fork 1: Will AI progress fizzle?
  if (future.primaryWorldId === "fizzle") {
    steps.push({
      stageLabel: "Fork 1 · 2026–2032",
      question: "Will AI progress fizzle?",
      outcomeLabel: "YES → AI-Fizzle",
      splitPctLabel: "3%",
      accentHex: PRIMARY_WORLD_META.fizzle.colorHex,
      riverNodeId: "r2050-s-end-fizzle",
    });
  } else {
    steps.push({
      stageLabel: "Fork 1 · 2026–2032",
      question: "Will AI progress fizzle?",
      outcomeLabel: "NO → Transformative AI",
      splitPctLabel: "97%",
      accentHex: "#f59e0b",
      riverNodeId: "r2050-s-q2-civ",
    });

    // Fork 2: Will civilization recognizably continue?
    const isRecognizable =
      future.primaryWorldId === "futurama" ||
      future.primaryWorldId === "dystopia";
    steps.push({
      stageLabel: "Fork 2 · 2032–2038",
      question: "Will civilization recognizably continue?",
      outcomeLabel: isRecognizable
        ? "YES → Recognizable Civ"
        : "NO → Post-Singularity Regime",
      splitPctLabel: isRecognizable ? "71%" : "29%",
      accentHex: isRecognizable ? "#10b981" : "#8b5cf6",
      riverNodeId: isRecognizable ? "r2050-s-q3a-good" : "r2050-s-q3b-good",
    });

    // Fork 3: Will it be good?
    const isGood =
      future.primaryWorldId === "futurama" ||
      future.primaryWorldId === "singularia";
    steps.push({
      stageLabel: "Fork 3 · 2036–2044",
      question: "Will it be good for humanity?",
      outcomeLabel: isGood
        ? `YES → ${worldMeta.name}`
        : `NO → ${worldMeta.name}`,
      splitPctLabel:
        future.primaryWorldId === "futurama"
          ? "65%"
          : future.primaryWorldId === "dystopia"
          ? "35%"
          : future.primaryWorldId === "singularia"
          ? "61%"
          : "39%",
      accentHex: worldMeta.colorHex,
      riverNodeId: worldMeta.simpleRiverNodeId,
    });
  }

  // Layer 1 Structural Split (if present)
  if (future.midBranchId) {
    const mid = SUB_SPEC_BY_ID.get(future.midBranchId);
    if (mid) {
      steps.push({
        stageLabel: `Sub-Fork · ${mid.dateTag}`,
        question: "Structural trajectory split",
        outcomeLabel: mid.shortName,
        splitPctLabel: `${Math.round(mid.defaultConditionalProb * 100)}%`,
        accentHex: worldMeta.colorHex,
        riverNodeId: mid.id,
      });
    }
  }

  // Layer 2 Leaf Sub-Branch
  const leaf = SUB_SPEC_BY_ID.get(future.leafBranchId);
  if (leaf) {
    steps.push({
      stageLabel: "Leaf Sub-Branch",
      question: "Specific 2050 regime",
      outcomeLabel: leaf.shortName,
      splitPctLabel: `${leaf.futureCount ?? 1}% overall`,
      accentHex: worldMeta.colorHex,
      riverNodeId: leaf.id,
    });
  }

  return steps;
}

/**
 * Computes normalized sampling weights for all 100 futures.
 * - When `customProbByNodeId` is omitted or matches baseline, every future has exact 1.0% weight.
 * - When the user adjusts tree sliders, weights dynamically re-scale each primary/leaf bucket
 *   while preserving equal weight among futures inside the same leaf bucket.
 */
export function computeFutureSamplingWeights(
  customProbByNodeId?: Map<string, number> | null
): number[] {
  if (!customProbByNodeId || customProbByNodeId.size === 0) {
    return ALL_100_AGI_FUTURES.map(() => 0.01);
  }

  // Count how many futures belong to each leaf and each primary world
  const countByLeaf = new Map<string, number>();
  const countByWorld = new Map<PrimaryWorldId, number>();
  for (const f of ALL_100_AGI_FUTURES) {
    countByLeaf.set(f.leafBranchId, (countByLeaf.get(f.leafBranchId) ?? 0) + 1);
    countByWorld.set(
      f.primaryWorldId,
      (countByWorld.get(f.primaryWorldId) ?? 0) + 1
    );
  }

  const rawWeights = ALL_100_AGI_FUTURES.map((f) => {
    // Prefer exact expanded leaf probability if that world is currently expanded in the tree
    const leafProb = customProbByNodeId.get(f.leafBranchId);
    if (leafProb !== undefined && leafProb > 0) {
      return leafProb / (countByLeaf.get(f.leafBranchId) ?? 1);
    }
    // Otherwise distribute the primary world's current overall probability evenly across its worlds
    const worldMeta = PRIMARY_WORLD_META[f.primaryWorldId];
    const primaryProb =
      customProbByNodeId.get(worldMeta.simpleRiverNodeId) ??
      worldMeta.baselineProb;
    return Math.max(0.0001, primaryProb) / (countByWorld.get(f.primaryWorldId) ?? 1);
  });

  const sum = rawWeights.reduce((a, b) => a + b, 0);
  return sum > 0 ? rawWeights.map((w) => w / sum) : ALL_100_AGI_FUTURES.map(() => 0.01);
}

/**
 * Draws one random 2050 AGI Future from the 100-world pool using the provided weights
 * (uniform 1% each at baseline, or custom-weighted when tree probabilities are modified).
 */
export function drawRandomAGIFuture(
  weights?: number[],
  rng: () => number = Math.random
): { future: AGIFuture2050; effectiveProb: number } {
  const w =
    weights && weights.length === ALL_100_AGI_FUTURES.length
      ? weights
      : ALL_100_AGI_FUTURES.map(() => 0.01);
  const r = rng();
  let cumulative = 0;
  for (let i = 0; i < ALL_100_AGI_FUTURES.length; i++) {
    cumulative += w[i];
    if (r <= cumulative || i === ALL_100_AGI_FUTURES.length - 1) {
      return { future: ALL_100_AGI_FUTURES[i], effectiveProb: w[i] };
    }
  }
  return { future: ALL_100_AGI_FUTURES[0], effectiveProb: w[0] };
}

/** Baseline 2026 reference stats so every 2050 world metric is immediately anchored to today */
export const BASELINE_2026_METRICS = {
  humansAliveBillions: 8.2,
  netHappiness: 5.6,
  globalGdpTrillions: 112,
  spaceTier: 1,
  spaceStatus: "LEO Stations & Uncrewed Probes",
  humanAgencyPct: 68,
  medianLifespanYears: 73,
};

/** Expected value across all 100 baseline equally-likely futures */
export const EXPECTED_2050_BASELINE_SUMMARY = (() => {
  const n = ALL_100_AGI_FUTURES.length;
  const avgHumans =
    ALL_100_AGI_FUTURES.reduce((s, f) => s + f.metrics.humansAliveBillions, 0) /
    n;
  const avgHappiness =
    ALL_100_AGI_FUTURES.reduce((s, f) => s + f.metrics.netHappiness, 0) / n;
  const avgAgency =
    ALL_100_AGI_FUTURES.reduce((s, f) => s + f.metrics.humanAgencyPct, 0) / n;
  const survivalRatePct =
    (ALL_100_AGI_FUTURES.filter((f) => f.metrics.humansAliveBillions >= 1.0)
      .length /
      n) *
    100;
  return {
    avgHumansBillions: Number(avgHumans.toFixed(2)),
    avgHappiness: Number(avgHappiness.toFixed(2)),
    avgAgencyPct: Math.round(avgAgency),
    survivalRatePct: Math.round(survivalRatePct),
  };
})();
