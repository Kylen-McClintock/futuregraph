"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Compass,
  Dices,
  Filter,
  GitBranch,
  Heart,
  History,
  Layers,
  MapPin,
  Rocket,
  RotateCcw,
  Search,
  Shield,
  Sparkles,
  TrendingUp,
  Users,
  X,
  Zap,
  Activity,
} from "lucide-react";
import {
  AI_2050_COMPLEX_SUB_SPECS,
  ALL_PRIMARY_WORLD_IDS,
  PRIMARY_WORLD_META,
  PrimaryWorldId,
} from "@/data/ai2050-complex-seed";
import {
  AGIFuture2050,
  ALL_100_AGI_FUTURES,
  BASELINE_2026_METRICS,
  EXPECTED_2050_BASELINE_SUMMARY,
  SPACE_EXPLORATION_TIERS,
  buildCausalForkStepsForFuture,
  computeFutureSamplingWeights,
  drawRandomAGIFuture,
} from "@/data/ai2050-hundred-futures";
import {
  LIGHT_DISMISS_ATTRS,
  useLightDismissFallback,
} from "@/components/dialog-utils";

interface PulledTimelineRecord {
  pullId: number;
  future: AGIFuture2050;
  effectiveProb: number;
}

export interface TimelineFuturePullerProps {
  open: boolean;
  onClose: () => void;
  /** Optional map of current overall probabilities by river node ID from the live FutureGraph */
  liveTreeProbByNodeId?: Map<string, number> | null;
  /** Whether the user has customized splits on the live FutureGraph */
  hasCustomTreeSplits?: boolean;
  /** Initial tab when opening */
  initialTab?: "puller" | "archive";
  /** Optional initial filter when clicking from a specific primary world or leaf */
  initialWorldFilter?: PrimaryWorldId | "all";
  initialLeafFilter?: string | "all";
  /** Callback to expand a world's sub-tree and highlight that branch on the main FutureGraph */
  onLocateBranchOnGraph?: (
    primaryWorldId: PrimaryWorldId,
    leafRiverNodeId: string,
    leafCanonicalNodeId: string
  ) => void;
}

const SUB_SPEC_MAP = new Map(AI_2050_COMPLEX_SUB_SPECS.map((s) => [s.id, s]));

function getHappinessColor(val: number): string {
  if (val >= 8.5) return "#8b5cf6";
  if (val >= 6.8) return "#10b981";
  if (val >= 5.0) return "#0ea5e9";
  if (val >= 3.2) return "#f59e0b";
  if (val >= 1.5) return "#f43f5e";
  return "#dc2626";
}

function getAgencyColor(val: number): string {
  if (val >= 75) return "#10b981";
  if (val >= 45) return "#f59e0b";
  if (val >= 15) return "#f43f5e";
  return "#dc2626";
}

function getGdpLogPct(trillions: number): number {
  if (trillions <= 0) return 0;
  // Log scale from $1T to $7000T
  const pct = (Math.log10(Math.max(1, trillions)) / Math.log10(7000)) * 100;
  return Math.max(4, Math.min(100, pct));
}

/**
 * Consistent 6-Metric Visual Outcome Scorecard shared across every single one of the 100 futures.
 */
export function OutcomeMetricsScorecard({
  future,
  compact = false,
}: {
  future: AGIFuture2050;
  compact?: boolean;
}) {
  const { metrics } = future;
  const spaceInfo = SPACE_EXPLORATION_TIERS[metrics.spaceTier];
  const happyColor = getHappinessColor(metrics.netHappiness);
  const agencyColor = getAgencyColor(metrics.humanAgencyPct);
  const humansPct = Math.min(100, (metrics.humansAliveBillions / 11.5) * 100);
  const humans2026Pct = (BASELINE_2026_METRICS.humansAliveBillions / 11.5) * 100;
  const lifespanPct = Math.min(100, (metrics.medianLifespanYears / 200) * 100);
  const lifespan2026Pct = (BASELINE_2026_METRICS.medianLifespanYears / 200) * 100;
  const gdpPct = getGdpLogPct(metrics.globalGdpTrillions);
  const gdp2026Pct = getGdpLogPct(BASELINE_2026_METRICS.globalGdpTrillions);

  return (
    <div
      className={`grid gap-2.5 ${
        compact
          ? "grid-cols-2 sm:grid-cols-3"
          : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
      }`}
    >
      {/* 1. Humans Alive (2050) */}
      <div className="rounded-xl border border-slate-800/90 bg-slate-950/85 p-3 flex flex-col justify-between gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-slate-400">
            <Users className="h-3.5 w-3.5 text-sky-400" />
            <span>Humans Alive</span>
          </span>
          <span className="text-[10px] font-mono text-slate-500">
            2026: 8.2B
          </span>
        </div>
        <div>
          <div className="flex items-baseline justify-between gap-2">
            <span
              className={`text-xl font-extrabold font-mono tabular-nums ${
                metrics.humansAliveBillions === 0
                  ? "text-red-400"
                  : metrics.humansAliveBillions < 3
                  ? "text-rose-400"
                  : "text-white"
              }`}
            >
              {metrics.humansAliveBillions === 0
                ? "0 (Extinct)"
                : metrics.humansAliveBillions < 1
                ? `${Math.round(metrics.humansAliveBillions * 1000)}M`
                : `${metrics.humansAliveBillions.toFixed(1)}B`}
            </span>
            {metrics.digitalMindsNote && (
              <span className="rounded bg-violet-500/20 border border-violet-400/40 px-1.5 py-0.5 text-[10px] font-mono font-semibold text-violet-200 truncate">
                {metrics.digitalMindsNote}
              </span>
            )}
          </div>
          <div className="relative mt-2 h-2 w-full rounded-full bg-slate-800/90 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${humansPct}%`,
                backgroundColor:
                  metrics.humansAliveBillions < 2
                    ? "#dc2626"
                    : metrics.humansAliveBillions < 8
                    ? "#f59e0b"
                    : "#38bdf8",
              }}
            />
            <div
              title="2026 Baseline (8.2B)"
              className="absolute top-0 bottom-0 w-0.5 bg-white/75"
              style={{ left: `${humans2026Pct}%` }}
            />
          </div>
        </div>
      </div>

      {/* 2. Net Happiness / Flourishing (0-10) */}
      <div className="rounded-xl border border-slate-800/90 bg-slate-950/85 p-3 flex flex-col justify-between gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-slate-400">
            <Heart className="h-3.5 w-3.5 text-emerald-400" />
            <span>Net Happiness</span>
          </span>
          <span className="text-[10px] font-mono text-slate-500">
            2026: 5.6/10
          </span>
        </div>
        <div>
          <div className="flex items-baseline justify-between gap-2">
            <span
              className="text-xl font-extrabold font-mono tabular-nums"
              style={{ color: happyColor }}
            >
              {metrics.netHappiness.toFixed(1)}
              <span className="text-xs text-slate-400 font-normal"> / 10</span>
            </span>
            <span className="text-[11px] font-mono text-slate-400">
              {metrics.netHappiness >= 8.5
                ? "Flourishing"
                : metrics.netHappiness >= 7.0
                ? "High Well-Being"
                : metrics.netHappiness >= 5.5
                ? "Baseline / Mixed"
                : metrics.netHappiness >= 2.5
                ? "Grim / Unfree"
                : "Catastrophic"}
            </span>
          </div>
          <div className="relative mt-2 h-2 w-full rounded-full bg-slate-800/90 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${metrics.netHappiness * 10}%`,
                backgroundColor: happyColor,
              }}
            />
            <div
              title="2026 Baseline (5.6/10)"
              className="absolute top-0 bottom-0 w-0.5 bg-white/75"
              style={{ left: "56%" }}
            />
          </div>
        </div>
      </div>

      {/* 3. Global GDP / Material Abundance */}
      <div className="rounded-xl border border-slate-800/90 bg-slate-950/85 p-3 flex flex-col justify-between gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-slate-400">
            <TrendingUp className="h-3.5 w-3.5 text-amber-400" />
            <span>2050 Global GDP</span>
          </span>
          <span className="text-[10px] font-mono text-slate-500">
            2026: $112T
          </span>
        </div>
        <div>
          <div className="text-lg font-extrabold font-mono text-amber-300 tabular-nums truncate">
            {metrics.gdpDisplay}
          </div>
          <div className="relative mt-2 h-2 w-full rounded-full bg-slate-800/90 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${gdpPct}%`,
                backgroundColor:
                  metrics.globalGdpTrillions === 0
                    ? "#dc2626"
                    : metrics.globalGdpTrillions >= 1500
                    ? "#8b5cf6"
                    : "#f59e0b",
              }}
            />
            <div
              title="2026 Baseline ($112T)"
              className="absolute top-0 bottom-0 w-0.5 bg-white/75"
              style={{ left: `${gdp2026Pct}%` }}
            />
          </div>
        </div>
      </div>

      {/* 4. State of Space Exploration (Tier 0..6 Ladder) */}
      <div className="rounded-xl border border-slate-800/90 bg-slate-950/85 p-3 flex flex-col justify-between gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-slate-400">
            <Rocket className="h-3.5 w-3.5 text-violet-400" />
            <span>Space Exploration</span>
          </span>
          <span
            className="rounded px-1.5 py-0.5 text-[10px] font-mono font-bold"
            style={{
              backgroundColor: `${spaceInfo.color}25`,
              color: spaceInfo.color,
            }}
          >
            Tier {metrics.spaceTier}/6
          </span>
        </div>
        <div>
          <div className="text-xs font-bold text-slate-100 leading-snug line-clamp-2">
            {metrics.spaceStatus}
          </div>
          {/* 6-Step Segmented Space Ladder */}
          <div
            className="mt-2 grid grid-cols-6 gap-1"
            aria-label={`Space exploration tier ${metrics.spaceTier} of 6`}
          >
            {[1, 2, 3, 4, 5, 6].map((step) => (
              <div
                key={step}
                className="h-1.5 rounded-full transition-all"
                style={{
                  backgroundColor:
                    metrics.spaceTier >= step
                      ? spaceInfo.color
                      : "rgba(51, 65, 85, 0.7)",
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* 5. Human Agency & Freedom (0-100%) */}
      <div className="rounded-xl border border-slate-800/90 bg-slate-950/85 p-3 flex flex-col justify-between gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-slate-400">
            <Shield className="h-3.5 w-3.5 text-emerald-400" />
            <span>Human Agency</span>
          </span>
          <span className="text-[10px] font-mono text-slate-500">
            2026: 68%
          </span>
        </div>
        <div>
          <div className="flex items-baseline justify-between gap-2">
            <span
              className="text-xl font-extrabold font-mono tabular-nums"
              style={{ color: agencyColor }}
            >
              {metrics.humanAgencyPct}%
            </span>
            <span className="text-[11px] font-mono text-slate-400">
              {metrics.humanAgencyPct >= 80
                ? "Self-Governing"
                : metrics.humanAgencyPct >= 50
                ? "Shared Control"
                : metrics.humanAgencyPct >= 15
                ? "Captured / Unfree"
                : "Disempowered"}
            </span>
          </div>
          <div className="relative mt-2 h-2 w-full rounded-full bg-slate-800/90 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${metrics.humanAgencyPct}%`,
                backgroundColor: agencyColor,
              }}
            />
            <div
              title="2026 Baseline (68%)"
              className="absolute top-0 bottom-0 w-0.5 bg-white/75"
              style={{ left: "68%" }}
            />
          </div>
        </div>
      </div>

      {/* 6. Median Healthy Lifespan */}
      <div className="rounded-xl border border-slate-800/90 bg-slate-950/85 p-3 flex flex-col justify-between gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-slate-400">
            <Activity className="h-3.5 w-3.5 text-fuchsia-400" />
            <span>Healthy Lifespan</span>
          </span>
          <span className="text-[10px] font-mono text-slate-500">
            2026: 73 yrs
          </span>
        </div>
        <div>
          <div className="text-lg font-extrabold font-mono text-fuchsia-300 tabular-nums">
            {metrics.lifespanDisplay}
          </div>
          <div className="relative mt-2 h-2 w-full rounded-full bg-slate-800/90 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${lifespanPct}%`,
                backgroundColor:
                  metrics.medianLifespanYears === 0
                    ? "#dc2626"
                    : metrics.medianLifespanYears >= 150
                    ? "#a855f7"
                    : metrics.medianLifespanYears >= 95
                    ? "#10b981"
                    : "#38bdf8",
              }}
            />
            <div
              title="2026 Baseline (73 yrs)"
              className="absolute top-0 bottom-0 w-0.5 bg-white/75"
              style={{ left: `${lifespan2026Pct}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Interactive Native `<dialog>` Studio:
 *   1. "Pull a Random 2050 Timeline" (draws 1 of 100 equally likely ~1% futures with
 *      fork-by-fork timeline trace, 100-sliver proportional probability ribbon, 6-metric
 *      dossier card, and Monte Carlo streak history).
 *   2. "Explore All 100 Futures" (filter by Primary World, any of 21 Sub-Branches, sort by
 *      any outcome metric, search, and jump straight to the branch on the FutureGraph).
 */
export function TimelineFuturePuller({
  open,
  onClose,
  liveTreeProbByNodeId = null,
  hasCustomTreeSplits = false,
  initialTab = "puller",
  initialWorldFilter = "all",
  initialLeafFilter = "all",
  onLocateBranchOnGraph,
}: TimelineFuturePullerProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  useLightDismissFallback(dialogRef);

  const [activeTab, setActiveTab] = useState<"puller" | "archive">(initialTab);
  const [samplingMode, setSamplingMode] = useState<"baseline100" | "customTree">(
    hasCustomTreeSplits ? "customTree" : "baseline100"
  );
  const [currentFuture, setCurrentFuture] = useState<AGIFuture2050>(
    ALL_100_AGI_FUTURES[0]
  );
  const [currentEffectiveProb, setCurrentEffectiveProb] = useState<number>(0.01);
  const [isRolling, setIsRolling] = useState(false);
  const [rollingCursorIdx, setRollingCursorIdx] = useState<number | null>(null);
  const [revealedStepCount, setRevealedStepCount] = useState<number>(99);
  const [pullHistory, setPullHistory] = useState<PulledTimelineRecord[]>([]);
  const pullCounterRef = useRef(0);
  const rollTimersRef = useRef<number[]>([]);

  // Archive filters
  const [worldFilter, setWorldFilter] = useState<PrimaryWorldId | "all">(
    initialWorldFilter
  );
  const [leafFilter, setLeafFilter] = useState<string | "all">(
    initialLeafFilter
  );
  const [sortBy, setSortBy] = useState<
    | "index"
    | "happiness_desc"
    | "happiness_asc"
    | "humans_desc"
    | "gdp_desc"
    | "space_desc"
    | "agency_desc"
  >("index");
  const [searchQuery, setSearchQuery] = useState("");

  // Sync dialog open/close imperatively via showModal() per Modern Web Guidance `dialog`
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      setActiveTab(initialTab);
      setWorldFilter(initialWorldFilter);
      setLeafFilter(initialLeafFilter);
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open, initialTab, initialWorldFilter, initialLeafFilter]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handleClose = () => {
      dialog.returnValue = "";
      onClose();
    };
    dialog.addEventListener("close", handleClose);
    return () => dialog.removeEventListener("close", handleClose);
  }, [onClose]);

  // Clear timers on unmount
  useEffect(() => {
    return () => {
      rollTimersRef.current.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const activeWeights = useMemo(() => {
    if (samplingMode === "customTree" && liveTreeProbByNodeId) {
      return computeFutureSamplingWeights(liveTreeProbByNodeId);
    }
    return ALL_100_AGI_FUTURES.map(() => 0.01);
  }, [samplingMode, liveTreeProbByNodeId]);

  const clearRollTimers = () => {
    rollTimersRef.current.forEach((t) => window.clearTimeout(t));
    rollTimersRef.current = [];
  };

  /** Pull 1 random future from 2026 with animated fork-by-fork cascade & ribbon sweep */
  const handlePullOne = useCallback(() => {
    clearRollTimers();
    const { future: chosen, effectiveProb } = drawRandomAGIFuture(activeWeights);
    const steps = buildCausalForkStepsForFuture(chosen);

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      setIsRolling(false);
      setRollingCursorIdx(null);
      setCurrentFuture(chosen);
      setCurrentEffectiveProb(effectiveProb);
      setRevealedStepCount(steps.length);
      pullCounterRef.current += 1;
      setPullHistory((prev) => [
        { pullId: pullCounterRef.current, future: chosen, effectiveProb },
        ...prev.slice(0, 49),
      ]);
      return;
    }

    setIsRolling(true);
    setRevealedStepCount(0);

    // Quick visceral sweep across the 100 proportional slivers (12 ticks over ~750ms)
    const sweepSteps = 12;
    for (let i = 0; i < sweepSteps; i++) {
      const t = window.setTimeout(() => {
        const randIdx = Math.floor(Math.random() * 100);
        setRollingCursorIdx(randIdx);
        // Progressively unlock causal fork chips along the way
        const progress = (i + 1) / sweepSteps;
        setRevealedStepCount(Math.max(1, Math.floor(progress * steps.length)));
      }, i * 58);
      rollTimersRef.current.push(t);
    }

    const finalTimer = window.setTimeout(() => {
      setIsRolling(false);
      setRollingCursorIdx(null);
      setCurrentFuture(chosen);
      setCurrentEffectiveProb(effectiveProb);
      setRevealedStepCount(steps.length);
      pullCounterRef.current += 1;
      setPullHistory((prev) => [
        { pullId: pullCounterRef.current, future: chosen, effectiveProb },
        ...prev.slice(0, 49),
      ]);
    }, sweepSteps * 58 + 70);
    rollTimersRef.current.push(finalTimer);
  }, [activeWeights]);

  /** Pull 10 timelines at once so the user viscerally feels the real probability distribution */
  const handlePullTen = useCallback(() => {
    clearRollTimers();
    setIsRolling(false);
    setRollingCursorIdx(null);
    const batch: PulledTimelineRecord[] = [];
    for (let i = 0; i < 10; i++) {
      const { future, effectiveProb } = drawRandomAGIFuture(activeWeights);
      pullCounterRef.current += 1;
      batch.push({
        pullId: pullCounterRef.current,
        future,
        effectiveProb,
      });
    }
    const latest = batch[0];
    setCurrentFuture(latest.future);
    setCurrentEffectiveProb(latest.effectiveProb);
    setRevealedStepCount(99);
    setPullHistory((prev) => [...batch, ...prev].slice(0, 50));
  }, [activeWeights]);

  // First pull when modal opens empty so user immediately lands on a fresh random timeline
  useEffect(() => {
    if (open && pullHistory.length === 0) {
      const { future, effectiveProb } = drawRandomAGIFuture(activeWeights);
      setCurrentFuture(future);
      setCurrentEffectiveProb(effectiveProb);
      setRevealedStepCount(99);
      pullCounterRef.current += 1;
      setPullHistory([
        { pullId: pullCounterRef.current, future, effectiveProb },
      ]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const currentWorldMeta = PRIMARY_WORLD_META[currentFuture.primaryWorldId];
  const currentLeafSpec = SUB_SPEC_MAP.get(currentFuture.leafBranchId);
  const currentForkSteps = useMemo(
    () => buildCausalForkStepsForFuture(currentFuture),
    [currentFuture]
  );

  // Observed stats across all pulled timelines
  const historySummary = useMemo(() => {
    if (pullHistory.length === 0) return null;
    const counts: Record<PrimaryWorldId, number> = {
      futurama: 0,
      dystopia: 0,
      singularia: 0,
      paperclip: 0,
      fizzle: 0,
    };
    let sumHumans = 0;
    let sumHappy = 0;
    let survived = 0;
    for (const r of pullHistory) {
      counts[r.future.primaryWorldId] += 1;
      sumHumans += r.future.metrics.humansAliveBillions;
      sumHappy += r.future.metrics.netHappiness;
      if (r.future.metrics.humansAliveBillions >= 1.0) survived += 1;
    }
    return {
      total: pullHistory.length,
      counts,
      avgHumans: (sumHumans / pullHistory.length).toFixed(1),
      avgHappy: (sumHappy / pullHistory.length).toFixed(1),
      survivalPct: Math.round((survived / pullHistory.length) * 100),
    };
  }, [pullHistory]);

  // Filtered & sorted 100-Futures Archive
  const filteredArchiveFutures = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = ALL_100_AGI_FUTURES.filter((f) => {
      if (worldFilter !== "all" && f.primaryWorldId !== worldFilter)
        return false;
      if (leafFilter !== "all" && f.leafBranchId !== leafFilter) return false;
      if (q) {
        const hay =
          `${f.title} ${f.snapshot2050} ${f.inflectionEvent} ${f.signatureTag} ${f.metrics.spaceStatus}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "happiness_desc")
        return b.metrics.netHappiness - a.metrics.netHappiness;
      if (sortBy === "happiness_asc")
        return a.metrics.netHappiness - b.metrics.netHappiness;
      if (sortBy === "humans_desc")
        return b.metrics.humansAliveBillions - a.metrics.humansAliveBillions;
      if (sortBy === "gdp_desc")
        return b.metrics.globalGdpTrillions - a.metrics.globalGdpTrillions;
      if (sortBy === "space_desc")
        return b.metrics.spaceTier - a.metrics.spaceTier;
      if (sortBy === "agency_desc")
        return b.metrics.humanAgencyPct - a.metrics.humanAgencyPct;
      return a.index - b.index;
    });
  }, [worldFilter, leafFilter, searchQuery, sortBy]);

  const leafOptionsForFilter = useMemo(() => {
    return AI_2050_COMPLEX_SUB_SPECS.filter(
      (s) =>
        s.subLayer === 2 &&
        (worldFilter === "all" || s.primaryWorldId === worldFilter)
    );
  }, [worldFilter]);

  return (
    <dialog
      ref={dialogRef}
      {...LIGHT_DISMISS_ATTRS}
      aria-labelledby="fg-timeline-puller-title"
      className="fg-futures-dialog overflow-hidden bg-[#070b14] text-slate-100 border border-slate-700/90 rounded-2xl shadow-2xl"
    >
      <div className="flex flex-col max-h-[92dvh]">
        {/* Modal Header */}
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-950/95 px-4 sm:px-6 py-3.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500/20 via-amber-500/20 to-violet-500/20 border border-amber-400/50 text-amber-300">
              <Dices className="h-5 w-5" />
            </div>
            <div>
              <h1
                id="fg-timeline-puller-title"
                className="text-base sm:text-lg font-extrabold text-white tracking-tight"
              >
                100 Equally Likely 2050 AGI Futures (~1% Each)
              </h1>
              <p className="text-[11px] sm:text-xs text-slate-400">
                45 Futurama · 24 AI-Dystopia · 17 Singularia · 11 Paperclipalypse · 3 AI-Fizzle — Pull a random future from 2026 to feel the odds.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Switch between Timeline Puller & Browse All 100 */}
            <div className="inline-flex rounded-xl border border-slate-800 bg-slate-900 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setActiveTab("puller")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-bold transition-colors ${
                  activeTab === "puller"
                    ? "bg-amber-500 text-slate-950"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                <Dices className="h-3.5 w-3.5" />
                <span>Pull Random Timeline</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("archive")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-bold transition-colors ${
                  activeTab === "archive"
                    ? "bg-sky-400 text-slate-950"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                <span>Browse All 100 Worlds</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="Close 100 AGI Futures studio"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-600 hover:text-white transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content Region */}
        <div
          className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-5"
          style={{
            scrollbarGutter: "stable",
            overscrollBehavior: "contain",
          }}
        >
          {activeTab === "puller" ? (
            <>
              {/* ============================================================ */}
              {/* 1. PULL ACTION CONTROLS + 100-WORLD PROPORTIONAL RIBBON      */}
              {/* ============================================================ */}
              <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      autoFocus
                      disabled={isRolling}
                      onClick={handlePullOne}
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 px-4 py-2.5 text-sm font-extrabold text-slate-950 shadow-lg shadow-amber-500/20 hover:brightness-110 active:scale-[0.99] disabled:opacity-60 transition-all"
                    >
                      <Dices className="h-4 w-4" />
                      <span>
                        {isRolling
                          ? "Branching from 2026…"
                          : "Pull a Random 2050 Future (1 of 100)"}
                      </span>
                    </button>

                    <button
                      type="button"
                      disabled={isRolling}
                      onClick={handlePullTen}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-sky-500/45 bg-sky-500/15 px-3.5 py-2.5 text-xs font-bold text-sky-200 hover:bg-sky-500/25 disabled:opacity-60 transition-colors"
                    >
                      <Zap className="h-3.5 w-3.5 text-sky-400" />
                      <span>Pull 10 Timelines</span>
                    </button>
                  </div>

                  {/* Baseline 1%-each vs Custom Tree Odds switcher */}
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <div className="inline-flex rounded-lg border border-slate-800 bg-slate-950 p-0.5">
                      <button
                        type="button"
                        onClick={() => setSamplingMode("baseline100")}
                        className={`rounded-md px-2.5 py-1 text-[11px] font-bold transition-colors ${
                          samplingMode === "baseline100"
                            ? "bg-emerald-500/25 text-emerald-200 border border-emerald-500/40"
                            : "text-slate-400 hover:text-white"
                        }`}
                      >
                        Baseline: 100 Equal Worlds (1% each)
                      </button>
                      <button
                        type="button"
                        onClick={() => setSamplingMode("customTree")}
                        className={`rounded-md px-2.5 py-1 text-[11px] font-bold transition-colors ${
                          samplingMode === "customTree"
                            ? "bg-violet-500/25 text-violet-200 border border-violet-500/40"
                            : "text-slate-400 hover:text-white"
                        }`}
                      >
                        {hasCustomTreeSplits
                          ? "My Edited Tree Odds"
                          : "Live Tree Odds"}
                      </button>
                    </div>
                  </div>
                </div>

                {/* 100-Sliver Proportional Probability Bar (each sliver = 1 distinct 1% world!) */}
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                    <span className="text-slate-400">
                      Each vertical sliver = 1 of the 100 distinct futures (click any sliver to inspect):
                    </span>
                    <div className="flex flex-wrap items-center gap-2.5">
                      {ALL_PRIMARY_WORLD_IDS.map((wId) => {
                        const meta = PRIMARY_WORLD_META[wId];
                        return (
                          <span
                            key={wId}
                            className="inline-flex items-center gap-1 text-[11px]"
                          >
                            <span
                              className="inline-block h-2.5 w-2.5 rounded-sm"
                              style={{ backgroundColor: meta.colorHex }}
                            />
                            <span className="text-slate-300 font-semibold">
                              {meta.shortLabel}
                            </span>
                            <span className="text-slate-500">
                              ({meta.baselineCount})
                            </span>
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  <div
                    className="flex h-7 w-full items-stretch gap-[1.5px] rounded-lg border border-slate-800 bg-slate-950 p-1"
                    role="group"
                    aria-label="100 proportional 2050 AGI futures bar"
                  >
                    {ALL_100_AGI_FUTURES.map((fut, idx) => {
                      const meta = PRIMARY_WORLD_META[fut.primaryWorldId];
                      const isActive =
                        !isRolling && currentFuture.id === fut.id;
                      const isScanner = isRolling && rollingCursorIdx === idx;
                      return (
                        <button
                          key={fut.id}
                          type="button"
                          onClick={() => {
                            if (isRolling) return;
                            setCurrentFuture(fut);
                            setCurrentEffectiveProb(activeWeights[idx] ?? 0.01);
                            setRevealedStepCount(99);
                          }}
                          title={`#${fut.index}/100 · ${meta.name}: ${fut.title}`}
                          aria-label={`Inspect Future #${fut.index}: ${fut.title} (${meta.name})`}
                          className={`flex-1 rounded-[2px] transition-transform ${
                            isActive || isScanner
                              ? "scale-y-125 ring-2 ring-white z-10"
                              : "opacity-80 hover:opacity-100 hover:scale-y-110"
                          }`}
                          style={{
                            backgroundColor:
                              isActive || isScanner ? "#ffffff" : meta.colorHex,
                          }}
                        />
                      );
                    })}
                  </div>
                </div>

                {/* Animated Causal Fork Path from 2026 Today -> Pulled 2050 World */}
                <div className="rounded-xl border border-slate-800/90 bg-slate-950/90 px-3.5 py-2.5">
                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/20 border border-amber-500/40 px-2 py-0.5 font-mono text-[11px] font-extrabold text-amber-300">
                      <Compass className="h-3 w-3" />
                      <span>2026 NOW</span>
                    </span>
                    {currentForkSteps.map((step, sIdx) => {
                      const visible = sIdx < revealedStepCount;
                      return (
                        <React.Fragment key={`${step.riverNodeId}-${sIdx}`}>
                          <ArrowRight
                            className={`h-3.5 w-3.5 transition-opacity ${
                              visible ? "text-slate-500 opacity-100" : "opacity-20"
                            }`}
                          />
                          <div
                            className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-0.5 text-[11px] font-mono transition-all duration-200 ${
                              visible ? "opacity-100" : "opacity-20"
                            }`}
                            style={{
                              borderColor: `${step.accentHex}66`,
                              backgroundColor: `${step.accentHex}18`,
                            }}
                          >
                            <span className="font-bold text-white">
                              {step.outcomeLabel}
                            </span>
                            <span
                              className="font-semibold"
                              style={{ color: step.accentHex }}
                            >
                              ({step.splitPctLabel})
                            </span>
                          </div>
                        </React.Fragment>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* ============================================================ */}
              {/* 2. PULLED 2050 WORLD DOSSIER CARD + 6-METRIC SCORECARD       */}
              {/* ============================================================ */}
              <div
                className="rounded-2xl border-2 p-4 sm:p-5 space-y-4 transition-colors shadow-xl"
                style={{
                  borderColor: `${currentWorldMeta.colorHex}80`,
                  background: `linear-gradient(145deg, rgba(15,23,42,0.96) 0%, ${currentWorldMeta.colorHex}14 100%)`,
                }}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1.5 max-w-3xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="rounded-full px-2.5 py-0.5 text-xs font-mono font-extrabold text-slate-950"
                        style={{ backgroundColor: currentWorldMeta.colorHex }}
                      >
                        WORLD #{String(currentFuture.index).padStart(2, "0")} OF 100
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${currentWorldMeta.accentBgClass} ${currentWorldMeta.accentBorderClass} ${currentWorldMeta.accentTextClass}`}
                      >
                        {currentWorldMeta.name} ({currentWorldMeta.baselineCount}/100 futures)
                      </span>
                      {currentLeafSpec && (
                        <span className="rounded-full border border-slate-700 bg-slate-900/90 px-2.5 py-0.5 text-[11px] font-mono text-slate-300">
                          Sub-Branch: {currentLeafSpec.shortName}
                        </span>
                      )}
                      <span className="rounded-full border border-amber-500/35 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-mono text-amber-300">
                        {samplingMode === "baseline100"
                          ? "~1.0% Equal Baseline Outcome"
                          : `~${(currentEffectiveProb * 100).toFixed(2)}% Under Custom Tree`}
                      </span>
                    </div>

                    <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                      {currentFuture.title}
                    </h2>
                  </div>

                  {onLocateBranchOnGraph && currentLeafSpec && (
                    <button
                      type="button"
                      onClick={() => {
                        onLocateBranchOnGraph(
                          currentFuture.primaryWorldId,
                          currentLeafSpec.id,
                          currentLeafSpec.canonicalNodeId
                        );
                        dialogRef.current?.close();
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/95 px-3 py-2 text-xs font-bold text-slate-200 hover:border-amber-400 hover:text-amber-200 transition-colors shrink-0"
                    >
                      <MapPin className="h-3.5 w-3.5 text-amber-400" />
                      <span>Expand &amp; Locate on Graph</span>
                    </button>
                  )}
                </div>

                {/* Turning Point + 2050 Vivid Narrative Snapshot */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
                  <div className="lg:col-span-4 rounded-xl border border-slate-800/90 bg-slate-950/80 p-3.5 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-amber-300">
                      <span>Key Inflection Point</span>
                      <span className="rounded bg-amber-500/20 px-1.5 py-0.5 font-extrabold">
                        {currentFuture.inflectionYear}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                      {currentFuture.inflectionEvent}
                    </p>
                    <div className="pt-1">
                      <span className="inline-block rounded-md border border-slate-700 bg-slate-900 px-2 py-0.5 text-[10px] font-mono font-semibold text-slate-300">
                        Archetype: {currentFuture.signatureTag}
                      </span>
                    </div>
                  </div>

                  <div className="lg:col-span-8 rounded-xl border border-slate-800/90 bg-slate-950/80 p-3.5 space-y-1.5">
                    <div className="text-[11px] font-mono uppercase tracking-wider text-sky-300">
                      What Earth &amp; Humanity Look Like in 2050
                    </div>
                    <p className="text-sm text-slate-100 leading-relaxed">
                      {currentFuture.snapshot2050}
                    </p>
                  </div>
                </div>

                {/* Consistent 6-Metric Visual Outcome Scorecard */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                      2050 Outcome Scorecard (White Tick = 2026 Today)
                    </span>
                    <span className="text-[11px] font-mono text-slate-500">
                      Baseline 100-World Avg: {EXPECTED_2050_BASELINE_SUMMARY.avgHumansBillions}B Humans ·{" "}
                      {EXPECTED_2050_BASELINE_SUMMARY.avgHappiness}/10 Happiness ·{" "}
                      {EXPECTED_2050_BASELINE_SUMMARY.survivalRatePct}% Survival
                    </span>
                  </div>
                  <OutcomeMetricsScorecard future={currentFuture} />
                </div>
              </div>

              {/* ============================================================ */}
              {/* 3. VISCERAL PULL HISTORY ("TIMELINES YOU'VE LIVED")          */}
              {/* ============================================================ */}
              {historySummary && (
                <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <History className="h-4 w-4 text-amber-400" />
                      <span className="text-xs font-extrabold uppercase tracking-wider text-white">
                        Your Pulled Timelines ({historySummary.total})
                      </span>
                      <span className="text-xs font-mono text-slate-400">
                        Avg Survivors: <strong className="text-sky-300">{historySummary.avgHumans}B</strong> · Avg Happiness:{" "}
                        <strong className="text-emerald-300">{historySummary.avgHappy}/10</strong> · Survival Rate:{" "}
                        <strong className="text-amber-300">{historySummary.survivalPct}%</strong>
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setPullHistory([])}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-[11px] font-semibold text-slate-400 hover:text-white"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Clear History</span>
                    </button>
                  </div>

                  {/* Observed Tally vs Baseline Expected */}
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {ALL_PRIMARY_WORLD_IDS.map((wId) => {
                      const meta = PRIMARY_WORLD_META[wId];
                      const count = historySummary.counts[wId];
                      const pct = Math.round(
                        (count / historySummary.total) * 100
                      );
                      return (
                        <div
                          key={wId}
                          className="rounded-xl border border-slate-800 bg-slate-950/90 px-2.5 py-2"
                        >
                          <div className="flex items-center justify-between text-[11px] font-mono">
                            <span
                              className="font-bold"
                              style={{ color: meta.colorHex }}
                            >
                              {meta.shortLabel}
                            </span>
                            <span className="text-white font-extrabold tabular-nums">
                              {count} ({pct}%)
                            </span>
                          </div>
                          <div className="text-[10px] font-mono text-slate-500 mt-0.5">
                            Expected: {meta.baselineCount}%
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Clickable Recent Pull Chips */}
                  <div className="flex flex-wrap gap-1.5">
                    {pullHistory.slice(0, 20).map((rec) => {
                      const meta = PRIMARY_WORLD_META[rec.future.primaryWorldId];
                      const isSelected = rec.future.id === currentFuture.id;
                      return (
                        <button
                          key={rec.pullId}
                          type="button"
                          onClick={() => {
                            setCurrentFuture(rec.future);
                            setCurrentEffectiveProb(rec.effectiveProb);
                            setRevealedStepCount(99);
                          }}
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] font-mono transition-all ${
                            isSelected
                              ? "ring-1 ring-white bg-slate-800 text-white font-bold"
                              : "bg-slate-950/85 text-slate-300 hover:bg-slate-800"
                          }`}
                          style={{ borderColor: `${meta.colorHex}66` }}
                        >
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: meta.colorHex }}
                          />
                          <span>#{rec.future.index}</span>
                          <span className="max-w-[140px] truncate">
                            {rec.future.title}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          ) : (
            /* ============================================================ */
            /* TAB 2: BROWSE & COMPARE ALL 100 DISTINCT 2050 AGI FUTURES    */
            /* ============================================================ */
            <div className="space-y-4">
              {/* Filter & Sort Controls */}
              <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-3.5 space-y-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setWorldFilter("all");
                      setLeafFilter("all");
                    }}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-colors ${
                      worldFilter === "all"
                        ? "bg-white text-slate-950"
                        : "bg-slate-950 text-slate-300 border border-slate-800 hover:text-white"
                    }`}
                  >
                    All 100 Worlds
                  </button>
                  {ALL_PRIMARY_WORLD_IDS.map((wId) => {
                    const meta = PRIMARY_WORLD_META[wId];
                    const active = worldFilter === wId;
                    return (
                      <button
                        key={wId}
                        type="button"
                        onClick={() => {
                          setWorldFilter(wId);
                          setLeafFilter("all");
                        }}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold border transition-colors ${
                          active
                            ? "text-slate-950"
                            : "bg-slate-950 text-slate-300 border-slate-800 hover:text-white"
                        }`}
                        style={
                          active
                            ? {
                                backgroundColor: meta.colorHex,
                                borderColor: meta.colorHex,
                              }
                            : undefined
                        }
                      >
                        <span>{meta.name}</span>
                        <span className="font-mono opacity-80">
                          ({meta.baselineCount})
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {/* Search Input */}
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search titles, mechanisms, space, biotech…"
                      className="w-full rounded-xl border border-slate-800 bg-slate-950 pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                    />
                  </div>

                  {/* Sub-Branch Filter */}
                  <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950 px-3 py-1.5">
                    <Filter className="h-3.5 w-3.5 text-sky-400 shrink-0" />
                    <select
                      aria-label="Filter by deep sub-branch"
                      value={leafFilter}
                      onChange={(e) => setLeafFilter(e.target.value)}
                      className="w-full bg-transparent text-xs text-slate-200 focus:outline-none"
                    >
                      <option value="all" className="bg-slate-900">
                        All 21 Deep Sub-Branches
                      </option>
                      {leafOptionsForFilter.map((leaf) => (
                        <option
                          key={leaf.id}
                          value={leaf.id}
                          className="bg-slate-900"
                        >
                          {leaf.shortName} ({leaf.futureCount}/100)
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Sort Order */}
                  <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950 px-3 py-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                    <select
                      aria-label="Sort 100 futures"
                      value={sortBy}
                      onChange={(e) =>
                        setSortBy(e.target.value as typeof sortBy)
                      }
                      className="w-full bg-transparent text-xs text-slate-200 focus:outline-none"
                    >
                      <option value="index" className="bg-slate-900">
                        Sort: World #01 → #100 (By Category)
                      </option>
                      <option value="happiness_desc" className="bg-slate-900">
                        Sort: Highest Net Happiness
                      </option>
                      <option value="happiness_asc" className="bg-slate-900">
                        Sort: Bleakest Outcomes First
                      </option>
                      <option value="humans_desc" className="bg-slate-900">
                        Sort: Most Humans Alive (2050)
                      </option>
                      <option value="gdp_desc" className="bg-slate-900">
                        Sort: Highest 2050 GDP
                      </option>
                      <option value="space_desc" className="bg-slate-900">
                        Sort: Furthest Space Exploration
                      </option>
                      <option value="agency_desc" className="bg-slate-900">
                        Sort: Highest Human Agency
                      </option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Count Banner */}
              <div className="flex items-center justify-between text-xs font-mono text-slate-400 px-1">
                <span>
                  Showing <strong className="text-white">{filteredArchiveFutures.length}</strong> of 100 distinct ~1% 2050 futures
                </span>
                <span>Click any world card to inspect its full timeline trace</span>
              </div>

              {/* Responsive 100-Futures Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredArchiveFutures.map((fut) => {
                  const meta = PRIMARY_WORLD_META[fut.primaryWorldId];
                  const leaf = SUB_SPEC_MAP.get(fut.leafBranchId);
                  const spaceTier = SPACE_EXPLORATION_TIERS[fut.metrics.spaceTier];
                  return (
                    <button
                      key={fut.id}
                      type="button"
                      onClick={() => {
                        setCurrentFuture(fut);
                        setCurrentEffectiveProb(0.01);
                        setRevealedStepCount(99);
                        setActiveTab("puller");
                      }}
                      className="text-left rounded-2xl border bg-slate-950/85 p-3.5 hover:bg-slate-900/95 transition-all flex flex-col justify-between gap-2.5 group"
                      style={{ borderColor: `${meta.colorHex}45` }}
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <div className="flex items-center gap-1.5">
                            <span
                              className="rounded px-1.5 py-0.5 text-[10px] font-mono font-extrabold text-slate-950"
                              style={{ backgroundColor: meta.colorHex }}
                            >
                              #{String(fut.index).padStart(2, "0")}
                            </span>
                            <span
                              className="text-[11px] font-bold"
                              style={{ color: meta.colorHex }}
                            >
                              {meta.name}
                            </span>
                            {leaf && (
                              <span className="text-[10px] font-mono text-slate-500 truncate max-w-[175px]">
                                · {leaf.shortName}
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] font-mono text-amber-300/90">
                            ~1% · {fut.inflectionYear}
                          </span>
                        </div>

                        <h3 className="text-sm font-extrabold text-white group-hover:text-amber-300 transition-colors">
                          {fut.title}
                        </h3>

                        <p className="text-xs text-slate-300 leading-relaxed line-clamp-2">
                          {fut.snapshot2050}
                        </p>
                      </div>

                      {/* Compact 6-Metric Visual Strip on Every Archive Card */}
                      <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 pt-2 border-t border-slate-800/80 text-[10px] font-mono">
                        <div className="rounded bg-slate-900/90 px-1.5 py-1">
                          <div className="text-slate-500">Humans</div>
                          <div className="font-bold text-white tabular-nums">
                            {fut.metrics.humansAliveBillions === 0
                              ? "0"
                              : fut.metrics.humansAliveBillions < 1
                              ? `${Math.round(fut.metrics.humansAliveBillions * 1000)}M`
                              : `${fut.metrics.humansAliveBillions.toFixed(1)}B`}
                          </div>
                        </div>
                        <div className="rounded bg-slate-900/90 px-1.5 py-1">
                          <div className="text-slate-500">Happy</div>
                          <div
                            className="font-bold tabular-nums"
                            style={{
                              color: getHappinessColor(fut.metrics.netHappiness),
                            }}
                          >
                            {fut.metrics.netHappiness.toFixed(1)}/10
                          </div>
                        </div>
                        <div className="rounded bg-slate-900/90 px-1.5 py-1">
                          <div className="text-slate-500">GDP</div>
                          <div className="font-bold text-amber-300 tabular-nums truncate">
                            {fut.metrics.globalGdpTrillions === 0
                              ? "$0"
                              : fut.metrics.globalGdpTrillions >= 1000
                              ? `$${(fut.metrics.globalGdpTrillions / 1000).toFixed(1)}Q`
                              : `$${fut.metrics.globalGdpTrillions}T`}
                          </div>
                        </div>
                        <div className="rounded bg-slate-900/90 px-1.5 py-1">
                          <div className="text-slate-500">Space</div>
                          <div
                            className="font-bold truncate"
                            style={{ color: spaceTier.color }}
                          >
                            T{fut.metrics.spaceTier}·{spaceTier.shortLabel}
                          </div>
                        </div>
                        <div className="rounded bg-slate-900/90 px-1.5 py-1">
                          <div className="text-slate-500">Agency</div>
                          <div
                            className="font-bold tabular-nums"
                            style={{
                              color: getAgencyColor(fut.metrics.humanAgencyPct),
                            }}
                          >
                            {fut.metrics.humanAgencyPct}%
                          </div>
                        </div>
                        <div className="rounded bg-slate-900/90 px-1.5 py-1">
                          <div className="text-slate-500">Life</div>
                          <div className="font-bold text-fuchsia-300 truncate">
                            {fut.metrics.medianLifespanYears >= 200
                              ? "LEV ∞"
                              : fut.metrics.medianLifespanYears === 0
                              ? "0"
                              : `${fut.metrics.medianLifespanYears}y`}
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}
