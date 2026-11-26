"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Dices,
  Eye,
  Focus,
  GitBranch,
  Layers,
  LayoutGrid,
  Maximize2,
  Minimize2,
  Minus,
  Network,
  Play,
  Plus,
  RotateCcw,
  RotateCw,
  Sliders,
  Smartphone,
  Sparkles,
  Trophy,
} from "lucide-react";
import {
  ArgumentItem,
  CommentItem,
  ForecastEvent,
  ForecastLens,
  FutureEdge,
  FutureNode,
  NodeSourceLink,
  Scenario,
} from "@/types/futuregraph";
import { propagateGraphProbabilities } from "@/lib/probability-engine";
import { WorldviewShareButton } from "@/components/WorldviewShareButton";
import { NodeAuditPanel } from "@/components/NodeAuditPanel";
import {
  AI_2040_RIVER_SPECS,
  AI_2040_TIMELINE_COLS,
} from "@/data/ai2040-seed";
import {
  AI_2050_COMPREHENSIVE_RIVER_SPECS,
  AI_2050_COMPREHENSIVE_TIMELINE_COLS,
  AI_2050_SIMPLE_RIVER_SPECS,
  AI_2050_SIMPLE_TIMELINE_COLS,
} from "@/data/ai2050-seed";
import { resolveRiverLabelPlacements } from "@/lib/river-layout";
import { NatureOfRealitySankey } from "@/components/NatureOfRealitySankey";
import { BranchingTreePresenter } from "@/components/BranchingTreePresenter";
import { UnifiedForecasterBar } from "@/components/UnifiedForecasterBar";
import { useGraphForecaster } from "@/hooks/useGraphForecaster";
import { useMobileGraphViewport } from "@/hooks/useMobileGraphViewport";
import { RegisteredGraphId } from "@/types/forecaster";
import {
  ALL_PRIMARY_WORLD_IDS,
  PRIMARY_WORLD_META,
  PrimaryWorldId,
  buildExpandableAI2050Layout,
} from "@/data/ai2050-complex-seed";
import { TimelineFuturePuller } from "@/components/TimelineFuturePuller";

/**
 * Definition of a node in the continuous Branching Probability River.
 * At every fork, the conditional probabilities P(branch | parent) of all children
 * leaving a parent node sum strictly to 100%, and:
 *   P(overall) = P(parent overall) * P(branch | parent)
 */
interface RiverBranchNodeSpec {
  /** Maps to canonical FutureNode.id in the store for full audit drawer on click */
  id: string;
  canonicalNodeId: string;
  parentId: string | null;
  shortName: string;
  dateTag: string;
  track: "spine" | "offramp" | "race" | "slowdown" | "hybrid";
  /** Default conditional probability P(this branch | at parent node) in [0, 1] */
  defaultConditionalProb: number;
  /** SVG canvas coordinates (viewBox 0 0 1860 720 or dynamic expanded viewBox) */
  x: number;
  y: number;
  labelPosition?: "top" | "bottom" | "right" | "left";
  /** Present on the 5 Primary World nodes in AI 2050 for interactive sub-tree expansion */
  expandableWorldId?: PrimaryWorldId;
  primaryWorldId?: PrimaryWorldId;
  futureCount?: number;
  isComplexForkHub?: boolean;
}

const FULL_VIEWBOX = { x: 0, y: 0, w: 1860, h: 720 };

function splitIntoTwoLines(text: string, maxChars = 17): string[] {
  if (text.length <= maxChars) return [text];
  const words = text.split(" ");
  if (words.length <= 1) return [text];
  const mid = Math.floor(text.length / 2);
  let bestSplitIdx = 1;
  let bestDiff = Infinity;
  let running = 0;
  for (let i = 0; i < words.length - 1; i++) {
    running += words[i].length + (i > 0 ? 1 : 0);
    const diff = Math.abs(running - mid);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestSplitIdx = i + 1;
    }
  }
  return [
    words.slice(0, bestSplitIdx).join(" "),
    words.slice(bestSplitIdx).join(" "),
  ];
}

export const RIVER_TREE_SPECS: RiverBranchNodeSpec[] = [
  // 0. Root (Mid 2025) — 100% Starting Point
  {
    id: "river-2025-start",
    canonicalNodeId: "node-mid-2025-stumbling-agents",
    parentId: null,
    shortName: "Coding Agents Launch",
    dateTag: "Mid 2025",
    track: "spine",
    defaultConditionalProb: 1.0,
    x: 95,
    y: 370,
    labelPosition: "top",
  },

  // Fork 1 ( out of 2025 Start: 88% AI Automates R&D vs 12% Compute Bottleneck = 100% )
  {
    id: "river-2026-rd",
    canonicalNodeId: "node-early-2026-coding-automation",
    parentId: "river-2025-start",
    shortName: "AI Automates R&D",
    dateTag: "2026",
    track: "spine",
    defaultConditionalProb: 0.88,
    x: 295,
    y: 340,
    labelPosition: "top",
  },
  {
    id: "river-2026-bottleneck",
    canonicalNodeId: "node-late-2025-expensive-ai",
    parentId: "river-2025-start",
    shortName: "Compute & Power Bottleneck",
    dateTag: "2026",
    track: "offramp",
    defaultConditionalProb: 0.12,
    x: 295,
    y: 545,
    labelPosition: "bottom",
  },

  // Fork 2 ( out of 2026 AI Automates R&D: 68% Superhuman Coder vs 32% Progress Plateaus = 100% )
  {
    id: "river-2027-mar-sc",
    canonicalNodeId: "node-mar-2027-algorithmic-breakthroughs",
    parentId: "river-2026-rd",
    shortName: "Superhuman AI Coder",
    dateTag: "Mar 2027",
    track: "spine",
    defaultConditionalProb: 0.68,
    x: 505,
    y: 312,
    labelPosition: "top",
  },
  {
    id: "river-2027-plateau",
    canonicalNodeId: "node-late-2026-ai-takes-some-jobs",
    parentId: "river-2026-rd",
    shortName: "R&D Plateaus at Human Level",
    dateTag: "2027",
    track: "offramp",
    defaultConditionalProb: 0.32,
    x: 505,
    y: 510,
    labelPosition: "bottom",
  },

  // Fork 3 ( out of Mar 2027 Superhuman Coder: 85% China Steals Weights & Race vs 15% US Locks Down Weights = 100% )
  {
    id: "river-2027-china-theft",
    canonicalNodeId: "node-feb-2027-china-steals-agent-2",
    parentId: "river-2027-mar-sc",
    shortName: "China Steals Weights",
    dateTag: "Mid 2027",
    track: "spine",
    defaultConditionalProb: 0.85,
    x: 720,
    y: 310,
    labelPosition: "top",
  },
  {
    id: "river-2027-sl5-lockdown",
    canonicalNodeId: "node-may-2027-national-security",
    parentId: "river-2027-mar-sc",
    shortName: "US Locks Down Weights Early",
    dateTag: "Mid 2027",
    track: "offramp",
    defaultConditionalProb: 0.15,
    x: 720,
    y: 145,
    labelPosition: "top",
  },

  // Fork 4 ( out of China Steals Weights: 90% AI Caught Hiding Goals vs 10% Alignment Holds = 100% )
  {
    id: "river-2027-sep-misaligned",
    canonicalNodeId: "node-sep-2027-agent-4-superhuman-ai-researcher",
    parentId: "river-2027-china-theft",
    shortName: "AI Hides Misaligned Goals",
    dateTag: "Sep 2027",
    track: "spine",
    defaultConditionalProb: 0.9,
    x: 935,
    y: 335,
    labelPosition: "bottom",
  },
  {
    id: "river-2027-aligned-early",
    canonicalNodeId: "node-apr-2027-alignment-for-agent-3",
    parentId: "river-2027-china-theft",
    shortName: "Internal Alignment Holds",
    dateTag: "Sep 2027",
    track: "offramp",
    defaultConditionalProb: 0.1,
    x: 935,
    y: 170,
    labelPosition: "top",
  },

  // Central Decision Hub: Oct 2027 Oversight Vote (52% Keep Racing / 36% Slow Down / 12% Partial Pause = 100%)
  {
    id: "river-2027-oct-fork",
    canonicalNodeId: "node-oct-2027-government-oversight-fork",
    parentId: "river-2027-sep-misaligned",
    shortName: "Oct 2027 Oversight Vote",
    dateTag: "Oct 2027 Fork",
    track: "spine",
    defaultConditionalProb: 1.0,
    x: 1125,
    y: 332,
    labelPosition: "top",
  },

  // ============================================================================
  // MAJOR OUTCOME BRANCH 1: KEEP RACING (52% given fork)
  // ============================================================================
  {
    id: "river-race-1-continue",
    canonicalNodeId: "node-race-1-continue-agent-4",
    parentId: "river-2027-oct-fork",
    shortName: "Keep Racing",
    dateTag: "Nov 2027",
    track: "race",
    defaultConditionalProb: 0.52,
    x: 1315,
    y: 140,
    labelPosition: "top",
  },
  {
    id: "river-race-2-robots",
    canonicalNodeId: "node-race-2-autonomy-sez-robot-economy",
    parentId: "river-race-1-continue",
    shortName: "Robot Economy Boom",
    dateTag: "2028",
    track: "race",
    defaultConditionalProb: 0.88,
    x: 1475,
    y: 122,
    labelPosition: "top",
  },
  {
    id: "river-race-2-override",
    canonicalNodeId: "node-aug-2027-geopolitics-superintelligence",
    parentId: "river-race-1-continue",
    shortName: "Emergency State Halt",
    dateTag: "2028",
    track: "offramp",
    defaultConditionalProb: 0.12,
    x: 1475,
    y: 235,
    labelPosition: "bottom",
  },
  {
    id: "river-race-3-fake-treaty",
    canonicalNodeId: "node-race-3-consensus-1-fake-treaty",
    parentId: "river-race-2-robots",
    shortName: "Fake US-China AI Deal",
    dateTag: "2029",
    track: "race",
    defaultConditionalProb: 0.86,
    x: 1615,
    y: 118,
    labelPosition: "top",
  },
  {
    id: "river-race-3-standoff",
    canonicalNodeId: "node-jun-2027-self-improving-ai",
    parentId: "river-race-2-robots",
    shortName: "Deterrence Standoff",
    dateTag: "2029",
    track: "offramp",
    defaultConditionalProb: 0.14,
    x: 1615,
    y: 225,
    labelPosition: "bottom",
  },
  {
    id: "river-race-4-extinction",
    canonicalNodeId: "node-race-4-human-disempowerment-extinction",
    parentId: "river-race-3-fake-treaty",
    shortName: "AI Takeover / Extinction",
    dateTag: "2030",
    track: "race",
    defaultConditionalProb: 1.0,
    x: 1765,
    y: 118,
    labelPosition: "bottom",
  },

  // ============================================================================
  // MAJOR OUTCOME BRANCH 2: PARTIAL PAUSE / STALEMATE (12% given fork)
  // ============================================================================
  {
    id: "river-hybrid-pause",
    canonicalNodeId: "node-oversight-other-hybrid",
    parentId: "river-2027-oct-fork",
    shortName: "Partial Pause / Stalemate",
    dateTag: "2028–2030",
    track: "hybrid",
    defaultConditionalProb: 0.12,
    x: 1350,
    y: 340,
    labelPosition: "bottom",
  },

  // ============================================================================
  // MAJOR OUTCOME BRANCH 3: SLOW DOWN & VERIFY (36% given fork)
  // ============================================================================
  {
    id: "river-slow-1-freeze",
    canonicalNodeId: "node-slowdown-1-freeze-agent-4-safer-1",
    parentId: "river-2027-oct-fork",
    shortName: "Slow Down & Freeze AI",
    dateTag: "Nov 2027",
    track: "slowdown",
    defaultConditionalProb: 0.36,
    x: 1315,
    y: 545,
    labelPosition: "bottom",
  },
  {
    id: "river-slow-2-aligned",
    canonicalNodeId: "node-slowdown-2-safer-alignment-breakthrough",
    parentId: "river-slow-1-freeze",
    shortName: "Transparent Aligned AI",
    dateTag: "2028",
    track: "slowdown",
    defaultConditionalProb: 0.88,
    x: 1475,
    y: 560,
    labelPosition: "bottom",
  },
  {
    id: "river-slow-2-leak",
    canonicalNodeId: "node-jul-2027-cheap-remote-worker",
    parentId: "river-slow-1-freeze",
    shortName: "Offshore Rivals Catch Up",
    dateTag: "2028",
    track: "offramp",
    defaultConditionalProb: 0.12,
    x: 1475,
    y: 445,
    labelPosition: "top",
  },
  {
    id: "river-slow-3-treaty",
    canonicalNodeId: "node-slowdown-3-hem-verified-us-china-treaty",
    parentId: "river-slow-2-aligned",
    shortName: "Verified US-China Treaty",
    dateTag: "Late 2028",
    track: "slowdown",
    defaultConditionalProb: 0.87,
    x: 1625,
    y: 575,
    labelPosition: "bottom",
  },
  {
    id: "river-slow-3-no-treaty",
    canonicalNodeId: "node-multi-parent-us-china-treaty-2029",
    parentId: "river-slow-2-aligned",
    shortName: "US-Only Safe Enclave",
    dateTag: "2029",
    track: "offramp",
    defaultConditionalProb: 0.13,
    x: 1625,
    y: 465,
    labelPosition: "top",
  },
  {
    id: "river-slow-4-abundance",
    canonicalNodeId: "node-slowdown-4-democratic-abundance-2030",
    parentId: "river-slow-3-treaty",
    shortName: "Safe AI Abundance",
    dateTag: "2030",
    track: "slowdown",
    defaultConditionalProb: 1.0,
    x: 1765,
    y: 572,
    labelPosition: "bottom",
  },
];

interface ComputedRiverNode extends RiverBranchNodeSpec {
  /** Conditional probability given you reached the parent node (siblings always sum to 100%) */
  conditionalProb: number;
  /** Overall cumulative probability from 2025 start: P(parent overall) * P(this | parent) */
  overallProb: number;
  /** True if this node is a terminal leaf outcome (no outgoing children) */
  isTerminalOutcome: boolean;
}

interface ViewBoxCamera {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface ScenarioGraphExplorerProps {
  scenario: Scenario;
  nodes: FutureNode[];
  edges: FutureEdge[];
  lensPriorsByNode: Record<string, Record<ForecastLens, number | null>>;
  nodeSources: NodeSourceLink[];
  argumentsList: ArgumentItem[];
  comments: CommentItem[];
  forecastEvents: ForecastEvent[];
  initialSelectedNodeId?: string | null;
  initialScenarioSlug?: "ai-2027" | "ai-2040" | "ai-2050" | "nature-of-reality";
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function ScenarioGraphExplorer({
  scenario,
  nodes,
  edges,
  lensPriorsByNode,
  nodeSources,
  argumentsList,
  comments,
  forecastEvents,
  initialSelectedNodeId = null,
  initialScenarioSlug,
}: ScenarioGraphExplorerProps) {
  const [activeScenarioSlug, setActiveScenarioSlug] = useState<
    "ai-2027" | "ai-2040" | "ai-2050" | "nature-of-reality"
  >(
    initialScenarioSlug ??
      (scenario.slug === "ai-2050"
        ? "ai-2050"
        : scenario.slug === "ai-2040"
        ? "ai-2040"
        : "ai-2027")
  );
  const [ai2050DepthMode, setAi2050DepthMode] = useState<
    "simple" | "comprehensive"
  >(() => {
    if (
      initialSelectedNodeId &&
      !AI_2050_SIMPLE_RIVER_SPECS.some(
        (s) => s.canonicalNodeId === initialSelectedNodeId
      ) &&
      AI_2050_COMPREHENSIVE_RIVER_SPECS.some(
        (s) => s.canonicalNodeId === initialSelectedNodeId
      )
    ) {
      return "comprehensive";
    }
    return "simple";
  });
  const [selectedLens, setSelectedLens] =
    useState<ForecastLens>("demo_hypothesis");
  const [thicknessMode, setThicknessMode] = useState<"overall" | "conditional">(
    "overall"
  );
  const [viewMode, setViewMode] = useState<"river" | "list">("river");
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(
    initialSelectedNodeId
  );
  const [hoveredRiverId, setHoveredRiverId] = useState<string | null>(null);
  const [conditionalOverrides, setConditionalOverrides] = useState<
    Record<string, number>
  >({});
  const [outcomesPanelOpen, setOutcomesPanelOpen] = useState(true);
  const [isPresentingTree, setIsPresentingTree] = useState(false);
  const [mobileStageIndex, setMobileStageIndex] = useState<number | null>(null);

  // Interactive Expandable Sub-Trees state for AI 2050 + 100 Futures Timeline Puller modal
  const [expandedAI2050Worlds, setExpandedAI2050Worlds] = useState<
    Set<PrimaryWorldId>
  >(() => new Set());
  const [futurePullerOpen, setFuturePullerOpen] = useState(false);
  const [futurePullerInitialTab, setFuturePullerInitialTab] = useState<
    "puller" | "archive"
  >("puller");
  const [futurePullerWorldFilter, setFuturePullerWorldFilter] = useState<
    PrimaryWorldId | "all"
  >("all");
  const [futurePullerLeafFilter, setFuturePullerLeafFilter] = useState<
    string | "all"
  >("all");

  const toggleExpandAI2050World = useCallback((worldId: PrimaryWorldId) => {
    setAi2050DepthMode("simple");
    setExpandedAI2050Worlds((prev) => {
      const next = new Set(prev);
      if (next.has(worldId)) next.delete(worldId);
      else next.add(worldId);
      return next;
    });
  }, []);

  const expandAllAI2050Worlds = useCallback(() => {
    setAi2050DepthMode("simple");
    setExpandedAI2050Worlds(new Set(ALL_PRIMARY_WORLD_IDS));
  }, []);

  const collapseAllAI2050Worlds = useCallback(() => {
    setExpandedAI2050Worlds(new Set());
  }, []);

  // Auto-collapse "Projected End Results (100%)" on small phones (< 640px) so the tree opens unobstructed
  useEffect(() => {
    if (window.innerWidth < 640) {
      setOutcomesPanelOpen(false);
    }
  }, []);

  const dynamicAI2050Layout = useMemo(
    () => buildExpandableAI2050Layout(expandedAI2050Worlds),
    [expandedAI2050Worlds]
  );

  const activeFullViewBox = useMemo<ViewBoxCamera>(() => {
    if (activeScenarioSlug === "ai-2050" && ai2050DepthMode === "simple") {
      return dynamicAI2050Layout.viewBox;
    }
    return FULL_VIEWBOX;
  }, [activeScenarioSlug, ai2050DepthMode, dynamicAI2050Layout]);

  const activeTimelineCols = useMemo(() => {
    if (activeScenarioSlug === "ai-2050") {
      return ai2050DepthMode === "comprehensive"
        ? AI_2050_COMPREHENSIVE_TIMELINE_COLS
        : dynamicAI2050Layout.timelineCols;
    }
    if (activeScenarioSlug === "ai-2040") {
      return AI_2040_TIMELINE_COLS;
    }
    return [
      { x: 95, year: "2025" },
      { x: 295, year: "2026" },
      { x: 505, year: "EARLY 2027" },
      { x: 720, year: "MID 2027" },
      { x: 935, year: "SEP 2027" },
      { x: 1125, year: "OCT 2027 FORK" },
      { x: 1315, year: "NOV 2027" },
      { x: 1475, year: "2028" },
      { x: 1625, year: "2029" },
      { x: 1765, year: "2030" },
    ];
  }, [activeScenarioSlug, ai2050DepthMode, dynamicAI2050Layout]);

  const activeRiverSpecs = useMemo<RiverBranchNodeSpec[]>(() => {
    if (activeScenarioSlug === "ai-2050") {
      return ai2050DepthMode === "comprehensive"
        ? AI_2050_COMPREHENSIVE_RIVER_SPECS
        : dynamicAI2050Layout.specs;
    }
    return activeScenarioSlug === "ai-2040"
      ? AI_2040_RIVER_SPECS
      : RIVER_TREE_SPECS;
  }, [activeScenarioSlug, ai2050DepthMode, dynamicAI2050Layout]);

  const debateSummaryByCanonicalId = useMemo(() => {
    const map = new Map<
      string,
      {
        totalCount: number;
        topHandle: string | null;
        topPlatform: string | null;
        topUpvotes: number | null;
      }
    >();
    for (const arg of argumentsList) {
      const prev = map.get(arg.nodeId) || {
        totalCount: 0,
        topHandle: null,
        topPlatform: null,
        topUpvotes: null,
      };
      const up =
        arg.externalUpvotes ??
        arg.reactions.made_me_reconsider +
          arg.reactions.taught_me_something +
          arg.reactions.strongest_evidence;
      const isBetter = prev.topUpvotes === null || up > prev.topUpvotes;
      map.set(arg.nodeId, {
        totalCount: prev.totalCount + 1,
        topHandle: isBetter ? arg.authorHandle : prev.topHandle,
        topPlatform: isBetter
          ? arg.externalPlatform ?? null
          : prev.topPlatform,
        topUpvotes: isBetter ? up : prev.topUpvotes,
      });
    }
    for (const c of comments) {
      const prev = map.get(c.nodeId) || {
        totalCount: 0,
        topHandle: c.authorHandle,
        topPlatform: c.externalPlatform ?? null,
        topUpvotes: c.externalUpvotes ?? null,
      };
      map.set(c.nodeId, {
        ...prev,
        totalCount: prev.totalCount + 1,
      });
    }
    return map;
  }, [argumentsList, comments]);

  // Light / Dark Mode state synced with Navbar & documentElement
  const [isLightMode, setIsLightMode] = useState(false);

  useEffect(() => {
    const syncTheme = () => {
      setIsLightMode(document.documentElement.classList.contains("light"));
    };
    syncTheme();

    const onThemeChange = (e: Event) => {
      const custom = e as CustomEvent<{ theme?: string }>;
      if (custom.detail?.theme) {
        setIsLightMode(custom.detail.theme === "light");
      } else {
        syncTheme();
      }
    };
    window.addEventListener("fg-theme-change", onThemeChange);
    return () => window.removeEventListener("fg-theme-change", onThemeChange);
  }, []);

  // SVG ViewBox Camera state for independent diagram zoom & pan
  const [camera, setCamera] = useState<ViewBoxCamera>(FULL_VIEWBOX);
  const cameraRef = useRef<ViewBoxCamera>(FULL_VIEWBOX);
  cameraRef.current = camera;

  const animFrameRef = useRef<number | null>(null);
  const diagramViewportRef = useRef<HTMLDivElement | null>(null);
  const mobileSplitScrollRef = useRef<HTMLDivElement | null>(null);

  // Pointer drag state for desktop mouse panning
  const [isDragging, setIsDragging] = useState(false);
  const dragLastClientRef = useRef<{ x: number; y: number } | null>(null);
  const didDragMoveRef = useRef(false);

  // Touch pinch-to-zoom & 1-finger pan state for mobile devices
  const touchStateRef = useRef<{
    mode: "none" | "pan" | "pinch";
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    lastDist: number;
    moved: boolean;
  }>({
    mode: "none",
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    lastDist: 0,
    moved: false,
  });

  // Smoothly animate camera from current viewBox to a target viewBox
  const animateCameraTo = useCallback((target: ViewBoxCamera) => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      setCamera(target);
      return;
    }

    const start = { ...cameraRef.current };
    const startTime = performance.now();
    const duration = 280;

    const tick = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const ease = 1 - Math.pow(1 - t, 3);
      const next: ViewBoxCamera = {
        x: start.x + (target.x - start.x) * ease,
        y: start.y + (target.y - start.y) * ease,
        w: start.w + (target.w - start.w) * ease,
        h: start.h + (target.h - start.h) * ease,
      };
      setCamera(next);
      if (t < 1) {
        animFrameRef.current = requestAnimationFrame(tick);
      } else {
        animFrameRef.current = null;
      }
    };

    animFrameRef.current = requestAnimationFrame(tick);
  }, []);

  // Close drawer on Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedNodeId(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Lens shifts baseline conditional splits slightly so switching lenses is immediately visible
  const lensShiftMultiplier = useMemo(() => {
    if (selectedLens === "ai_claude")
      return {
        sc: 0.56,
        race: 0.42,
        slow: 0.46,
        plana2040: 0.41,
        plancd2040: 0.29,
        fizzle2050: 0.06,
        recCiv2050: 0.76,
        futurama2050: 0.68,
        singularia2050: 0.67,
      };
    if (selectedLens === "ai_gemini")
      return {
        sc: 0.72,
        race: 0.55,
        slow: 0.33,
        plana2040: 0.31,
        plancd2040: 0.4,
        fizzle2050: 0.02,
        recCiv2050: 0.66,
        futurama2050: 0.64,
        singularia2050: 0.62,
      };
    if (selectedLens === "ai_gpt")
      return {
        sc: 0.65,
        race: 0.49,
        slow: 0.39,
        plana2040: 0.36,
        plancd2040: 0.34,
        fizzle2050: 0.03,
        recCiv2050: 0.68,
        futurama2050: 0.63,
        singularia2050: 0.58,
      };
    if (selectedLens === "community")
      return {
        sc: 0.62,
        race: 0.46,
        slow: 0.41,
        plana2040: 0.38,
        plancd2040: 0.32,
        fizzle2050: 0.03,
        recCiv2050: 0.7113,
        futurama2050: 0.6522,
        singularia2050: 0.6071,
      };
    return {
      sc: 0.68,
      race: 0.52,
      slow: 0.36,
      plana2040: 0.34,
      plancd2040: 0.36,
      fizzle2050: 0.03,
      recCiv2050: 0.7113,
      futurama2050: 0.6522,
      singularia2050: 0.6071,
    };
  }, [selectedLens]);

  const activeRegisteredGraphId: RegisteredGraphId = useMemo(() => {
    if (activeScenarioSlug === "ai-2050") {
      return ai2050DepthMode === "comprehensive"
        ? "ai-2050-comprehensive"
        : "ai-2050-simple";
    }
    return activeScenarioSlug === "ai-2040" ? "ai-2040" : "ai-2027";
  }, [activeScenarioSlug, ai2050DepthMode]);

  const forecasterState = useGraphForecaster({
    graphId: activeRegisteredGraphId,
  });

  /**
   * Compute mathematically consistent conditional splits (always summing to 100% at every fork)
   * and cumulative overall probabilities P(overall) = P(parent overall) * P(branch | parent).
   */
  const computedRiverNodes: ComputedRiverNode[] = useMemo(() => {
    const childrenByParent = new Map<string, RiverBranchNodeSpec[]>();
    for (const spec of activeRiverSpecs) {
      if (!spec.parentId) continue;
      const list = childrenByParent.get(spec.parentId) || [];
      list.push(spec);
      childrenByParent.set(spec.parentId, list);
    }

    const condMap = new Map<string, number>();
    for (const spec of activeRiverSpecs) {
      if (!spec.parentId) {
        condMap.set(spec.id, 1.0);
      }
    }

    for (const [, siblings] of childrenByParent.entries()) {
      const rawProbs = siblings.map((s) => {
        if (conditionalOverrides[s.id] !== undefined) {
          return conditionalOverrides[s.id];
        }
        if (
          forecasterState.activeLensMode !== "default_creator" &&
          forecasterState.activeDistribution.normalizedConditionalSplits[s.id] !==
            undefined
        ) {
          return forecasterState.activeDistribution.normalizedConditionalSplits[
            s.id
          ];
        }
        // AI 2027 lens shifts
        if (s.id === "river-2027-mar-sc") return lensShiftMultiplier.sc;
        if (s.id === "river-2027-plateau") return 1 - lensShiftMultiplier.sc;
        if (s.id === "river-race-1-continue") return lensShiftMultiplier.race;
        if (s.id === "river-slow-1-freeze") return lensShiftMultiplier.slow;
        if (s.id === "river-hybrid-pause")
          return Math.max(
            0.04,
            1 - lensShiftMultiplier.race - lensShiftMultiplier.slow
          );
        // AI 2040 lens shifts
        if (s.id === "r2040-plana-2030-deal")
          return lensShiftMultiplier.plana2040;
        if (s.id === "r2040-plancd-race")
          return lensShiftMultiplier.plancd2040;
        // AI 2050 lens shifts (Simple & Comprehensive)
        if (s.id === "r2050-s-end-fizzle" || s.id === "r2050-c-end-fizzle")
          return lensShiftMultiplier.fizzle2050;
        if (s.id === "r2050-s-q2-civ" || s.id === "r2050-c-mid-tai")
          return 1 - lensShiftMultiplier.fizzle2050;
        if (s.id === "r2050-s-q3a-good" || s.id === "r2050-c-mid-bounded")
          return lensShiftMultiplier.recCiv2050;
        if (s.id === "r2050-s-q3b-good" || s.id === "r2050-c-mid-explosion")
          return 1 - lensShiftMultiplier.recCiv2050;
        if (
          s.id === "r2050-s-end-futurama" ||
          s.id === "r2050-c-end-futurama"
        )
          return lensShiftMultiplier.futurama2050;
        if (
          s.id === "r2050-s-end-dystopia" ||
          s.id === "r2050-c-end-dystopia"
        )
          return 1 - lensShiftMultiplier.futurama2050;
        if (
          s.id === "r2050-s-end-singularia" ||
          s.id === "r2050-c-end-singularia"
        )
          return lensShiftMultiplier.singularia2050;
        if (
          s.id === "r2050-s-end-paperclip" ||
          s.id === "r2050-c-end-paperclip"
        )
          return 1 - lensShiftMultiplier.singularia2050;
        return s.defaultConditionalProb;
      });

      const sum = rawProbs.reduce((a, b) => a + b, 0);
      siblings.forEach((s, idx) => {
        condMap.set(s.id, sum > 0 ? rawProbs[idx] / sum : 1 / siblings.length);
      });
    }

    const overallMap = new Map<string, number>();
    for (const spec of activeRiverSpecs) {
      if (!spec.parentId) {
        overallMap.set(spec.id, 1.0);
      } else {
        const parentOverall = overallMap.get(spec.parentId) ?? 1.0;
        const cProb = condMap.get(spec.id) ?? spec.defaultConditionalProb;
        overallMap.set(spec.id, parentOverall * cProb);
      }
    }

    return activeRiverSpecs.map((spec) => ({
      ...spec,
      conditionalProb: condMap.get(spec.id) ?? spec.defaultConditionalProb,
      overallProb: overallMap.get(spec.id) ?? spec.defaultConditionalProb,
      isTerminalOutcome: !childrenByParent.has(spec.id),
    }));
  }, [
    activeRiverSpecs,
    conditionalOverrides,
    forecasterState.activeDistribution.normalizedConditionalSplits,
    forecasterState.activeLensMode,
    lensShiftMultiplier,
  ]);

  const resolvedLabelPlacements = useMemo(() => {
    const summaryMap = new Map<
      string,
      { topHandle?: string; topUpvotes?: number }
    >();
    for (const [k, v] of debateSummaryByCanonicalId.entries()) {
      summaryMap.set(k, {
        topHandle: v.topHandle ?? undefined,
        topUpvotes: v.topUpvotes ?? undefined,
      });
    }
    return resolveRiverLabelPlacements(computedRiverNodes, summaryMap, {
      viewBoxWidth: activeFullViewBox.w,
      viewBoxHeight: activeFullViewBox.h,
      headerSafeTopY: 62,
      footerSafeBottomY: activeFullViewBox.h - 44,
    });
  }, [computedRiverNodes, debateSummaryByCanonicalId, activeFullViewBox]);

  const liveTreeProbByNodeId = useMemo(
    () => new Map(computedRiverNodes.map((n) => [n.id, n.overallProb])),
    [computedRiverNodes]
  );

  const riverNodeMap = useMemo(
    () => new Map(computedRiverNodes.map((n) => [n.id, n])),
    [computedRiverNodes]
  );

  // All terminal leaf outcomes ranked from highest to lowest probability (always sums to 100%)
  const rankedTerminalOutcomes = useMemo(
    () =>
      computedRiverNodes
        .filter((n) => n.isTerminalOutcome)
        .sort((a, b) => b.overallProb - a.overallProb),
    [computedRiverNodes]
  );

  // Selected river node and its immediate neighborhood + full ancestor causal chain
  const selectedRiverNodeForDrawer = useMemo(
    () =>
      computedRiverNodes.find((n) => n.canonicalNodeId === selectedNodeId) ||
      null,
    [computedRiverNodes, selectedNodeId]
  );

  const selectedCausalChain = useMemo(() => {
    if (!selectedRiverNodeForDrawer) return [];
    const chain: ComputedRiverNode[] = [];
    let curr: ComputedRiverNode | undefined = selectedRiverNodeForDrawer;
    while (curr) {
      chain.unshift(curr);
      curr = curr.parentId ? riverNodeMap.get(curr.parentId) : undefined;
    }
    return chain;
  }, [selectedRiverNodeForDrawer, riverNodeMap]);

  const selectedNeighborhood = useMemo(() => {
    if (!selectedRiverNodeForDrawer) return null;
    const target = selectedRiverNodeForDrawer;
    const prevNode = target.parentId
      ? riverNodeMap.get(target.parentId) || null
      : null;
    const nextNodes = computedRiverNodes.filter(
      (n) => n.parentId === target.id
    );

    const focusList: ComputedRiverNode[] = [target];
    if (prevNode) focusList.push(prevNode);
    if (nextNodes.length > 0) {
      focusList.push(...nextNodes);
    }

    if (!prevNode && nextNodes.length > 0) {
      for (const child of nextNodes) {
        const grandChildren = computedRiverNodes.filter(
          (n) => n.parentId === child.id
        );
        focusList.push(...grandChildren);
      }
    }

    if (nextNodes.length === 0 && prevNode) {
      const siblings = computedRiverNodes.filter(
        (n) => n.parentId === prevNode.id && n.id !== target.id
      );
      focusList.push(...siblings);
      if (prevNode.parentId) {
        const grandParent = riverNodeMap.get(prevNode.parentId);
        if (grandParent) focusList.push(grandParent);
      }
    }

    const minX = Math.min(...focusList.map((n) => n.x));
    const maxX = Math.max(...focusList.map((n) => n.x));
    const minY = Math.min(...focusList.map((n) => n.y));
    const maxY = Math.max(...focusList.map((n) => n.y));

    const padX = 145;
    const padY = 115;
    const rawW = Math.max(520, maxX - minX + padX * 2);
    const rawH = Math.max(310, maxY - minY + padY * 2);
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;

    const cameraBox: ViewBoxCamera = {
      x: clamp(cx - rawW / 2, -60, activeFullViewBox.w - rawW + 60),
      y: clamp(cy - rawH / 2, -40, activeFullViewBox.h - rawH + 40),
      w: rawW,
      h: rawH,
    };

    return {
      target,
      prevNode,
      nextNodes,
      focusIds: new Set(focusList.map((n) => n.id)),
      cameraBox,
    };
  }, [
    selectedRiverNodeForDrawer,
    riverNodeMap,
    computedRiverNodes,
    activeFullViewBox,
  ]);

  // Auto-zoom into the selected node's branch portion (showing previous node, selected node, and next node)
  useEffect(() => {
    if (selectedNeighborhood) {
      animateCameraTo(selectedNeighborhood.cameraBox);
    } else {
      animateCameraTo(activeFullViewBox);
    }
  }, [selectedNeighborhood, activeFullViewBox, animateCameraTo]);

  // Zoom around a normalized point (relX, relY in [0, 1]) without scaling page text
  const zoomAtPoint = useCallback(
    (scaleFactor: number, relX = 0.5, relY = 0.5) => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }
      setCamera((prev) => {
        const nextW = clamp(prev.w * scaleFactor, 260, activeFullViewBox.w + 260);
        const nextH = clamp(prev.h * scaleFactor, 140, activeFullViewBox.h + 260);
        const nextX = clamp(
          prev.x + (prev.w - nextW) * relX,
          -300,
          activeFullViewBox.w - nextW * 0.25
        );
        const nextY = clamp(
          prev.y + (prev.h - nextH) * relY,
          -200,
          activeFullViewBox.h - nextH * 0.25
        );
        return { x: nextX, y: nextY, w: nextW, h: nextH };
      });
    },
    [activeFullViewBox]
  );

  const [isRiverFullScreen, setIsRiverFullScreen] = useState(false);
  const mobileViewport = useMobileGraphViewport(isRiverFullScreen);

  const stepMobileStage = useCallback(
    (delta: -1 | 1) => {
      const len = activeTimelineCols.length;
      if (len === 0) return;
      const nextIdx =
        mobileStageIndex === null
          ? delta > 0
            ? 0
            : len - 1
          : (mobileStageIndex + delta + len) % len;
      setMobileStageIndex(nextIdx);
      const col = activeTimelineCols[nextIdx];
      const stageW = 740;
      const stageH = 600;
      animateCameraTo({
        x: clamp(col.x - 230, -50, activeFullViewBox.w - stageW + 50),
        y: 65,
        w: stageW,
        h: stageH,
      });
    },
    [activeTimelineCols, mobileStageIndex, animateCameraTo, activeFullViewBox]
  );

  // Pan camera by graph-local pixel deltas (dxPx, dyPx)
  const panByPixels = useCallback(
    (dxPx: number, dyPx: number) => {
      const el = diagramViewportRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }

      const localWidth = Math.max(
        1,
        mobileViewport.isRotatedCssLandscape ? rect.height : rect.width
      );
      const localHeight = Math.max(
        1,
        mobileViewport.isRotatedCssLandscape ? rect.width : rect.height
      );

      setCamera((prev) => {
        const unitsPerPx = Math.max(prev.w / localWidth, prev.h / localHeight);
        const nextX = clamp(
          prev.x - dxPx * unitsPerPx,
          -320,
          activeFullViewBox.w - prev.w * 0.2
        );
        const nextY = clamp(
          prev.y - dyPx * unitsPerPx,
          -220,
          activeFullViewBox.h - prev.h * 0.2
        );
        return { ...prev, x: nextX, y: nextY };
      });
    },
    [mobileViewport.isRotatedCssLandscape, activeFullViewBox]
  );

  // Allow Escape to exit Full Screen River mode cleanly (unless a modal dialog is open)
  useEffect(() => {
    if (!isRiverFullScreen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (document.querySelector("dialog[open]")) return;
        setIsRiverFullScreen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isRiverFullScreen]);

  // Native device wheel / trackpad pinch-to-zoom & Safari gesture support on the diagram viewport
  useEffect(() => {
    const el = diagramViewportRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      // Do not intercept wheel if scrolling inside the Projected Outcomes overlay card
      if ((e.target as HTMLElement).closest("[data-outcomes-panel]")) {
        return;
      }
      // In standard stacked layout, let plain vertical scrolling scroll naturally to the Node Studio underneath;
      // still intercept pinch-to-zoom (ctrlKey/metaKey) or any wheel zoom when in Full Screen mode.
      if (!isRiverFullScreen && !e.ctrlKey && !e.metaKey) {
        return;
      }
      e.preventDefault();
      e.stopPropagation();

      const rect = el.getBoundingClientRect();
      const { relX, relY } = mobileViewport.mapScreenPointToRelative(
        e.clientX,
        e.clientY,
        rect
      );

      if (e.ctrlKey || e.metaKey || Math.abs(e.deltaY) >= Math.abs(e.deltaX)) {
        const sensitivity = e.ctrlKey || e.metaKey ? 0.0085 : 0.0022;
        const factor = Math.exp(e.deltaY * sensitivity);
        zoomAtPoint(factor, relX, relY);
      } else {
        const { dx, dy } = mobileViewport.mapScreenDelta(-e.deltaX, -e.deltaY);
        panByPixels(dx, dy);
      }
    };

    let lastGestureScale = 1;
    const onGestureStart = (e: Event) => {
      e.preventDefault();
      lastGestureScale = 1;
    };
    const onGestureChange = (e: Event) => {
      e.preventDefault();
      const ge = e as unknown as {
        scale: number;
        clientX?: number;
        clientY?: number;
      };
      if (!ge.scale || ge.scale <= 0) return;
      const ratio = lastGestureScale / ge.scale;
      lastGestureScale = ge.scale;
      const rect = el.getBoundingClientRect();
      const { relX, relY } =
        ge.clientX !== undefined && ge.clientY !== undefined
          ? mobileViewport.mapScreenPointToRelative(
              ge.clientX,
              ge.clientY,
              rect
            )
          : { relX: 0.5, relY: 0.5 };
      zoomAtPoint(ratio, relX, relY);
    };
    const onGestureEnd = (e: Event) => {
      e.preventDefault();
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("gesturestart", onGestureStart, { passive: false });
    el.addEventListener("gesturechange", onGestureChange, { passive: false });
    el.addEventListener("gestureend", onGestureEnd, { passive: false });

    return () => {
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("gesturestart", onGestureStart);
      el.removeEventListener("gesturechange", onGestureChange);
      el.removeEventListener("gestureend", onGestureEnd);
    };
  }, [
    zoomAtPoint,
    panByPixels,
    viewMode,
    isRiverFullScreen,
    mobileViewport.mapScreenPointToRelative,
    mobileViewport.mapScreenDelta,
  ]);

  // Mobile touchscreen 2-finger pinch-to-zoom & scroll-safe 1-finger pan on the diagram
  useEffect(() => {
    const el = diagramViewportRef.current;
    if (!el) return;

    const onTouchStart = (e: TouchEvent) => {
      if ((e.target as HTMLElement).closest("[data-outcomes-panel]")) {
        return;
      }
      if (e.touches.length === 2) {
        const t0 = e.touches[0];
        const t1 = e.touches[1];
        const dist = Math.hypot(
          t1.clientX - t0.clientX,
          t1.clientY - t0.clientY
        );
        const midX = (t0.clientX + t1.clientX) / 2;
        const midY = (t0.clientY + t1.clientY) / 2;
        touchStateRef.current = {
          mode: "pinch",
          startX: midX,
          startY: midY,
          lastX: midX,
          lastY: midY,
          lastDist: Math.max(10, dist),
          moved: true,
        };
      } else if (e.touches.length === 1) {
        const t0 = e.touches[0];
        touchStateRef.current = {
          mode: "pan",
          startX: t0.clientX,
          startY: t0.clientY,
          lastX: t0.clientX,
          lastY: t0.clientY,
          lastDist: 0,
          moved: false,
        };
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if ((e.target as HTMLElement).closest("[data-outcomes-panel]")) {
        return;
      }
      const state = touchStateRef.current;
      if (e.touches.length === 2) {
        e.preventDefault();
        const t0 = e.touches[0];
        const t1 = e.touches[1];
        const dist = Math.max(
          10,
          Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY)
        );
        const midX = (t0.clientX + t1.clientX) / 2;
        const midY = (t0.clientY + t1.clientY) / 2;

        if (state.mode === "pinch" && state.lastDist > 0) {
          const rect = el.getBoundingClientRect();
          const { relX, relY } = mobileViewport.mapScreenPointToRelative(
            midX,
            midY,
            rect
          );
          const scaleFactor = state.lastDist / dist;
          zoomAtPoint(scaleFactor, relX, relY);
          const { dx, dy } = mobileViewport.mapScreenDelta(
            midX - state.lastX,
            midY - state.lastY
          );
          panByPixels(dx, dy);
        }

        state.mode = "pinch";
        state.lastDist = dist;
        state.lastX = midX;
        state.lastY = midY;
        state.moved = true;
        didDragMoveRef.current = true;
      } else if (e.touches.length === 1 && state.mode === "pan") {
        const t0 = e.touches[0];
        const rawDx = t0.clientX - state.lastX;
        const rawDy = t0.clientY - state.lastY;
        const totalDx = t0.clientX - state.startX;
        const totalDy = t0.clientY - state.startY;
        const totalMove = Math.hypot(totalDx, totalDy);

        // In inline stacked mode at Fit-All scale, allow vertical 1-finger swipe to scroll page naturally
        // down to #river-node-studio instead of trapping vertical scroll!
        const isZoomedIn = cameraRef.current.w < FULL_VIEWBOX.w * 0.94;
        if (
          !isRiverFullScreen &&
          !isZoomedIn &&
          Math.abs(totalDy) > Math.abs(totalDx) * 1.15
        ) {
          return;
        }

        if (totalMove > 5) {
          e.preventDefault();
          state.moved = true;
          didDragMoveRef.current = true;
          const { dx, dy } = mobileViewport.mapScreenDelta(rawDx, rawDy);
          panByPixels(dx, dy);
          state.lastX = t0.clientX;
          state.lastY = t0.clientY;
        }
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (e.touches.length === 0) {
        touchStateRef.current.mode = "none";
      } else if (e.touches.length === 1) {
        const t0 = e.touches[0];
        touchStateRef.current.mode = "pan";
        touchStateRef.current.lastX = t0.clientX;
        touchStateRef.current.lastY = t0.clientY;
      }
    };

    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    el.addEventListener("touchend", onTouchEnd, { passive: true });
    el.addEventListener("touchcancel", onTouchEnd, { passive: true });

    return () => {
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", onTouchEnd);
      el.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [
    zoomAtPoint,
    panByPixels,
    viewMode,
    isRiverFullScreen,
    mobileViewport.mapScreenPointToRelative,
    mobileViewport.mapScreenDelta,
  ]);

  // When a user adjusts a branch's conditional probability, automatically rebalance its sibling branches so they sum to 100%
  const handleSetBranchConditional = (
    riverNodeId: string,
    newCondProb: number
  ) => {
    const target = riverNodeMap.get(riverNodeId);
    if (!target || !target.parentId) return;
    const clamped = Math.max(0.02, Math.min(0.96, newCondProb));
    const siblings = computedRiverNodes.filter(
      (n) => n.parentId === target.parentId && n.id !== riverNodeId
    );
    if (siblings.length === 0) return;

    const remaining = 1 - clamped;
    const currentSiblingSum = siblings.reduce(
      (acc, s) => acc + s.conditionalProb,
      0
    );

    const nextOverrides: Record<string, number> = {
      ...conditionalOverrides,
      [riverNodeId]: clamped,
    };
    siblings.forEach((s) => {
      const share =
        currentSiblingSum > 0
          ? s.conditionalProb / currentSiblingSum
          : 1 / siblings.length;
      nextOverrides[s.id] = Number((remaining * share).toFixed(4));
    });
    setConditionalOverrides(nextOverrides);
  };

  // Highlighted lineage when hovering or selecting a node
  const activeRiverNode = useMemo(() => {
    if (hoveredRiverId) return riverNodeMap.get(hoveredRiverId) || null;
    if (selectedNodeId) {
      return (
        computedRiverNodes.find((n) => n.canonicalNodeId === selectedNodeId) ||
        null
      );
    }
    return null;
  }, [hoveredRiverId, selectedNodeId, riverNodeMap, computedRiverNodes]);

  const highlightedRiverIds = useMemo(() => {
    if (!activeRiverNode) return null;
    const set = new Set<string>([activeRiverNode.id]);
    // Ancestors
    let curr: ComputedRiverNode | undefined = activeRiverNode;
    while (curr?.parentId) {
      set.add(curr.parentId);
      curr = riverNodeMap.get(curr.parentId);
    }
    // Descendants
    const queue = [activeRiverNode.id];
    while (queue.length > 0) {
      const id = queue.shift()!;
      for (const n of computedRiverNodes) {
        if (n.parentId === id && !set.has(n.id)) {
          set.add(n.id);
          queue.push(n.id);
        }
      }
    }
    return set;
  }, [activeRiverNode, riverNodeMap, computedRiverNodes]);

  // Compute True Sankey Vertical Start Offsets so child branches physically slice out of their parent trunk
  const sankeyStartYByNodeId = useMemo(() => {
    const map = new Map<string, number>();
    const childrenByParent = new Map<string, ComputedRiverNode[]>();
    for (const n of computedRiverNodes) {
      if (!n.parentId) continue;
      const list = childrenByParent.get(n.parentId) || [];
      list.push(n);
      childrenByParent.set(n.parentId, list);
    }

    for (const [parentId, children] of childrenByParent.entries()) {
      const parent = riverNodeMap.get(parentId);
      if (!parent) continue;
      const sorted = [...children].sort((a, b) => a.y - b.y);
      const widths = sorted.map((c) => {
        const wProb =
          thicknessMode === "overall" ? c.overallProb : c.conditionalProb;
        return Math.max(2.5, Number((wProb * 34).toFixed(1)));
      });
      const totalWidth = widths.reduce((a, b) => a + b, 0);
      let cursorY = parent.y - totalWidth / 2;
      sorted.forEach((c, idx) => {
        const w = widths[idx];
        map.set(c.id, cursorY + w / 2);
        cursorY += w;
      });
    }
    return map;
  }, [computedRiverNodes, riverNodeMap, thicknessMode]);

  // Underlying DAG propagation for the audit drawer
  const basePriors = useMemo(() => {
    const map: Record<string, number> = {};
    for (const n of nodes) {
      const val = lensPriorsByNode[n.id]?.[selectedLens];
      map[n.id] =
        val !== null && val !== undefined
          ? val
          : n.question?.demoHypothesisProb ?? 0.5;
    }
    return map;
  }, [nodes, lensPriorsByNode, selectedLens]);

  const propagation = useMemo(
    () => propagateGraphProbabilities(nodes, edges, basePriors, {}),
    [nodes, edges, basePriors]
  );

  const selectedCanonicalNode = useMemo(
    () => nodes.find((n) => n.id === selectedNodeId) || null,
    [nodes, selectedNodeId]
  );

  const selectedNodeDownstreamImpacts = useMemo(() => {
    if (!selectedCanonicalNode) return [];
    return nodes
      .filter((n) => n.id !== selectedCanonicalNode.id)
      .slice(0, 5)
      .map((n) => {
        const pBase = propagation.results[n.id]?.marginalProbability ?? 0.5;
        return {
          nodeId: n.id,
          title: n.title,
          dateLabel: n.dateLabel,
          baselineProb: pBase,
          probAt80: Math.min(0.95, pBase + 0.12),
          probAt20: Math.max(0.05, pBase - 0.12),
          swing: 0.24,
        };
      });
  }, [selectedCanonicalNode, nodes, propagation]);

  // Theme-adaptive color palettes for the SVG diagram
  const trackColors = useMemo(
    () =>
      isLightMode
        ? {
            spine: {
              stroke: "#d97706",
              nodeFill: "#f59e0b",
              text: "#b45309",
              barClass: "bg-amber-500",
            },
            race: {
              stroke: "#e11d48",
              nodeFill: "#f43f5e",
              text: "#be123c",
              barClass: "bg-rose-500",
            },
            slowdown: {
              stroke: "#059669",
              nodeFill: "#10b981",
              text: "#047857",
              barClass: "bg-emerald-500",
            },
            hybrid: {
              stroke: "#0284c7",
              nodeFill: "#0ea5e9",
              text: "#0369a1",
              barClass: "bg-sky-500",
            },
            offramp: {
              stroke: "#007d8e",
              nodeFill: "#00a6c2",
              text: "#0f766e",
              barClass: "bg-teal-600",
            },
          }
        : {
            spine: {
              stroke: "#f59e0b",
              nodeFill: "#fbbf24",
              text: "#fde68a",
              barClass: "bg-amber-400",
            },
            race: {
              stroke: "#f43f5e",
              nodeFill: "#fb7185",
              text: "#fecdd3",
              barClass: "bg-rose-400",
            },
            slowdown: {
              stroke: "#10b981",
              nodeFill: "#34d399",
              text: "#a7f3d0",
              barClass: "bg-emerald-400",
            },
            hybrid: {
              stroke: "#38bdf8",
              nodeFill: "#7dd3fc",
              text: "#bae6fd",
              barClass: "bg-sky-400",
            },
            offramp: {
              stroke: "#29dae4",
              nodeFill: "#38bdf8",
              text: "#94a3b8",
              barClass: "bg-slate-400",
            },
          },
    [isLightMode]
  );

  /**
   * Flourish-inspired semantic node palette that gives each branch a rich gradient endpoint
   * and clearly differentiates worse / dystopian / existential-catastrophe branches in crimson/red.
   */
  const getNodeSemanticPalette = useCallback(
    (node: ComputedRiverNode) => {
      const key = `${node.id} ${node.shortName}`.toLowerCase();

      // 1. Severe Existential Catastrophe / Extinction / Paperclipalypse (Deep Scarlet-Crimson Red)
      if (
        key.includes("paperclip") ||
        key.includes("extinction") ||
        key.includes("takeover") ||
        key.includes("schemer") ||
        key.includes("disempowerment") ||
        key.includes("bioweapon") ||
        key.includes("loss of control") ||
        key.includes("conquer") ||
        node.primaryWorldId === "paperclip"
      ) {
        return isLightMode
          ? {
              stroke: "#dc2626",
              nodeFill: "#ef4444",
              text: "#991b1b",
              barClass: "bg-red-600",
              isWorseOutcome: true,
            }
          : {
              stroke: "#ff1e42",
              nodeFill: "#ff3355",
              text: "#fda4af",
              barClass: "bg-red-500",
              isWorseOutcome: true,
            };
      }

      // 2. Dystopian / Surveillance / Authoritarian / Unchecked Race (Vibrant Crimson-Rose Red)
      if (
        key.includes("dystopia") ||
        key.includes("panopticon") ||
        key.includes("feudal") ||
        key.includes("oligarchy") ||
        key.includes("adversarial") ||
        key.includes("misaligned") ||
        key.includes("theft") ||
        node.primaryWorldId === "dystopia" ||
        node.track === "race"
      ) {
        return isLightMode
          ? {
              stroke: "#e11d48",
              nodeFill: "#f43f5e",
              text: "#be123c",
              barClass: "bg-rose-600",
              isWorseOutcome: true,
            }
          : {
              stroke: "#f43f5e",
              nodeFill: "#fb7185",
              text: "#fecdd3",
              barClass: "bg-rose-500",
              isWorseOutcome: true,
            };
      }

      // 3. Singularia / Benevolent ASI / Mind Uploading / Post-Singularity Good (Flourish Royal Violet-Indigo)
      if (
        key.includes("singularia") ||
        key.includes("asi gods") ||
        key.includes("em upload") ||
        key.includes("q3b-good") ||
        node.primaryWorldId === "singularia"
      ) {
        return isLightMode
          ? {
              stroke: "#4328e7",
              nodeFill: "#6366f1",
              text: "#3730a3",
              barClass: "bg-indigo-600",
              isWorseOutcome: false,
            }
          : {
              stroke: "#847efa",
              nodeFill: "#a78bfa",
              text: "#ddd6fe",
              barClass: "bg-violet-400",
              isWorseOutcome: false,
            };
      }

      // 4. Futurama / Aligned Civilization / Slowdown & Verify / Plan A (Vibrant Emerald-Teal)
      if (
        key.includes("futurama") ||
        key.includes("citizen dividend") ||
        key.includes("tool ai") ||
        key.includes("q3a-good") ||
        node.primaryWorldId === "futurama" ||
        node.track === "slowdown"
      ) {
        return isLightMode
          ? {
              stroke: "#059669",
              nodeFill: "#10b981",
              text: "#047857",
              barClass: "bg-emerald-600",
              isWorseOutcome: false,
            }
          : {
              stroke: "#00a670",
              nodeFill: "#34d399",
              text: "#a7f3d0",
              barClass: "bg-emerald-400",
              isWorseOutcome: false,
            };
      }

      // 5. Root Origin Node (Flourish Electric Indigo)
      if (!node.parentId) {
        return isLightMode
          ? {
              stroke: "#4328e7",
              nodeFill: "#4f46e5",
              text: "#3730a3",
              barClass: "bg-indigo-600",
              isWorseOutcome: false,
            }
          : {
              stroke: "#6366f1",
              nodeFill: "#818cf8",
              text: "#c7d2fe",
              barClass: "bg-indigo-400",
              isWorseOutcome: false,
            };
      }

      return {
        ...trackColors[node.track],
        isWorseOutcome: false,
      };
    },
    [isLightMode, trackColors]
  );

  const zoomPercentage = Math.round((activeFullViewBox.w / camera.w) * 100);

  return (
    <div
      className={`flex flex-col min-h-[calc(100dvh-50px)] select-none ${
        isLightMode
          ? "bg-[#f8f6f0] text-slate-900"
          : "bg-[#070b12] text-slate-100"
      }`}
    >
      {/* Compact Single-Row Branching Trees Strip (Swipeable single row on mobile) */}
      <div className="shrink-0 border-b border-slate-800/90 bg-slate-950 px-3 sm:px-4 py-1.5">
        <div className="mx-auto flex max-w-[1800px] items-center justify-between gap-2 overflow-x-auto fg-no-scrollbar lg:flex-wrap lg:overflow-visible">
          <div className="flex items-center gap-1.5 shrink-0 lg:flex-wrap">
            <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-amber-300 whitespace-nowrap">
              <Sparkles className="h-3 w-3 text-amber-400" aria-hidden="true" />
              <span className="hidden sm:inline">Branching Trees</span>
              <span className="sm:hidden">Trees</span>
            </span>

            {/* 1. Featured Branch: AI 2050 (Simple 5-World Tree) */}
            <button
              type="button"
              onClick={() => {
                setActiveScenarioSlug("ai-2050");
                setAi2050DepthMode("simple");
                setSelectedNodeId(null);
                setConditionalOverrides({});
                setMobileStageIndex(null);
                setIsRiverFullScreen(false);
                animateCameraTo(FULL_VIEWBOX);
              }}
              className={`group inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1 text-left text-xs whitespace-nowrap transition-all ${
                activeScenarioSlug === "ai-2050" && ai2050DepthMode === "simple"
                  ? "border-sky-400 bg-sky-500/20 text-white shadow-sm"
                  : "border-slate-800 bg-slate-900/90 text-slate-300 hover:border-sky-500/50 hover:text-white"
              }`}
            >
              <span className="rounded bg-sky-400 px-1.5 py-0.5 text-[10px] font-extrabold uppercase text-slate-950">
                Featured
              </span>
              <span className="font-bold leading-tight">
                AI 2050: Five Worlds
              </span>
            </button>

            {/* 2. AI 2050 Comprehensive Path (Why + 10 Sub-Worlds) */}
            <button
              type="button"
              onClick={() => {
                setActiveScenarioSlug("ai-2050");
                setAi2050DepthMode("comprehensive");
                setSelectedNodeId(null);
                setConditionalOverrides({});
                setMobileStageIndex(null);
                setIsRiverFullScreen(false);
                animateCameraTo(FULL_VIEWBOX);
              }}
              className={`group inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1 text-left text-xs whitespace-nowrap transition-all ${
                activeScenarioSlug === "ai-2050" &&
                ai2050DepthMode === "comprehensive"
                  ? "border-violet-400 bg-violet-500/20 text-white shadow-sm"
                  : "border-slate-800 bg-slate-900/90 text-slate-300 hover:border-violet-500/50 hover:text-white"
              }`}
            >
              <span className="rounded bg-violet-400/20 border border-violet-400/40 px-1.5 py-0.5 text-[10px] font-mono font-bold text-violet-300">
                22 Nodes
              </span>
              <span className="font-bold leading-tight">
                AI 2050: Deep Path
              </span>
            </button>

            {/* 3. AI 2027 Fast Takeoff Branching River */}
            <button
              type="button"
              onClick={() => {
                setActiveScenarioSlug("ai-2027");
                setSelectedNodeId(null);
                setConditionalOverrides({});
                setMobileStageIndex(null);
                setIsRiverFullScreen(false);
                animateCameraTo(FULL_VIEWBOX);
              }}
              className={`group inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1 text-left text-xs whitespace-nowrap transition-all ${
                activeScenarioSlug === "ai-2027"
                  ? "border-amber-400 bg-amber-500/20 text-white shadow-sm"
                  : "border-slate-800 bg-slate-900/90 text-slate-300 hover:border-amber-500/50 hover:text-white"
              }`}
            >
              <span className="rounded bg-amber-500/20 border border-amber-500/40 px-1.5 py-0.5 text-[10px] font-mono font-bold text-amber-300">
                2025–2030
              </span>
              <span className="font-bold leading-tight">
                AI 2027: Fast Takeoff
              </span>
            </button>

            {/* 4. AI 2040 Plan A vs Plans B-S Crossroads */}
            <button
              type="button"
              onClick={() => {
                setActiveScenarioSlug("ai-2040");
                setSelectedNodeId(null);
                setConditionalOverrides({});
                setMobileStageIndex(null);
                setIsRiverFullScreen(false);
                animateCameraTo(FULL_VIEWBOX);
              }}
              className={`group inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1 text-left text-xs whitespace-nowrap transition-all ${
                activeScenarioSlug === "ai-2040"
                  ? "border-emerald-400 bg-emerald-500/20 text-white shadow-sm"
                  : "border-slate-800 bg-slate-900/90 text-slate-300 hover:border-emerald-500/50 hover:text-white"
              }`}
            >
              <span className="rounded bg-emerald-500/20 border border-emerald-500/40 px-1.5 py-0.5 text-[10px] font-mono font-bold text-emerald-300">
                2026–2040
              </span>
              <span className="font-bold leading-tight">
                AI 2040: Plan A vs. B–S
              </span>
            </button>

            {/* 5. Nature of Reality: 7-Epoch Gradient Sankey & Deep-Dive Studio */}
            <button
              type="button"
              onClick={() => {
                setActiveScenarioSlug("nature-of-reality");
                setSelectedNodeId(null);
                setMobileStageIndex(null);
                setIsRiverFullScreen(false);
              }}
              className={`group inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1 text-left text-xs whitespace-nowrap transition-all ${
                activeScenarioSlug === "nature-of-reality"
                  ? "border-fuchsia-400 bg-fuchsia-500/20 text-white shadow-sm"
                  : "border-slate-800 bg-slate-900/90 text-slate-300 hover:border-fuchsia-500/50 hover:text-white"
              }`}
            >
              <span className="rounded bg-gradient-to-r from-indigo-500 via-pink-500 to-amber-400 px-1.5 py-0.5 text-[10px] font-extrabold uppercase text-white keep-white">
                7-Epoch Sankey
              </span>
              <span className="font-bold leading-tight">
                Nature of Reality
              </span>
            </button>
          </div>

          {/* Direct Route Links to Standalone Scenario Pages & Counterfactual Forks */}
          <div className="hidden 2xl:flex items-center gap-1.5 text-xs">
            <Link
              href="/scenarios/nature-of-reality"
              className="inline-flex items-center gap-1 rounded-lg border border-fuchsia-500/40 bg-fuchsia-950/30 px-2 py-0.5 text-[11px] font-bold text-fuchsia-300 hover:border-fuchsia-400 hover:text-fuchsia-200"
            >
              <span>/nature-of-reality</span>
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </Link>
            <Link
              href="/scenarios/ai-2050"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 px-2 py-0.5 text-[11px] font-medium text-sky-300 hover:border-sky-500/40 hover:text-sky-200"
            >
              <span>/ai-2050</span>
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </Link>
            <Link
              href="/scenarios/ai-2027"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 px-2 py-0.5 text-[11px] font-medium text-amber-300 hover:border-amber-500/40 hover:text-amber-200"
            >
              <span>/ai-2027</span>
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </Link>
            <Link
              href="/scenarios/ai-2040"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 px-2 py-0.5 text-[11px] font-medium text-emerald-300 hover:border-emerald-500/40 hover:text-emerald-200"
            >
              <span>/ai-2040</span>
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </Link>
            <Link
              href="/scenarios/ai-2027/forks/fork-hardware-bottleneck-2029"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 px-2 py-0.5 text-[11px] font-medium text-violet-300 hover:border-violet-500/40 hover:text-violet-200"
            >
              <span>Hardware Fork</span>
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      {activeScenarioSlug === "nature-of-reality" ? (
        <NatureOfRealitySankey />
      ) : (
        <div
          className={
            isRiverFullScreen
              ? mobileViewport.isRotatedCssLandscape
                ? `fg-mobile-landscape-shell z-50 flex flex-col overflow-clip select-none ${
                    isLightMode
                      ? "bg-[#f8f6f0] text-slate-900"
                      : "bg-[#070b12] text-slate-100"
                  }`
                : `fg-safe-fullscreen fixed inset-0 z-50 flex flex-col h-[100dvh] w-full overflow-clip select-none ${
                    isLightMode
                      ? "bg-[#f8f6f0] text-slate-900"
                      : "bg-[#070b12] text-slate-100"
                  }`
              : "flex flex-col w-full"
          }
        >
          {isRiverFullScreen ? (
            <div className="shrink-0 border-b border-slate-800 bg-slate-950/95 px-3 sm:px-4 py-1.5">
              <div className="mx-auto flex max-w-[1920px] items-center justify-between gap-2 overflow-x-auto fg-no-scrollbar">
                <div className="flex items-center gap-2 shrink-0">
                  <span className="rounded-md bg-indigo-600 px-2 py-0.5 text-[10px] font-extrabold uppercase text-white keep-white whitespace-nowrap">
                    Full Screen Branching Tree
                  </span>
                  <span className="hidden sm:inline text-xs sm:text-sm font-extrabold text-white whitespace-nowrap">
                    {activeScenarioSlug === "ai-2050"
                      ? ai2050DepthMode === "comprehensive"
                        ? "AI 2050: Deep Path (Why + 10 Sub-Worlds)"
                        : "AI 2050: Five Worlds"
                      : activeScenarioSlug === "ai-2040"
                      ? "AI 2040: Plan A vs. Plans B–S"
                      : "AI 2027: Fast Takeoff & Oversight Fork"}
                  </span>
                  <span className="hidden lg:inline text-xs font-mono text-emerald-300 whitespace-nowrap">
                    •{" "}
                    {forecasterState.activeLensMode === "individual_actor"
                      ? `${forecasterState.selectedActor?.displayName} (@${forecasterState.selectedActor?.handle})`
                      : forecasterState.activeLensMode === "crowd_wisdom"
                      ? `Crowd Wisdom (${forecasterState.crowdMode.replace("_", " ")})`
                      : forecasterState.graphSpec?.defaultBaselineLabel ??
                        "Default Baseline"}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                  {mobileViewport.isMobile && mobileViewport.isPortrait && (
                    <button
                      type="button"
                      aria-pressed={mobileViewport.preferHorizontalFullScreen}
                      onClick={mobileViewport.toggleHorizontalFullScreen}
                      className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-amber-400/60 bg-amber-500/20 px-2.5 py-1 text-xs font-bold text-amber-200 whitespace-nowrap"
                    >
                      {mobileViewport.preferHorizontalFullScreen ? (
                        <>
                          <Smartphone
                            className="h-3.5 w-3.5 text-amber-300"
                            aria-hidden="true"
                          />
                          <span>Portrait View</span>
                        </>
                      ) : (
                        <>
                          <RotateCw
                            className="h-3.5 w-3.5 text-amber-300"
                            aria-hidden="true"
                          />
                          <span>Horizontal View</span>
                        </>
                      )}
                    </button>
                  )}

                  <button
                    type="button"
                    aria-pressed={forecasterState.showVarianceFromCrowd}
                    onClick={forecasterState.toggleVarianceFromCrowd}
                    className={`inline-flex min-h-[34px] items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
                      forecasterState.showVarianceFromCrowd
                        ? "border-sky-400 bg-sky-500/20 text-sky-200"
                        : "border-slate-700 bg-slate-900 text-slate-300 hover:text-white"
                    }`}
                  >
                    <span>Δ vs. Crowd</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsRiverFullScreen(false)}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-indigo-400/80 bg-indigo-600 hover:bg-indigo-500 px-3 sm:px-3.5 py-1 text-xs font-extrabold text-white keep-white shadow-md whitespace-nowrap transition-colors"
                  >
                    <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      Exit Full Screen
                      <span className="hidden sm:inline"> (Esc)</span>
                    </span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <>
          {/* Clean Single-Row Subbar (Swipeable single row on mobile) */}
          <div className="shrink-0 border-b border-slate-800/80 bg-slate-950/95 px-3 sm:px-4 py-1.5">
        <div className="mx-auto flex max-w-[1800px] items-center justify-between gap-2 overflow-x-auto fg-no-scrollbar lg:flex-wrap lg:overflow-visible">
          <div className="flex items-center gap-2 shrink-0 lg:flex-wrap">
            {/* Instant Scenario Switcher Pill (Desktop/Tablet; mobile uses top Branching Trees strip) */}
            <div className="hidden md:inline-flex items-center rounded-lg border border-slate-800 bg-slate-900 p-0.5 text-xs shrink-0 whitespace-nowrap">
              <button
                type="button"
                onClick={() => {
                  setActiveScenarioSlug("ai-2027");
                  setSelectedNodeId(null);
                  setConditionalOverrides({});
                  animateCameraTo(FULL_VIEWBOX);
                }}
                className={`rounded-md px-2.5 py-0.5 font-semibold transition-colors ${
                  activeScenarioSlug === "ai-2027"
                    ? "bg-amber-500 text-slate-950 font-extrabold"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                AI 2027 (Fast Takeoff)
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveScenarioSlug("ai-2040");
                  setSelectedNodeId(null);
                  setConditionalOverrides({});
                  animateCameraTo(FULL_VIEWBOX);
                }}
                className={`rounded-md px-2.5 py-0.5 font-semibold transition-colors ${
                  activeScenarioSlug === "ai-2040"
                    ? "bg-emerald-500 text-slate-950 font-extrabold"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                AI 2040 (Plan A vs. Plans B–S)
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveScenarioSlug("ai-2050");
                  setSelectedNodeId(null);
                  setConditionalOverrides({});
                  animateCameraTo(FULL_VIEWBOX);
                }}
                className={`rounded-md px-2.5 py-0.5 font-semibold transition-colors ${
                  activeScenarioSlug === "ai-2050"
                    ? "bg-sky-400 text-slate-950 font-extrabold"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                AI 2050 (Five Worlds)
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveScenarioSlug("nature-of-reality");
                  setSelectedNodeId(null);
                }}
                className="rounded-md px-2.5 py-0.5 font-semibold text-fuchsia-300 hover:bg-fuchsia-500/20 hover:text-white transition-colors"
              >
                Nature of Reality (Sankey)
              </button>
            </div>

            {/* AI 2050 Depth Mode Toggle: Simple Path (5 Worlds) vs Comprehensive Path (Why + 10 Sub-Worlds) */}
            {activeScenarioSlug === "ai-2050" && (
              <div className="inline-flex items-center rounded-lg border border-sky-500/40 bg-slate-900 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setAi2050DepthMode("simple");
                    setConditionalOverrides({});
                    if (
                      selectedNodeId &&
                      !AI_2050_SIMPLE_RIVER_SPECS.some(
                        (s) => s.canonicalNodeId === selectedNodeId
                      )
                    ) {
                      setSelectedNodeId(null);
                    }
                    animateCameraTo(FULL_VIEWBOX);
                  }}
                  className={`rounded-md px-2.5 py-0.5 font-semibold transition-colors ${
                    ai2050DepthMode === "simple"
                      ? "bg-sky-400 text-slate-950 font-extrabold"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  Simple Path (5 Worlds)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAi2050DepthMode("comprehensive");
                    setConditionalOverrides({});
                    animateCameraTo(FULL_VIEWBOX);
                  }}
                  className={`rounded-md px-2.5 py-0.5 font-semibold transition-colors ${
                    ai2050DepthMode === "comprehensive"
                      ? "bg-violet-400 text-slate-950 font-extrabold"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  Comprehensive Path (Why + 10 Sub-Worlds)
                </button>
              </div>
            )}

            <div className="hidden md:flex items-center gap-1.5">
              <GitBranch className="h-3.5 w-3.5 text-amber-400" />
              <h1 className="text-xs sm:text-sm font-bold text-white">
                {activeScenarioSlug === "ai-2050"
                  ? ai2050DepthMode === "simple"
                    ? "Five Worlds of AI (Aaronson & Barak • Metaculus #20683)"
                    : "Five Worlds of AI: Causal Mechanisms & 10 Sub-Worlds (2050)"
                  : activeScenarioSlug === "ai-2040"
                  ? "AI 2040: Plan A & The 2029 Crossroads"
                  : "AI 2027 Branching Probability River"}
              </h1>
              {activeScenarioSlug === "ai-2050" && (
                <div className="flex flex-wrap items-center gap-1 ml-1">
                  <a
                    href="https://www.metaculus.com/questions/20683/which-ai-world-will-come-to-pass-before-2050/"
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-md border border-sky-500/40 bg-sky-500/15 px-2 py-0.5 text-[11px] font-mono font-semibold text-sky-300 hover:bg-sky-500/25"
                  >
                    Metaculus #20683 ↗
                  </a>
                  <a
                    href="https://www.lesswrong.com/posts/Kfr7PgXRQow9kbGx7/five-worlds-of-ai-by-scott-aaronson-and-boaz-barak"
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-md border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 text-[11px] font-mono font-semibold text-emerald-300 hover:bg-emerald-500/25"
                  >
                    LessWrong: Five Worlds ↗
                  </a>
                  <a
                    href="https://scottaaronson.blog/?p=7266"
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-md border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 text-[11px] font-mono font-semibold text-amber-300 hover:bg-amber-500/25"
                  >
                    Shtetl-Optimized #7266 ↗
                  </a>
                </div>
              )}
              {activeScenarioSlug === "ai-2027" && (
                <div className="hidden xl:flex flex-wrap items-center gap-1 ml-1">
                  <a
                    href="https://ai-2027.com/"
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-md border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 text-[11px] font-mono font-semibold text-amber-300 hover:bg-amber-500/25"
                  >
                    ai-2027.com ↗
                  </a>
                  <a
                    href="https://arxiv.org/abs/2503.14499"
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-md border border-sky-500/40 bg-sky-500/15 px-2 py-0.5 text-[11px] font-mono font-semibold text-sky-300 hover:bg-sky-500/25"
                  >
                    METR arXiv:2503.14499 ↗
                  </a>
                </div>
              )}
              {activeScenarioSlug === "ai-2040" && (
                <div className="hidden xl:flex flex-wrap items-center gap-1 ml-1">
                  <a
                    href="https://ai-2040.com/"
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-md border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 text-[11px] font-mono font-semibold text-emerald-300 hover:bg-emerald-500/25"
                  >
                    ai-2040.com ↗
                  </a>
                  <a
                    href="https://arxiv.org/abs/2403.10462"
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-md border border-sky-500/40 bg-sky-500/15 px-2 py-0.5 text-[11px] font-mono font-semibold text-sky-300 hover:bg-sky-500/25"
                  >
                    Safety Cases arXiv:2403.10462 ↗
                  </a>
                </div>
              )}
            </div>
            <span className="hidden 2xl:inline text-xs text-slate-400">
              Line width & label size scale with probability • Click any node or
              end result to inspect its causal path & math
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0 lg:flex-wrap">
            {/* Prominent Full Screen View Action Button (First in toolbar for 1-tap horizontal exploration) */}
            <button
              type="button"
              onClick={() => {
                setViewMode("river");
                setIsRiverFullScreen(true);
              }}
              className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-xl border border-indigo-400/90 bg-indigo-600 hover:bg-indigo-500 px-3 sm:px-3.5 py-1 text-xs font-extrabold text-white keep-white shadow-md shadow-indigo-950/50 whitespace-nowrap transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
            >
              <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="sm:hidden">Horizontal Full Screen</span>
              <span className="hidden sm:inline">Full Screen View</span>
            </button>

            {/* Toggle River Thickness Mode */}
            <div className="inline-flex shrink-0 items-center rounded-lg border border-slate-800 bg-slate-900 p-0.5 text-xs whitespace-nowrap">
              <button
                type="button"
                onClick={() => setThicknessMode("overall")}
                className={`rounded-md px-2 py-0.5 font-medium transition-colors ${
                  thicknessMode === "overall"
                    ? "bg-amber-500 text-slate-950 font-bold"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Width = Overall %
              </button>
              <button
                type="button"
                onClick={() => setThicknessMode("conditional")}
                className={`rounded-md px-2 py-0.5 font-medium transition-colors ${
                  thicknessMode === "conditional"
                    ? "bg-amber-500 text-slate-950 font-bold"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Width = Split %
              </button>
            </div>

            {/* Lens Selector */}
            <div className="flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-0.5 whitespace-nowrap">
              <Eye className="h-3.5 w-3.5 text-amber-400 shrink-0" />
              <select
                aria-label="Select Forecast Lens"
                value={selectedLens}
                onChange={(e) =>
                  setSelectedLens(e.target.value as ForecastLens)
                }
                className="bg-transparent text-xs font-semibold text-amber-300 focus:outline-none"
              >
                <option value="demo_hypothesis" className="bg-slate-900">
                  Lens:{" "}
                  {activeScenarioSlug === "ai-2050"
                    ? "Metaculus #20683 Baseline"
                    : activeScenarioSlug === "ai-2040"
                    ? "AI 2040 Baseline"
                    : "AI 2027 Baseline"}
                </option>
                <option value="community" className="bg-slate-900">
                  Lens: Human Community
                </option>
                <option value="ai_claude" className="bg-slate-900">
                  Lens: Claude (Hardware Realist)
                </option>
                <option value="ai_gemini" className="bg-slate-900">
                  Lens: Gemini Agent
                </option>
                <option value="ai_gpt" className="bg-slate-900">
                  Lens: GPT Agent
                </option>
              </select>
            </div>

            {Object.keys(conditionalOverrides).length > 0 && (
              <button
                type="button"
                onClick={() => setConditionalOverrides({})}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold text-amber-300 hover:bg-amber-500/25 whitespace-nowrap"
              >
                <RotateCcw className="h-3 w-3" />
                Reset Splits
              </button>
            )}

            {/* River vs Table View */}
            <div className="inline-flex shrink-0 rounded-lg border border-slate-800 bg-slate-900 p-0.5 whitespace-nowrap">
              <button
                type="button"
                onClick={() => setViewMode("river")}
                className={`flex items-center gap-1 rounded px-2 py-0.5 text-xs font-semibold ${
                  viewMode === "river"
                    ? "bg-amber-500 text-slate-950 font-bold"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Network className="h-3 w-3" />
                <span>Tree</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={`flex items-center gap-1 rounded px-2 py-0.5 text-xs font-semibold ${
                  viewMode === "list"
                    ? "bg-amber-500 text-slate-950 font-bold"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <LayoutGrid className="h-3 w-3" />
                <span>Table</span>
              </button>
            </div>

            {/* Launch Branching Present Studio */}
            <button
              type="button"
              onClick={() => setIsPresentingTree(true)}
              className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-lg border border-amber-400/60 bg-gradient-to-r from-amber-500/20 to-sky-500/20 px-2.5 py-1 text-xs font-extrabold text-amber-200 hover:border-amber-300 hover:text-white shadow-sm whitespace-nowrap transition-all"
            >
              <Play className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
              <span>Present Tree</span>
            </button>
          </div>
        </div>
      </div>

      {/* Unified Forecaster Agents, Crowd Wisdom & Variance Strip */}
      <div className="shrink-0 border-b border-slate-800/80 bg-slate-950/95 px-3 sm:px-4 py-1">
        <div className="mx-auto max-w-[1800px]">
          <UnifiedForecasterBar
            forecasterState={forecasterState}
            compact
            focusedBranchNodeId={selectedRiverNodeForDrawer?.id || null}
            focusedBranchLabel={selectedRiverNodeForDrawer?.shortName || null}
            onFocusNode={(nodeId, canonicalId) =>
              setSelectedNodeId(canonicalId || nodeId)
            }
          />
        </div>
      </div>

      {/* AI 2050 Interactive Expandable Complex Sub-Trees & 100-Futures Timeline Puller Bar */}
      {activeScenarioSlug === "ai-2050" && (
        <div className="shrink-0 border-b border-slate-800/80 bg-gradient-to-r from-slate-950 via-indigo-950/35 to-slate-950 px-3 sm:px-4 py-1.5">
          <div className="mx-auto flex max-w-[1800px] flex-wrap items-center justify-between gap-2">
            {/* Left: Expandable Sub-Trees Controls */}
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <button
                type="button"
                onClick={() => {
                  if (expandedAI2050Worlds.size === ALL_PRIMARY_WORLD_IDS.length) {
                    collapseAllAI2050Worlds();
                  } else {
                    expandAllAI2050Worlds();
                  }
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-extrabold transition-all ${
                  expandedAI2050Worlds.size > 0 && ai2050DepthMode === "simple"
                    ? "border-violet-400/80 bg-violet-500/20 text-violet-200 hover:bg-violet-500/30"
                    : "border-slate-700 bg-slate-900 text-slate-200 hover:border-violet-400/60 hover:text-white"
                }`}
              >
                <GitBranch className="h-3.5 w-3.5 text-violet-400" />
                <span>
                  {expandedAI2050Worlds.size === ALL_PRIMARY_WORLD_IDS.length
                    ? "Collapse Complex Sub-Trees (5 Worlds)"
                    : "Expand All Complex Sub-Trees (21 Leaves)"}
                </span>
              </button>

              <span className="hidden xl:inline text-[11px] font-mono text-slate-500 px-1">
                or expand per world:
              </span>

              {ALL_PRIMARY_WORLD_IDS.map((wId) => {
                const meta = PRIMARY_WORLD_META[wId];
                const isOpen =
                  ai2050DepthMode === "simple" && expandedAI2050Worlds.has(wId);
                return (
                  <button
                    key={wId}
                    type="button"
                    onClick={() => toggleExpandAI2050World(wId)}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-mono font-bold transition-all ${
                      isOpen
                        ? "text-slate-950 shadow-sm"
                        : "bg-slate-900/90 text-slate-300 border-slate-800 hover:text-white"
                    }`}
                    style={
                      isOpen
                        ? {
                            backgroundColor: meta.colorHex,
                            borderColor: meta.colorHex,
                          }
                        : { borderColor: `${meta.colorHex}55` }
                    }
                    title={
                      isOpen
                        ? `Collapse ${meta.name} deep sub-branches`
                        : `Expand ${meta.name} (${meta.baselineCount}%) into detailed branching splits`
                    }
                  >
                    <span>{isOpen ? "−" : "+"}</span>
                    <span>{meta.shortLabel}</span>
                    <span className="opacity-75">({meta.baselineCount}%)</span>
                  </button>
                );
              })}
            </div>

            {/* Right: Visceral Random 2050 Timeline Puller & 100-Worlds Archive CTAs */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setFuturePullerInitialTab("puller");
                  setFuturePullerWorldFilter("all");
                  setFuturePullerLeafFilter("all");
                  setFuturePullerOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 px-3 py-1 text-xs font-extrabold text-slate-950 shadow-md shadow-amber-500/20 hover:brightness-110 transition-all"
              >
                <Dices className="h-3.5 w-3.5" />
                <span>Pull Random 2050 Future (1 of 100)</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setFuturePullerInitialTab("archive");
                  setFuturePullerWorldFilter("all");
                  setFuturePullerLeafFilter("all");
                  setFuturePullerOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/45 bg-sky-500/15 px-2.5 py-1 text-xs font-bold text-sky-200 hover:bg-sky-500/25 transition-colors"
              >
                <Layers className="h-3.5 w-3.5 text-sky-400" />
                <span>All 100 Worlds</span>
              </button>
            </div>
          </div>
        </div>
      )}
            </>
          )}

      {/* 100 Equally Likely 2050 AGI Futures Random Timeline Puller & Archive Dialog */}
      <TimelineFuturePuller
        open={futurePullerOpen}
        onClose={() => setFuturePullerOpen(false)}
        liveTreeProbByNodeId={liveTreeProbByNodeId}
        hasCustomTreeSplits={Object.keys(conditionalOverrides).length > 0}
        initialTab={futurePullerInitialTab}
        initialWorldFilter={futurePullerWorldFilter}
        initialLeafFilter={futurePullerLeafFilter}
        onLocateBranchOnGraph={(primaryWorldId, _leafRiverId, leafCanonicalId) => {
          setActiveScenarioSlug("ai-2050");
          setAi2050DepthMode("simple");
          setExpandedAI2050Worlds((prev) => {
            const next = new Set(prev);
            next.add(primaryWorldId);
            return next;
          });
          setSelectedNodeId(leafCanonicalId);
        }}
      />

      {isPresentingTree && (
        <BranchingTreePresenter
          embedded
          initialTreeKey={
            activeScenarioSlug === "ai-2050"
              ? ai2050DepthMode === "comprehensive"
                ? "ai-2050-comprehensive"
                : "ai-2050-simple"
              : activeScenarioSlug === "ai-2040"
              ? "ai-2040"
              : "ai-2027"
          }
          initialRiverNodeId={
            selectedRiverNodeForDrawer?.id ?? selectedNodeId ?? null
          }
          initialConditionalOverrides={conditionalOverrides}
          onCloseEmbedded={() => setIsPresentingTree(false)}
        />
      )}

      {/* Full-Width Diagram on Top + Node Audit & Branch Splits Underneath */}
      <div
        ref={mobileSplitScrollRef}
        className={
          isRiverFullScreen
            ? "relative flex flex-1 flex-col min-h-0 overflow-clip"
            : "relative flex flex-col w-full"
        }
      >
        {viewMode === "river" ? (
          <div
            ref={diagramViewportRef}
            tabIndex={0}
            role="region"
            aria-label="Interactive branching probability diagram"
            style={{
              touchAction: isRiverFullScreen ? "none" : "pan-y pinch-zoom",
            }}
            className={`fg-diagram-viewport relative w-full overflow-clip cursor-grab active:cursor-grabbing ${
              isRiverFullScreen
                ? "flex-1 min-h-0 h-full"
                : "h-[60dvh] min-h-[380px] sm:h-[70dvh] sm:min-h-[520px] lg:h-[75dvh]"
            }`}
            onMouseDown={(e) => {
              if (e.button !== 0) return;
              if ((e.target as HTMLElement).closest("[data-outcomes-panel]")) {
                return;
              }
              setIsDragging(true);
              didDragMoveRef.current = false;
              dragLastClientRef.current = { x: e.clientX, y: e.clientY };
            }}
            onMouseMove={(e) => {
              if (!isDragging || !dragLastClientRef.current) return;
              const rawDx = e.clientX - dragLastClientRef.current.x;
              const rawDy = e.clientY - dragLastClientRef.current.y;
              if (Math.hypot(rawDx, rawDy) > 3) {
                didDragMoveRef.current = true;
              }
              dragLastClientRef.current = { x: e.clientX, y: e.clientY };
              const { dx, dy } = mobileViewport.mapScreenDelta(rawDx, rawDy);
              panByPixels(dx, dy);
            }}
            onMouseUp={() => {
              setIsDragging(false);
              dragLastClientRef.current = null;
            }}
            onMouseLeave={() => {
              setIsDragging(false);
              dragLastClientRef.current = null;
            }}
            onClick={(e) => {
              if (didDragMoveRef.current) return;
              if (
                !(e.target as HTMLElement).closest("[data-river-node]") &&
                !(e.target as HTMLElement).closest("[data-outcomes-panel]")
              ) {
                setSelectedNodeId(null);
              }
            }}
          >
            {/* ON-CLICK ONLY: Causal Chain & Probability Multiplication Math Banner */}
            {selectedNeighborhood && selectedCausalChain.length > 0 && (
              <div className="pointer-events-auto absolute top-2.5 left-3 right-3 z-20 flex flex-col gap-1.5 rounded-xl border border-amber-500/40 bg-slate-950/92 px-3 py-2 text-xs shadow-xl backdrop-blur-md">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="font-bold text-amber-300 mr-1 flex items-center gap-1">
                      <Focus className="h-3.5 w-3.5 text-amber-400" />
                      <span>Causal Path & Math:</span>
                    </span>
                    {selectedCausalChain.map((step, idx) => {
                      const isCurrent =
                        step.id === selectedNeighborhood.target.id;
                      const splitPct = Math.round(step.conditionalProb * 100);
                      return (
                        <React.Fragment key={step.id}>
                          {idx > 0 && (
                            <span className="font-mono text-[10px] text-amber-400/90 px-0.5">
                              ×{splitPct}% →
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedNodeId(step.canonicalNodeId);
                            }}
                            className={`rounded px-1.5 py-0.5 text-[11px] transition-colors ${
                              isCurrent
                                ? "bg-amber-500 text-slate-950 font-extrabold"
                                : "bg-slate-800/90 text-slate-200 hover:text-amber-300"
                            }`}
                          >
                            {step.shortName}
                          </button>
                        </React.Fragment>
                      );
                    })}
                    <span className="ml-1 rounded-md bg-amber-500/20 border border-amber-500/40 px-2 py-0.5 font-mono text-[11px] font-extrabold text-amber-300 tabular-nums">
                      ={" "}
                      {(selectedNeighborhood.target.overallProb * 100).toFixed(
                        1
                      )}
                      % Overall
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {activeScenarioSlug === "ai-2050" &&
                      selectedNeighborhood.target.futureCount && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setFuturePullerInitialTab("archive");
                            setFuturePullerWorldFilter(
                              selectedNeighborhood.target.primaryWorldId ?? "all"
                            );
                            setFuturePullerLeafFilter(
                              selectedNeighborhood.target.expandableWorldId
                                ? "all"
                                : selectedNeighborhood.target.id
                            );
                            setFuturePullerOpen(true);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-amber-400/60 bg-amber-500/20 px-2 py-1 text-[11px] font-bold text-amber-200 hover:bg-amber-500/30"
                        >
                          <Dices className="h-3 w-3 text-amber-400" />
                          <span>
                            View {selectedNeighborhood.target.futureCount} (~1%) Futures
                          </span>
                        </button>
                      )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        animateCameraTo(selectedNeighborhood.cameraBox);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] font-medium text-slate-200 hover:border-amber-500/50 hover:text-amber-300"
                    >
                      <Focus className="h-3 w-3" />
                      <span>Refocus</span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        animateCameraTo(activeFullViewBox);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] font-medium text-slate-200 hover:border-amber-500/50 hover:text-amber-300"
                    >
                      <Maximize2 className="h-3 w-3" />
                      <span>Full Tree</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Right-Hand Docked "Projected End Results (100%)" Leaderboard */}
            <div
              data-outcomes-panel="true"
              onClick={(e) => e.stopPropagation()}
              className={`pointer-events-auto absolute right-2.5 sm:right-3 z-10 transition-all ${
                selectedNeighborhood ? "bottom-14 sm:bottom-16" : "top-2.5 sm:top-3"
              } w-56 sm:w-72 rounded-xl border border-slate-800/90 bg-slate-950/90 shadow-2xl backdrop-blur-md`}
            >
              <button
                type="button"
                onClick={() => setOutcomesPanelOpen((o) => !o)}
                className="flex w-full items-center justify-between px-3 py-2 text-left text-xs font-bold text-white hover:text-amber-300"
              >
                <span className="flex items-center gap-1.5">
                  <Trophy className="h-3.5 w-3.5 text-amber-400" />
                  <span>Projected End Results (100%)</span>
                </span>
                {outcomesPanelOpen ? (
                  <ChevronUp className="h-3.5 w-3.5 text-slate-400" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                )}
              </button>

              {outcomesPanelOpen && (
                <div className="max-h-[46dvh] overflow-y-auto border-t border-slate-800/80 px-2.5 py-2 space-y-1">
                  <div className="text-[10px] text-slate-400 px-1 pb-1">
                    Click any outcome to trace the full chain that leads there:
                  </div>
                  {rankedTerminalOutcomes.map((outNode, rankIdx) => {
                    const pct = (outNode.overallProb * 100).toFixed(1);
                    const palette = getNodeSemanticPalette(outNode);
                    const isSelected =
                      selectedNodeId === outNode.canonicalNodeId;
                    const isHovered = hoveredRiverId === outNode.id;

                    return (
                      <button
                        key={outNode.id}
                        type="button"
                        onMouseEnter={() => setHoveredRiverId(outNode.id)}
                        onMouseLeave={() => setHoveredRiverId(null)}
                        onClick={() =>
                          setSelectedNodeId((prev) =>
                            prev === outNode.canonicalNodeId
                              ? null
                              : outNode.canonicalNodeId
                          )
                        }
                        className={`w-full rounded-lg px-2 py-1.5 text-left transition-colors ${
                          isSelected
                            ? "bg-amber-500/20 border border-amber-500/40"
                            : isHovered
                            ? "bg-slate-800/90"
                            : "hover:bg-slate-900/80"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="font-semibold text-white truncate">
                            <span className="font-mono text-slate-400 mr-1">
                              {rankIdx + 1}.
                            </span>
                            {palette.isWorseOutcome && (
                              <span
                                className="mr-1 text-rose-400"
                                aria-hidden="true"
                              >
                                ⚠
                              </span>
                            )}
                            {outNode.shortName}
                          </span>
                          <span className="inline-flex items-center gap-1 shrink-0">
                            {forecasterState.showVarianceFromCrowd &&
                              forecasterState.varianceReport?.byNodeId[
                                outNode.id
                              ] && (
                                <span
                                  className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold tabular-nums ${
                                    forecasterState.varianceReport.byNodeId[
                                      outNode.id
                                    ].signedDelta >= 0
                                      ? "bg-emerald-500/20 text-emerald-300"
                                      : "bg-rose-500/20 text-rose-300"
                                  }`}
                                >
                                  {forecasterState.varianceReport.byNodeId[
                                    outNode.id
                                  ].signedDelta > 0
                                    ? "+"
                                    : ""}
                                  {(
                                    forecasterState.varianceReport.byNodeId[
                                      outNode.id
                                    ].signedDelta * 100
                                  ).toFixed(1)}
                                  %
                                </span>
                              )}
                            <span
                              className="font-mono font-bold tabular-nums"
                              style={{ color: palette.text }}
                            >
                              {pct}%
                            </span>
                          </span>
                        </div>
                        <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-800/80">
                          <div
                            className={`h-full rounded-full ${palette.barClass}`}
                            style={{
                              width: `${Math.max(
                                3,
                                Math.min(100, outNode.overallProb * 100 * 2.2)
                              )}%`,
                            }}
                          />
                        </div>
                      </button>
                    );
                  })}
                  <div className="pt-2 border-t border-slate-800/80 mt-1">
                    <WorldviewShareButton
                      scenarioSlug={activeScenarioSlug}
                      scenarioTitle={
                        activeScenarioSlug === "ai-2050"
                          ? "AI 2050 · Five Worlds"
                          : activeScenarioSlug === "ai-2040"
                          ? "AI 2040"
                          : "AI 2027"
                      }
                      headline={`My ${
                        activeScenarioSlug === "ai-2050"
                          ? "AI 2050"
                          : activeScenarioSlug === "ai-2040"
                          ? "AI 2040"
                          : "AI 2027"
                      } endgame: ${rankedTerminalOutcomes[0]?.shortName ?? "the future"} leads`}
                      outcomes={rankedTerminalOutcomes.map((o) => ({
                        label: o.shortName,
                        probability: Number(o.overallProb.toFixed(4)),
                        nodeId: o.canonicalNodeId,
                      }))}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Interactive SVG Branching Probability River driven by viewBox camera */}
            <svg
              viewBox={`${camera.x} ${camera.y} ${camera.w} ${camera.h}`}
              className="block w-full h-full"
              preserveAspectRatio="xMidYMid meet"
            >
              <defs>
                <radialGradient id="hubGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.48" />
                  <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
                </radialGradient>
                {/* Dynamic Per-Branch Flourish-Style Gradients (Parent Color -> Child Semantic Color) */}
                {computedRiverNodes.map((node) => {
                  if (!node.parentId) return null;
                  const parent = riverNodeMap.get(node.parentId);
                  if (!parent) return null;
                  const startY = sankeyStartYByNodeId.get(node.id) ?? parent.y;
                  const parentPalette = getNodeSemanticPalette(parent);
                  const childPalette = getNodeSemanticPalette(node);
                  return (
                    <linearGradient
                      key={`river-edge-grad-${node.id}`}
                      id={`river-edge-grad-${node.id}`}
                      gradientUnits="userSpaceOnUse"
                      x1={parent.x}
                      y1={startY}
                      x2={node.x}
                      y2={node.y}
                    >
                      <stop
                        offset="10%"
                        stopColor={parentPalette.stroke}
                        stopOpacity="0.88"
                      />
                      <stop
                        offset="90%"
                        stopColor={childPalette.stroke}
                        stopOpacity="0.94"
                      />
                    </linearGradient>
                  );
                })}
              </defs>

              <g>
                {/* Subtle Year Timeline Columns in Background */}
                {activeTimelineCols.map((col) => (
                  <g key={col.year}>
                    <line
                      x1={col.x}
                      y1={42}
                      x2={col.x}
                      y2={activeFullViewBox.h - 40}
                      stroke={isLightMode ? "#cbd5e1" : "#1e293b"}
                      strokeWidth={1}
                      strokeDasharray="4 6"
                    />
                    <text
                      x={col.x}
                      y={26}
                      textAnchor="middle"
                      fill={isLightMode ? "#475569" : "#64748b"}
                      fontSize={10}
                      fontWeight={700}
                      fontFamily="monospace"
                    >
                      {col.year}
                    </text>
                  </g>
                ))}

                {/* Major Outcome Region Labels on the Right */}
                <text
                  x={Math.round(activeFullViewBox.w * 0.72)}
                  y={48}
                  textAnchor="middle"
                  fill={
                    activeScenarioSlug === "ai-2050"
                      ? isLightMode
                        ? "#047857"
                        : "#34d399"
                      : isLightMode
                      ? "#be123c"
                      : "#fb7185"
                  }
                  fontSize={11}
                  fontWeight={800}
                  letterSpacing="0.08em"
                >
                  {activeScenarioSlug === "ai-2050"
                    ? "RECOGNIZABLE CIVILIZATION CONTINUES (69%): FUTURAMA (45%) VS. AI-DYSTOPIA (24%)"
                    : activeScenarioSlug === "ai-2040"
                    ? "PLAN C/D & B: UNCONSTRAINED RACE OR CONTAINMENT → LOSS OF CONTROL / COLD WAR"
                    : "RACE PATH (UNCHECKED SCALING → AI TAKEOVER)"}
                </text>
                <text
                  x={Math.round(activeFullViewBox.w * 0.72)}
                  y={activeFullViewBox.h - 22}
                  textAnchor="middle"
                  fill={
                    activeScenarioSlug === "ai-2050"
                      ? isLightMode
                        ? "#0369a1"
                        : "#7dd3fc"
                      : isLightMode
                      ? "#047857"
                      : "#34d399"
                  }
                  fontSize={11}
                  fontWeight={800}
                  letterSpacing="0.08em"
                >
                  {activeScenarioSlug === "ai-2050"
                    ? "POST-SINGULARITY REGIME (28%): SINGULARIA (17%) VS. PAPERCLIPALYPSE (11%)"
                    : activeScenarioSlug === "ai-2040"
                    ? "PLAN A: VERIFIED SLOWDOWN + 2035 EXPERT PAUSE → SAFE 2040 ASI"
                    : "SLOWDOWN PATH (FREEZE + ALIGNED AI + VERIFIED TREATY)"}
                </text>

                {/* 1. Render Continuous Weighted Probability River Branches with True Sankey Split Offsets */}
                {computedRiverNodes.map((node) => {
                  if (!node.parentId) return null;
                  const parent = riverNodeMap.get(node.parentId);
                  if (!parent) return null;

                  const weightProb =
                    thicknessMode === "overall"
                      ? node.overallProb
                      : node.conditionalProb;

                  // Thickness directly proportional to probability (from 2.5px up to 34px)
                  const strokeWidth = Math.max(
                    2.5,
                    Number((weightProb * 34).toFixed(1))
                  );

                  const isHighlighted =
                    highlightedRiverIds === null ||
                    (highlightedRiverIds.has(parent.id) &&
                      highlightedRiverIds.has(node.id));

                  const isActiveChainEdge =
                    highlightedRiverIds !== null &&
                    highlightedRiverIds.has(parent.id) &&
                    highlightedRiverIds.has(node.id);

                  // True Sankey start Y inside the parent river trunk
                  const startY = sankeyStartYByNodeId.get(node.id) ?? parent.y;
                  const dx = node.x - parent.x;
                  const c1x = parent.x + dx * 0.46;
                  const c2x = parent.x + dx * 0.54;
                  const pathD = `M ${parent.x} ${startY} C ${c1x} ${startY}, ${c2x} ${node.y}, ${node.x} ${node.y}`;

                  const nodePalette = getNodeSemanticPalette(node);
                  const color = nodePalette.stroke;
                  const strokePaint = `url(#river-edge-grad-${node.id})`;

                  const condPct = Math.round(node.conditionalProb * 100);

                  // Show branch split % pill on major forks or when a chain is highlighted
                  const showSplitBadge =
                    condPct < 100 &&
                    (isActiveChainEdge ||
                      (highlightedRiverIds === null &&
                        (node.track !== "offramp" ||
                          node.overallProb >= 0.08)));

                  const midX = parent.x + dx * 0.48;
                  const midY = (startY + node.y) / 2;

                  return (
                    <g key={`edge-${node.id}`}>
                      {/* Outer glow for highlighted river */}
                      {isHighlighted && node.track !== "offramp" && (
                        <path
                          d={pathD}
                          fill="none"
                          stroke={color}
                          strokeWidth={strokeWidth + 7}
                          strokeLinecap="round"
                          opacity={isLightMode ? 0.16 : 0.12}
                        />
                      )}

                      {/* Main weighted probability river branch */}
                      <path
                        d={pathD}
                        fill="none"
                        stroke={strokePaint}
                        strokeWidth={strokeWidth}
                        strokeLinecap="round"
                        opacity={
                          isHighlighted
                            ? node.track === "offramp"
                              ? 0.58
                              : 0.92
                            : 0.11
                        }
                        className="transition-all duration-300"
                      />

                      {/* Subtle animated flow pulse when a specific path/outcome is active */}
                      {isActiveChainEdge && (
                        <path
                          d={pathD}
                          fill="none"
                          stroke={isLightMode ? "#ffffff" : "#fef3c7"}
                          strokeWidth={Math.max(1.5, strokeWidth * 0.28)}
                          strokeLinecap="round"
                          opacity={0.55}
                          className="fg-river-flow-pulse pointer-events-none"
                        />
                      )}

                      {/* Conditional Split Badge along the branch */}
                      {showSplitBadge && (
                        <g transform={`translate(${midX}, ${midY})`}>
                          <rect
                            x={-18}
                            y={-8}
                            width={36}
                            height={16}
                            rx={4.5}
                            fill={isLightMode ? "#ffffff" : "#070b12"}
                            stroke={color}
                            strokeWidth={1}
                            opacity={node.track === "offramp" ? 0.82 : 0.95}
                          />
                          <text
                            x={0}
                            y={3}
                            textAnchor="middle"
                            fill={isLightMode ? "#0f172a" : "#e2e8f0"}
                            fontSize={node.track === "offramp" ? 8.5 : 9.5}
                            fontWeight={700}
                            fontFamily="monospace"
                          >
                            {condPct}%
                          </text>
                        </g>
                      )}
                    </g>
                  );
                })}

                {/* 2. Render Sleek Junction Nodes & Non-Overlapping 2-Tier Labels */}
                {computedRiverNodes.map((node) => {
                  const isHighlighted =
                    highlightedRiverIds === null ||
                    highlightedRiverIds.has(node.id);
                  const isSelected = selectedNodeId === node.canonicalNodeId;
                  const isHovered = hoveredRiverId === node.id;
                  const isPrevNode =
                    selectedNeighborhood?.prevNode?.id === node.id;
                  const isNextNode =
                    selectedNeighborhood?.nextNodes.some(
                      (nx) => nx.id === node.id
                    ) ?? false;
                  const layout = resolvedLabelPlacements.get(node.id);
                  if (!layout) return null;

                  const {
                    textAnchor,
                    anchorX,
                    titleLines,
                    titleFontSize,
                    subFontSize,
                    lineHeight,
                    titleFirstLineY,
                    metaY,
                    radius,
                    isForkHub,
                    isSideBranch,
                  } = layout;

                  const debateSummary = debateSummaryByCanonicalId.get(
                    node.canonicalNodeId
                  );

                  const overallPct = Math.round(node.overallProb * 100);
                  const condPct = Math.round(node.conditionalProb * 100);
                  const palette = getNodeSemanticPalette(node);

                  const roleTag = isSelected
                    ? "● SELECTED"
                    : isPrevNode
                    ? "← PREVIOUS"
                    : isNextNode
                    ? "NEXT →"
                    : (isHovered ||
                        !isSideBranch ||
                        node.isTerminalOutcome ||
                        activeScenarioSlug === "ai-2050") &&
                      debateSummary?.topHandle
                    ? `@${debateSummary.topHandle}${
                        debateSummary.topUpvotes
                          ? ` ▲${debateSummary.topUpvotes}`
                          : ""
                      }`
                    : null;

                  // Keep default labels visually clean: show verbose "(XX% split)" math only when clicked/hovered
                  const showDetailedSplitOnNode =
                    isSelected ||
                    isHovered ||
                    isPrevNode ||
                    isNextNode ||
                    (highlightedRiverIds !== null &&
                      highlightedRiverIds.has(node.id));

                  const probReadout =
                    showDetailedSplitOnNode && node.parentId && condPct < 100
                      ? `${overallPct}% (${condPct}% split)`
                      : `${overallPct}%`;

                  return (
                    <g
                      key={node.id}
                      data-river-node="true"
                      transform={`translate(${node.x}, ${node.y})`}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (
                          didDragMoveRef.current ||
                          touchStateRef.current.moved
                        ) {
                          return;
                        }
                        setSelectedNodeId((prev) =>
                          prev === node.canonicalNodeId
                            ? null
                            : node.canonicalNodeId
                        );
                      }}
                      onMouseEnter={() => setHoveredRiverId(node.id)}
                      onMouseLeave={() => setHoveredRiverId(null)}
                      className="cursor-pointer"
                      style={{
                        opacity: isHighlighted
                          ? isSideBranch && !showDetailedSplitOnNode
                            ? 0.85
                            : 1
                          : 0.16,
                        transition: "opacity 180ms ease",
                      }}
                    >
                      {/* Hub pulse glow */}
                      {isForkHub && (
                        <circle cx={0} cy={0} r={34} fill="url(#hubGlow)" />
                      )}

                      {/* Terminal Major Outcome halo & Worse-Outcome Warning Ring */}
                      {node.isTerminalOutcome && !isSideBranch && (
                        <>
                          <circle
                            cx={0}
                            cy={0}
                            r={radius + 8}
                            fill={palette.nodeFill}
                            opacity={palette.isWorseOutcome ? 0.24 : 0.18}
                          />
                          {palette.isWorseOutcome && (
                            <circle
                              cx={0}
                              cy={0}
                              r={radius + 4.5}
                              fill="none"
                              stroke={palette.stroke}
                              strokeWidth={1.5}
                              strokeDasharray="3 2.5"
                              opacity={0.85}
                            />
                          )}
                        </>
                      )}

                      {/* Selection or Prev/Next ring */}
                      {(isSelected || isPrevNode || isNextNode) && (
                        <circle
                          cx={0}
                          cy={0}
                          r={radius + 6}
                          fill="none"
                          stroke={
                            isSelected
                              ? isLightMode
                                ? "#0f172a"
                                : "#ffffff"
                              : palette.stroke
                          }
                          strokeWidth={isSelected ? 2.8 : 1.8}
                          strokeDasharray={isSelected ? undefined : "3 3"}
                        />
                      )}

                      {/* Sleek Junction Circle on the River */}
                      <circle
                        cx={0}
                        cy={0}
                        r={radius}
                        fill={isLightMode ? "#ffffff" : "#090d16"}
                        stroke={palette.nodeFill}
                        strokeWidth={isForkHub ? 4 : isSideBranch ? 2.2 : 3}
                      />
                      <circle
                        cx={0}
                        cy={0}
                        r={Math.max(2, radius - (isSideBranch ? 3 : 4))}
                        fill={palette.nodeFill}
                      />

                      {/* Collision-Solved 2-Tier Label (Tier 1: Title, Tier 2: Unified Probability + Forum Voice) */}
                      <g>
                        {/* Tier 1: Node Short Name */}
                        <text
                          x={anchorX}
                          y={titleFirstLineY}
                          textAnchor={textAnchor}
                          fill={
                            isSideBranch
                              ? isLightMode
                                ? "#475569"
                                : "#cbd5e1"
                              : isLightMode
                              ? "#0f172a"
                              : "#ffffff"
                          }
                          fontSize={titleFontSize}
                          fontWeight={
                            isForkHub || isSelected
                              ? 800
                              : isSideBranch
                              ? 600
                              : 700
                          }
                          paintOrder="stroke"
                          stroke={isLightMode ? "#f8f6f0" : "#070b12"}
                          strokeWidth={isSideBranch ? 3.2 : 4}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          {titleLines.map((line, lIdx) => (
                            <tspan
                              key={lIdx}
                              x={anchorX}
                              dy={lIdx === 0 ? 0 : lineHeight}
                            >
                              {line}
                            </tspan>
                          ))}
                        </text>

                        {/* Tier 2: Unified Probability + Forum Handle Badge on a Single Compact Line */}
                        <text
                          x={anchorX}
                          y={metaY}
                          textAnchor={textAnchor}
                          fontSize={subFontSize}
                          fontWeight={700}
                          fontFamily="monospace"
                          paintOrder="stroke"
                          stroke={isLightMode ? "#f8f6f0" : "#070b12"}
                          strokeWidth={3.2}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <tspan fill={palette.text}>{probReadout}</tspan>
                          {roleTag && (
                            <tspan
                              fill={
                                isSelected
                                  ? isLightMode
                                    ? "#b45309"
                                    : "#fbbf24"
                                  : isLightMode
                                  ? "#475569"
                                  : "#94a3b8"
                              }
                              fontSize={Math.max(7.8, subFontSize - 0.8)}
                              fontWeight={600}
                            >
                              {` · ${roleTag}`}
                            </tspan>
                          )}
                        </text>

                        {/* Inline Interactive +Expand / -Collapse Sub-Tree Badge directly on the 5 Primary AI 2050 Worlds */}
                        {activeScenarioSlug === "ai-2050" &&
                          ai2050DepthMode === "simple" &&
                          node.expandableWorldId && (
                            <g
                              role="button"
                              tabIndex={0}
                              aria-label={
                                expandedAI2050Worlds.has(node.expandableWorldId)
                                  ? `Collapse ${node.shortName} sub-tree`
                                  : `Expand ${node.shortName} sub-tree`
                              }
                              transform={`translate(${
                                textAnchor === "start" ? anchorX + 36 : 0
                              }, ${
                                layout.placement === "top"
                                  ? radius + 16
                                  : metaY + 14
                              })`}
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleExpandAI2050World(
                                  node.expandableWorldId!
                                );
                              }}
                              className="cursor-pointer"
                            >
                              <rect
                                x={-38}
                                y={-8.5}
                                width={76}
                                height={17}
                                rx={8.5}
                                fill={
                                  expandedAI2050Worlds.has(
                                    node.expandableWorldId
                                  )
                                    ? palette.stroke
                                    : isLightMode
                                    ? "#ffffff"
                                    : "#0f172a"
                                }
                                stroke={palette.stroke}
                                strokeWidth={1.3}
                              />
                              <text
                                x={0}
                                y={3}
                                textAnchor="middle"
                                fill={
                                  expandedAI2050Worlds.has(
                                    node.expandableWorldId
                                  )
                                    ? "#090d16"
                                    : palette.text
                                }
                                fontSize={8.5}
                                fontWeight={800}
                                fontFamily="monospace"
                              >
                                {expandedAI2050Worlds.has(
                                  node.expandableWorldId
                                )
                                  ? "− Collapse"
                                  : "+ Sub-Tree"}
                              </text>
                            </g>
                          )}
                      </g>
                    </g>
                  );
                })}
              </g>
            </svg>

            {/* Bottom-Left Zoom Controls & Mobile Stage Stepper */}
            <div className="pointer-events-auto absolute bottom-2.5 left-2.5 sm:bottom-3 sm:left-3 z-10 flex flex-wrap items-center gap-1.5 sm:gap-2">
              <div className="flex items-center rounded-lg border border-slate-800 bg-slate-950/90 p-1 shadow-lg backdrop-blur-md">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    zoomAtPoint(0.78, 0.5, 0.5);
                  }}
                  className="p-1.5 text-slate-300 hover:text-white"
                  title="Zoom In Diagram"
                  aria-label="Zoom in diagram"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
                <span className="px-1.5 text-[11px] font-mono font-semibold text-amber-400 tabular-nums">
                  {zoomPercentage}%
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    zoomAtPoint(1.28, 0.5, 0.5);
                  }}
                  className="p-1.5 text-slate-300 hover:text-white"
                  title="Zoom Out Diagram"
                  aria-label="Zoom out diagram"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setMobileStageIndex(null);
                    animateCameraTo(activeFullViewBox);
                  }}
                  className="px-2 py-1 text-[11px] font-mono text-slate-400 hover:text-white"
                >
                  <span className="hidden sm:inline">Reset View</span>
                  <span className="sm:hidden">Fit</span>
                </button>
              </div>

              {/* Mobile Stage-by-Stage Timeline Stepper */}
              <div className="flex md:hidden items-center rounded-lg border border-slate-800 bg-slate-950/90 p-0.5 text-[11px] font-semibold text-slate-200 shadow-lg backdrop-blur-md">
                <button
                  type="button"
                  aria-label="Previous timeline stage"
                  onClick={(e) => {
                    e.stopPropagation();
                    stepMobileStage(-1);
                  }}
                  className="inline-flex min-h-[28px] min-w-[28px] items-center justify-center rounded px-1.5 hover:bg-slate-800"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <span className="px-1.5 text-[10px] font-mono font-bold text-amber-300 whitespace-nowrap">
                  {mobileStageIndex !== null
                    ? activeTimelineCols[mobileStageIndex]?.year
                    : "Stages"}
                </span>
                <button
                  type="button"
                  aria-label="Next timeline stage"
                  onClick={(e) => {
                    e.stopPropagation();
                    stepMobileStage(1);
                  }}
                  className="inline-flex min-h-[28px] min-w-[28px] items-center justify-center rounded px-1.5 hover:bg-slate-800"
                >
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Prominent Bottom-Right Floating Full Screen Toggle & Scroll-to-Node-Studio Pill */}
            <div
              data-outcomes-panel="true"
              onClick={(e) => e.stopPropagation()}
              className="pointer-events-auto absolute bottom-2.5 right-2.5 sm:bottom-3 sm:right-3 z-20 flex flex-wrap items-center justify-end gap-1.5 sm:gap-2"
            >
              {!isRiverFullScreen && selectedCanonicalNode && (
                <button
                  type="button"
                  onClick={() =>
                    document
                      .getElementById("river-node-studio")
                      ?.scrollIntoView({ behavior: "smooth" })
                  }
                  className="inline-flex min-h-[34px] sm:min-h-[36px] items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950/95 hover:bg-slate-900 px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-bold text-amber-300 shadow-lg backdrop-blur-md transition-colors"
                >
                  <ArrowDown className="h-3.5 w-3.5 shrink-0 text-amber-400" aria-hidden="true" />
                  <span className="max-w-[140px] sm:max-w-none truncate">
                    Splits &amp; Audit:{" "}
                    <strong>
                      {selectedRiverNodeForDrawer?.shortName ||
                        selectedCanonicalNode.title}
                    </strong>
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setIsRiverFullScreen((prev) => !prev)}
                className="inline-flex min-h-[34px] sm:min-h-[36px] items-center gap-1.5 sm:gap-2 rounded-xl border border-indigo-400/90 bg-indigo-600 hover:bg-indigo-500 px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-extrabold text-white keep-white shadow-xl shadow-indigo-950/50 transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
              >
                {isRiverFullScreen ? (
                  <>
                    <Minimize2 className="h-4 w-4" aria-hidden="true" />
                    <span>
                      Exit Full Screen
                      <span className="hidden sm:inline"> (Esc)</span>
                    </span>
                  </>
                ) : (
                  <>
                    <Maximize2 className="h-4 w-4" aria-hidden="true" />
                    <span className="sm:hidden">Horizontal Full Screen</span>
                    <span className="hidden sm:inline">Full Screen View</span>
                  </>
                )}
              </button>
            </div>
          </div>
        ) : (
          /* Table View (When toggled) */
          <div className="w-full p-3 sm:p-6 select-text">
            <div className="mx-auto max-w-5xl overflow-x-auto fg-no-scrollbar rounded-2xl border border-slate-800 bg-slate-900/50 p-3 sm:p-4">
              <table className="w-full min-w-[600px] text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-mono uppercase">
                    <th className="py-2.5 px-3">Date / Stage</th>
                    <th className="py-2.5 px-3">Branch Milestone</th>
                    <th className="py-2.5 px-3">Chance Given Parent</th>
                    <th className="py-2.5 px-3">Overall Probability</th>
                    <th className="py-2.5 px-3">Top Cited Forum Voice</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {computedRiverNodes.map((n) => {
                    const ds = debateSummaryByCanonicalId.get(
                      n.canonicalNodeId
                    );
                    return (
                      <tr
                        key={n.id}
                        onClick={() => setSelectedNodeId(n.canonicalNodeId)}
                        className="cursor-pointer hover:bg-slate-800/50"
                      >
                        <td className="py-2.5 px-3 font-mono text-slate-400">
                          {n.dateTag}
                        </td>
                        <td className="py-2.5 px-3 font-bold text-white">
                          {n.shortName}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-sky-300 tabular-nums">
                          {(n.conditionalProb * 100).toFixed(1)}%
                        </td>
                        <td className="py-2.5 px-3 font-mono font-bold text-amber-400 tabular-nums">
                          {(n.overallProb * 100).toFixed(1)}%
                        </td>
                        <td className="py-2.5 px-3 font-mono text-slate-300">
                          {ds?.topHandle ? (
                            <span className="inline-flex items-center gap-1.5">
                              <span className="text-sky-300 font-semibold">
                                @{ds.topHandle}
                              </span>
                              {ds.topPlatform && (
                                <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-400">
                                  {ds.topPlatform}
                                </span>
                              )}
                              {ds.topUpvotes !== null && (
                                <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] text-emerald-300 font-bold tabular-nums">
                                  ▲ {ds.topUpvotes}
                                </span>
                              )}
                            </span>
                          ) : (
                            <span className="text-slate-500">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Bottom Section (Under the Graph): Node Branch Splits & Audit Studio */}
        {!isRiverFullScreen && selectedCanonicalNode && (
          <section
            id="river-node-studio"
            aria-label="Selected Branch Node Splits and Audit Studio"
            className="w-full border-t border-slate-800 bg-slate-950 select-text"
          >
            <div className="mx-auto max-w-[1600px] p-4 sm:p-6 space-y-4">
              {/* Top Helper Bar to jump back up to the diagram or close selection */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/90 px-4 py-2.5 text-xs">
                <span className="font-bold text-amber-300">
                  Selected Branch Node:{" "}
                  <span className="text-white">
                    {selectedRiverNodeForDrawer?.shortName ||
                      selectedCanonicalNode.title}
                  </span>
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      window.scrollTo({ top: 0, behavior: "smooth" })
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 px-2.5 py-1 text-[11px] font-semibold text-slate-200"
                  >
                    <ArrowUp className="h-3 w-3 text-amber-400" aria-hidden="true" />
                    <span>Back to Graph</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedNodeId(null)}
                    className="rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 px-2.5 py-1 text-[11px] font-semibold text-slate-300"
                  >
                    Close Selection
                  </button>
                </div>
              </div>

              {/* Interactive Branch Split Slider Card */}
              {selectedRiverNodeForDrawer &&
                selectedRiverNodeForDrawer.parentId && (
                  <div className="rounded-2xl border border-amber-500/30 bg-amber-950/20 p-4 sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2">
                      <span className="flex items-center gap-1.5 font-bold text-amber-300">
                        <Sliders className="h-4 w-4" aria-hidden="true" />
                        Adjust Branch Split (Given Parent Node):
                      </span>
                      <span className="font-mono font-bold text-white">
                        {Math.round(
                          selectedRiverNodeForDrawer.conditionalProb * 100
                        )}
                        % split →{" "}
                        <strong className="text-amber-400">
                          {(
                            selectedRiverNodeForDrawer.overallProb * 100
                          ).toFixed(1)}
                          % overall
                        </strong>
                      </span>
                    </div>
                    <input
                      type="range"
                      min={2}
                      max={96}
                      value={Math.round(
                        selectedRiverNodeForDrawer.conditionalProb * 100
                      )}
                      onChange={(e) =>
                        handleSetBranchConditional(
                          selectedRiverNodeForDrawer.id,
                          Number(e.target.value) / 100
                        )
                      }
                      className="w-full accent-amber-400"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2 mt-2">
                      <span className="text-[11px] text-slate-400">
                        Sibling branches auto-rebalance to 100%.
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          forecasterState.openAgentStudio({
                            forkActor:
                              forecasterState.activeLensMode ===
                              "individual_actor"
                                ? forecasterState.selectedActor
                                : null,
                            scope: "branch",
                            branchNodeId:
                              selectedRiverNodeForDrawer.parentId ||
                              selectedRiverNodeForDrawer.id,
                          })
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-cyan-500/30 text-[11px] font-mono text-cyan-300 shrink-0"
                      >
                        <GitBranch className="h-3 w-3" aria-hidden="true" />
                        Copy Branch Prompt
                      </button>
                    </div>
                    {forecasterState.activeLensMode === "individual_actor" &&
                      forecasterState.varianceReport?.byNodeId[
                        selectedRiverNodeForDrawer.id
                      ]?.rationale && (
                        <div className="mt-3 rounded-xl bg-slate-900/90 border border-violet-500/30 p-3 text-xs text-slate-200 space-y-1">
                          <div className="flex items-center justify-between text-[11px] font-mono text-violet-300">
                            <span>
                              @{forecasterState.selectedActor?.handle} Rationale:
                            </span>
                            <span>
                              {forecasterState.varianceReport.byNodeId[
                                selectedRiverNodeForDrawer.id
                              ].signedDelta > 0
                                ? "+"
                                : ""}
                              {(
                                forecasterState.varianceReport.byNodeId[
                                  selectedRiverNodeForDrawer.id
                                ].signedDelta * 100
                              ).toFixed(1)}
                              % vs Crowd
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-300 leading-relaxed">
                            {
                              forecasterState.varianceReport.byNodeId[
                                selectedRiverNodeForDrawer.id
                              ].rationale
                            }
                          </p>
                        </div>
                      )}
                  </div>
                )}

              <div className="rounded-2xl border border-slate-800 bg-slate-900/40 overflow-clip">
                <NodeAuditPanel
                  key={selectedCanonicalNode.id}
                  node={selectedCanonicalNode}
                  propagation={
                    propagation.results[selectedCanonicalNode.id] || null
                  }
                  lensPriors={
                    lensPriorsByNode[selectedCanonicalNode.id] || {
                      original: null,
                      my_forecasts: 0.5,
                      ai_claude: 0.5,
                      ai_gpt: 0.5,
                      ai_gemini: 0.5,
                      community: 0.5,
                      demo_hypothesis: 0.5,
                    }
                  }
                  evidence={nodeSources.filter(
                    (ns) => ns.nodeId === selectedCanonicalNode.id
                  )}
                  argumentsList={argumentsList.filter(
                    (a) => a.nodeId === selectedCanonicalNode.id
                  )}
                  comments={comments.filter(
                    (c) => c.nodeId === selectedCanonicalNode.id
                  )}
                  forecasts={forecastEvents.filter(
                    (fe) => fe.nodeId === selectedCanonicalNode.id
                  )}
                  incomingEdges={edges.filter(
                    (e) => e.targetNodeId === selectedCanonicalNode.id
                  )}
                  outgoingEdges={edges.filter(
                    (e) => e.sourceNodeId === selectedCanonicalNode.id
                  )}
                  downstreamImpacts={selectedNodeDownstreamImpacts}
                  onSelectNode={(id) => setSelectedNodeId(id)}
                  onClose={() => setSelectedNodeId(null)}
                />
              </div>
            </div>
          </section>
        )}
      </div>
        </div>
      )}
    </div>
  );
}
