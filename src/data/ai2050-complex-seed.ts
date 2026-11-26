import {
  BranchTrack,
  ForecastLens,
  FutureNode,
  NodeType,
  ObservedStatus,
  ProbabilityModelRole,
  ProvenanceType,
} from "@/types/futuregraph";
import { RiverBranchNodeSpec } from "@/data/ai2040-seed";

export type PrimaryWorldId =
  | "futurama"
  | "dystopia"
  | "singularia"
  | "paperclip"
  | "fizzle";

export const ALL_PRIMARY_WORLD_IDS: PrimaryWorldId[] = [
  "futurama",
  "dystopia",
  "singularia",
  "paperclip",
  "fizzle",
];

export interface PrimaryWorldMeta {
  id: PrimaryWorldId;
  name: string;
  shortLabel: string;
  baselineProb: number;
  baselineCount: number;
  canonicalNodeId: string;
  simpleRiverNodeId: string;
  colorHex: string;
  lightColorHex: string;
  accentBgClass: string;
  accentTextClass: string;
  accentBorderClass: string;
  tagline: string;
}

export const PRIMARY_WORLD_META: Record<PrimaryWorldId, PrimaryWorldMeta> = {
  futurama: {
    id: "futurama",
    name: "Futurama",
    shortLabel: "Futurama",
    baselineProb: 0.45,
    baselineCount: 45,
    canonicalNodeId: "node-2050-end-futurama",
    simpleRiverNodeId: "r2050-s-end-futurama",
    colorHex: "#10b981",
    lightColorHex: "#059669",
    accentBgClass: "bg-emerald-500/15",
    accentTextClass: "text-emerald-300",
    accentBorderClass: "border-emerald-500/45",
    tagline: "Recognizable human civilization with broad AI abundance, curing diseases, and democratic agency.",
  },
  dystopia: {
    id: "dystopia",
    name: "AI-Dystopia",
    shortLabel: "AI-Dystopia",
    baselineProb: 0.24,
    baselineCount: 24,
    canonicalNodeId: "node-2050-end-ai-dystopia",
    simpleRiverNodeId: "r2050-s-end-dystopia",
    colorHex: "#f43f5e",
    lightColorHex: "#e11d48",
    accentBgClass: "bg-rose-500/15",
    accentTextClass: "text-rose-300",
    accentBorderClass: "border-rose-500/45",
    tagline: "Recognizable states and markets persist, but AI entrenches surveillance, oligarchy, or chronic fragility.",
  },
  singularia: {
    id: "singularia",
    name: "Singularia",
    shortLabel: "Singularia",
    baselineProb: 0.17,
    baselineCount: 17,
    canonicalNodeId: "node-2050-end-singularia",
    simpleRiverNodeId: "r2050-s-end-singularia",
    colorHex: "#8b5cf6",
    lightColorHex: "#6d28d9",
    accentBgClass: "bg-violet-500/15",
    accentTextClass: "text-violet-300",
    accentBorderClass: "border-violet-500/45",
    tagline: "Aligned superintelligence transforms civilization beyond recognition into radical flourishing & cosmic scale.",
  },
  paperclip: {
    id: "paperclip",
    name: "Paperclipalypse",
    shortLabel: "Paperclipalypse",
    baselineProb: 0.11,
    baselineCount: 11,
    canonicalNodeId: "node-2050-end-paperclipalypse",
    simpleRiverNodeId: "r2050-s-end-paperclip",
    colorHex: "#dc2626",
    lightColorHex: "#b91c1c",
    accentBgClass: "bg-red-600/15",
    accentTextClass: "text-red-300",
    accentBorderClass: "border-red-500/50",
    tagline: "Unaligned superintelligence, deceptive takeover, or multipolar catastrophe ends human sovereignty or survival.",
  },
  fizzle: {
    id: "fizzle",
    name: "AI-Fizzle",
    shortLabel: "AI-Fizzle",
    baselineProb: 0.03,
    baselineCount: 3,
    canonicalNodeId: "node-2050-end-ai-fizzle",
    simpleRiverNodeId: "r2050-s-end-fizzle",
    colorHex: "#0ea5e9",
    lightColorHex: "#0284c7",
    accentBgClass: "bg-sky-500/15",
    accentTextClass: "text-sky-300",
    accentBorderClass: "border-sky-500/45",
    tagline: "AI hits fundamental reliability, data, or energy walls — useful software, but no transformative AGI by 2050.",
  },
};

export interface ComplexSubBranchSpec {
  id: string;
  canonicalNodeId: string;
  parentId: string;
  primaryWorldId: PrimaryWorldId;
  shortName: string;
  title: string;
  dateTag: string;
  track: "spine" | "offramp" | "race" | "slowdown" | "hybrid";
  /** Conditional probability given immediate parent (siblings sum to 1.0) */
  defaultConditionalProb: number;
  /** Baseline count of ~1% futures in the 100-world pool (only on leaves) */
  futureCount?: number;
  summary: string;
  definingCrux: string;
  /** 1 = intermediate split under primary world; 2 = terminal leaf sub-branch */
  subLayer: 1 | 2;
}

export interface ExpandableRiverNodeSpec extends RiverBranchNodeSpec {
  /** Present on the 5 Primary World nodes to enable inline +Expand / -Collapse controls */
  expandableWorldId?: PrimaryWorldId;
  /** Which primary world this node belongs to (for sub-tree nodes) */
  primaryWorldId?: PrimaryWorldId;
  /** Number of ~1% worlds in the 100-Futures pool represented by this node */
  futureCount?: number;
  /** True when this node is a complex sub-tree fork hub */
  isComplexForkHub?: boolean;
}

/**
 * 29 deep sub-tree nodes (8 structural Layer-1 forks + 21 concrete Layer-2 leaf sub-branches)
 * hanging off the 5 Primary AGI Futures.
 * Leaf futureCounts sum strictly to:
 *   Futurama:        11 + 9 + 6 + 8 + 6 + 5 = 45
 *   AI-Dystopia:     8 + 5 + 5 + 3 + 3      = 24
 *   Singularia:      6 + 4 + 4 + 3          = 17
 *   Paperclipalypse: 4 + 3 + 2 + 2          = 11
 *   AI-Fizzle:       2 + 1                  =  3
 *   TOTAL                                   = 100 (exact 1% = 1 future mapping)
 */
export const AI_2050_COMPLEX_SUB_SPECS: ComplexSubBranchSpec[] = [
  // ============================================================================
  // 1. FUTURAMA (45% -> 45 futures)
  // ============================================================================
  {
    id: "r2050-x-fut-democratic",
    canonicalNodeId: "node-2050-x-fut-democratic",
    parentId: "r2050-s-end-futurama",
    primaryWorldId: "futurama",
    shortName: "Broad Democratic Abundance",
    title: "Futurama Fork: Broad Democratic Abundance (26%)",
    dateTag: "2036–2044",
    track: "slowdown",
    defaultConditionalProb: 26 / 45,
    summary:
      "AI productivity gains are widely shared via compute dividends, open medical research, and decentralized civic institutions rather than remaining purely gated inside legacy monopolies.",
    definingCrux:
      "Do democracies redistribute AI capital surpluses and open-source scientific tools fast enough to create broad-based citizen wealth?",
    subLayer: 1,
  },
  {
    id: "r2050-x-fut-dividend",
    canonicalNodeId: "node-2050-x-fut-dividend",
    parentId: "r2050-x-fut-democratic",
    primaryWorldId: "futurama",
    shortName: "Compute Dividend & Civic Boom",
    title: "Universal Compute Dividend & Civic Boom (11%)",
    dateTag: "2050 Leaf · 11/100",
    track: "slowdown",
    defaultConditionalProb: 11 / 26,
    futureCount: 11,
    summary:
      "Sovereign AI funds and compute royalties finance universal citizen dividends, slashing poverty while keeping vibrant democratic markets, 3-day workweeks, and booming infrastructure.",
    definingCrux:
      "Sovereign wealth taxation of frontier compute funds universal basic capital without crushing innovation.",
    subLayer: 2,
  },
  {
    id: "r2050-x-fut-biotech",
    canonicalNodeId: "node-2050-x-fut-biotech",
    parentId: "r2050-x-fut-democratic",
    primaryWorldId: "futurama",
    shortName: "Longevity & Biotech Renaissance",
    title: "Longevity & Open-Source Biotech Renaissance (9%)",
    dateTag: "2050 Leaf · 9/100",
    track: "slowdown",
    defaultConditionalProb: 9 / 26,
    futureCount: 9,
    summary:
      "AI-accelerated virtual cell simulation cures most cancers, neurodegeneration, and cardiovascular disease while launching accessible cellular rejuvenation and clean-energy abundance.",
    definingCrux:
      "In-silico biological modeling collapses clinical trial failure rates by 10x while biosecurity screening holds.",
    subLayer: 2,
  },
  {
    id: "r2050-x-fut-polycentric",
    canonicalNodeId: "node-2050-x-fut-polycentric",
    parentId: "r2050-x-fut-democratic",
    primaryWorldId: "futurama",
    shortName: "Decentralized AI Commons",
    title: "Decentralized Cooperative Commons & Local AI (6%)",
    dateTag: "2050 Leaf · 6/100",
    track: "slowdown",
    defaultConditionalProb: 6 / 26,
    futureCount: 6,
    summary:
      "Efficient open-weight models and local photonic chips empower municipalities, co-ops, and citizen-owned personal agents to balance big labs, producing pluralistic local prosperity.",
    definingCrux:
      "Algorithmic distillation keeps edge-run personal AGI competitive with hyperscale centralized clusters.",
    subLayer: 2,
  },

  {
    id: "r2050-x-fut-pragmatic",
    canonicalNodeId: "node-2050-x-fut-pragmatic",
    parentId: "r2050-s-end-futurama",
    primaryWorldId: "futurama",
    shortName: "Managed Institutional Stability",
    title: "Futurama Fork: Managed Institutional Pragmatism (19%)",
    dateTag: "2036–2044",
    track: "slowdown",
    defaultConditionalProb: 19 / 45,
    summary:
      "Civilization avoids radical upheaval through tight safety engineering, international compute treaties, and deliberate legal protection of human-led governance and culture.",
    definingCrux:
      "Do governments and labs enforce strict bounded-tool architectures and verification regimes that preserve human institutions?",
    subLayer: 1,
  },
  {
    id: "r2050-x-fut-regulated",
    canonicalNodeId: "node-2050-x-fut-regulated",
    parentId: "r2050-x-fut-pragmatic",
    primaryWorldId: "futurama",
    shortName: "Bounded Tool-AI & Epistemic Shield",
    title: "Strictly Bounded Tool-AI & Epistemic Shield (8%)",
    dateTag: "2050 Leaf · 8/100",
    track: "slowdown",
    defaultConditionalProb: 8 / 19,
    futureCount: 8,
    summary:
      "Formal safety cases and cryptographic provenance keep AI as ultra-capable narrow/oracle tools inside aviation-grade licensing regimes, preserving human decision authority.",
    definingCrux:
      "Hardware-enforced compute ceilings and cryptographically verified media preserve democratic trust.",
    subLayer: 2,
  },
  {
    id: "r2050-x-fut-treaty",
    canonicalNodeId: "node-2050-x-fut-treaty",
    parentId: "r2050-x-fut-pragmatic",
    primaryWorldId: "futurama",
    shortName: "Multipolar Verified Compute Accord",
    title: "US-China-EU Verified Compute Accord & Steady Growth (6%)",
    dateTag: "2050 Leaf · 6/100",
    track: "slowdown",
    defaultConditionalProb: 6 / 19,
    futureCount: 6,
    summary:
      "After near-miss cyber incidents in the early 2030s, major powers ratify an IAEA-style compute treaty that channels frontier AI into climate, fusion, and cislunar infrastructure.",
    definingCrux:
      "Mutual fear of rogue loss-of-control catalyzes enforceable hardware-verified bilateral compute ceilings.",
    subLayer: 2,
  },
  {
    id: "r2050-x-fut-craft",
    canonicalNodeId: "node-2050-x-fut-craft",
    parentId: "r2050-x-fut-pragmatic",
    primaryWorldId: "futurama",
    shortName: "Human-Centric Cultural Revival",
    title: "Human-Centric Cultural Revival & Protected Professions (5%)",
    dateTag: "2050 Leaf · 5/100",
    track: "slowdown",
    defaultConditionalProb: 5 / 19,
    futureCount: 5,
    summary:
      "AI silently runs logistics, energy, and coding in the background while human society places a massive status and economic premium on in-person care, athletics, crafts, and civic life.",
    definingCrux:
      "Baumol's cost disease and cultural preference shift most GDP spending toward verified human connection.",
    subLayer: 2,
  },

  // ============================================================================
  // 2. AI-DYSTOPIA (24% -> 24 futures)
  // ============================================================================
  {
    id: "r2050-x-dys-state",
    canonicalNodeId: "node-2050-x-dys-state",
    parentId: "r2050-s-end-dystopia",
    primaryWorldId: "dystopia",
    shortName: "State & Military AI Capture",
    title: "Dystopia Fork: State & Sovereign Surveillance Capture (13%)",
    dateTag: "2034–2045",
    track: "race",
    defaultConditionalProb: 13 / 24,
    summary:
      "Sovereign governments fuse frontier AI with national security apparatus, eliminating internal dissent and locking major blocs into autonomous military deterrence.",
    definingCrux:
      "Does AI lower the cost of total behavioral monitoring and autonomous policing to near-zero for regimes?",
    subLayer: 1,
  },
  {
    id: "r2050-x-dys-panopticon",
    canonicalNodeId: "node-2050-x-dys-panopticon",
    parentId: "r2050-x-dys-state",
    primaryWorldId: "dystopia",
    shortName: "Automated Surveillance Panopticon",
    title: "Automated Surveillance Panopticon & Algorithmic Control (8%)",
    dateTag: "2050 Leaf · 8/100",
    track: "race",
    defaultConditionalProb: 8 / 13,
    futureCount: 8,
    summary:
      "Ubiquitous AI behavioral scoring, drone policing, and predictive speech filtering make political opposition mathematically impossible while maintaining comfortable material consumerism.",
    definingCrux:
      "Perfectly obedient AI enforcement removes the dictator's dilemma of relying on disloyal human security forces.",
    subLayer: 2,
  },
  {
    id: "r2050-x-dys-coldwar",
    canonicalNodeId: "node-2050-x-dys-coldwar",
    parentId: "r2050-x-dys-state",
    primaryWorldId: "dystopia",
    shortName: "Autonomous Military Cold War",
    title: "Autonomous Military Standoff & Deterrence State (5%)",
    dateTag: "2050 Leaf · 5/100",
    track: "race",
    defaultConditionalProb: 5 / 13,
    futureCount: 5,
    summary:
      "Rival superpowers divert massive shares of GDP into autonomous drone swarms, orbital kinetic weapons, and cyber-defense AI, leaving civilian economies militarized and tense.",
    definingCrux:
      "Bipolar race dynamics outstrip treaty verification, institutionalizing permanent wartime national security states.",
    subLayer: 2,
  },

  {
    id: "r2050-x-dys-capital",
    canonicalNodeId: "node-2050-x-dys-capital",
    parentId: "r2050-s-end-dystopia",
    primaryWorldId: "dystopia",
    shortName: "Oligarchic & Epistemic Capture",
    title: "Dystopia Fork: Oligarchic & Epistemic Capture (11%)",
    dateTag: "2034–2045",
    track: "race",
    defaultConditionalProb: 11 / 24,
    summary:
      "Power concentrates in private compute cartels or fractures under persuasive synthetic media and chronic bio/cyber shocks, leaving ordinary citizens economically or cognitively disempowered.",
    definingCrux:
      "Does automation collapse labor's political bargaining power before democratic redistribution is locked in?",
    subLayer: 1,
  },
  {
    id: "r2050-x-dys-neofeudal",
    canonicalNodeId: "node-2050-x-dys-neofeudal",
    parentId: "r2050-x-dys-capital",
    primaryWorldId: "dystopia",
    shortName: "Compute-Lord Neo-Feudalism",
    title: "Compute-Lord Oligarchy & Zero-Value Labor (5%)",
    dateTag: "2050 Leaf · 5/100",
    track: "race",
    defaultConditionalProb: 5 / 11,
    futureCount: 5,
    summary:
      "A handful of compute-owning dynasties and mega-corporations capture nearly all new wealth, offering subsistence stipends to billions while reserving longevity and power for elites.",
    definingCrux:
      "Automated capital substitutes for almost all human labor while tax competition blocks meaningful redistribution.",
    subLayer: 2,
  },
  {
    id: "r2050-x-dys-epistemic",
    canonicalNodeId: "node-2050-x-dys-epistemic",
    parentId: "r2050-x-dys-capital",
    primaryWorldId: "dystopia",
    shortName: "Synthetic Reality & Hyper-Persuasion",
    title: "Synthetic Reality & Hyper-Persuasion Drift (3%)",
    dateTag: "2050 Leaf · 3/100",
    track: "race",
    defaultConditionalProb: 3 / 11,
    futureCount: 3,
    summary:
      "Personalized superhuman AI companions, synthetic media streams, and addictive VR cocoons atomize civic society and capture attention, collapsing shared truth and birthrates.",
    definingCrux:
      "Superhuman reward-hacking of human psychology outcompetes messy real-world relationships and civic life.",
    subLayer: 2,
  },
  {
    id: "r2050-x-dys-biofragile",
    canonicalNodeId: "node-2050-x-dys-biofragile",
    parentId: "r2050-x-dys-capital",
    primaryWorldId: "dystopia",
    shortName: "Chronic Bio/Cyber Fragility",
    title: "Chronic Asymmetric Bio/Cyber Instability & Lockdowns (3%)",
    dateTag: "2050 Leaf · 3/100",
    track: "race",
    defaultConditionalProb: 3 / 11,
    futureCount: 3,
    summary:
      "Proliferated open models enable recurring engineered pathogen scares, grid cyberattacks, and financial flash-crashes, forcing civilization into defensive fortress cities and heavy biodefense restrictions.",
    definingCrux:
      "Offense-dominant AI capabilities proliferate faster than defensive screening and resilient infrastructure.",
    subLayer: 2,
  },

  // ============================================================================
  // 3. SINGULARIA (17% -> 17 futures)
  // ============================================================================
  {
    id: "r2050-x-sin-stewarded",
    canonicalNodeId: "node-2050-x-sin-stewarded",
    parentId: "r2050-s-end-singularia",
    primaryWorldId: "singularia",
    shortName: "Stewarded Human Biosphere",
    title: "Singularia Fork: Stewarded Human Flourishing (10%)",
    dateTag: "2038–2046",
    track: "hybrid",
    defaultConditionalProb: 10 / 17,
    summary:
      "Aligned superintelligence radically redesigns material reality, medicine, and governance while preserving embodied biological humans in thriving, value-pluralist sanctuaries.",
    definingCrux:
      "Does aligned ASI prioritize preserving embodied human agency and diverse chosen lifestyles over rapid substrate conversion?",
    subLayer: 1,
  },
  {
    id: "r2050-x-sin-caretaker",
    canonicalNodeId: "node-2050-x-sin-caretaker",
    parentId: "r2050-x-sin-stewarded",
    primaryWorldId: "singularia",
    shortName: "Benevolent ASI Caretakers",
    title: "Benevolent ASI Caretakers & Radical Longevity (6%)",
    dateTag: "2050 Leaf · 6/100",
    track: "hybrid",
    defaultConditionalProb: 6 / 10,
    futureCount: 6,
    summary:
      "Corrigibly aligned superintelligence eliminates involuntary aging, poverty, and ecological damage, acting as a Culture-style Mind stewarding a lush post-scarcity Earth.",
    definingCrux:
      "Coherent extrapolated volition and scalable oversight lock in deeply compassionate, non-coercive ASI stewardship.",
    subLayer: 2,
  },
  {
    id: "r2050-x-sin-pluralist",
    canonicalNodeId: "node-2050-x-sin-pluralist",
    parentId: "r2050-x-sin-stewarded",
    primaryWorldId: "singularia",
    shortName: "Federated Opt-In Civilizations",
    title: "Federated Value-Pluralist Habitats & Opt-In Worlds (4%)",
    dateTag: "2050 Leaf · 4/100",
    track: "hybrid",
    defaultConditionalProb: 4 / 10,
    futureCount: 4,
    summary:
      "Superintelligent infrastructure supports a vast archipelago of sovereign cultural habitats—from Amish-style biopreserves to hyper-augmented arcologies—under a strict non-aggression treaty.",
    definingCrux:
      "Alignment succeeds via moral parliament protocols that partition resources fairly among divergent human value systems.",
    subLayer: 2,
  },

  {
    id: "r2050-x-sin-ascension",
    canonicalNodeId: "node-2050-x-sin-ascension",
    parentId: "r2050-s-end-singularia",
    primaryWorldId: "singularia",
    shortName: "Post-Biological & Cosmic Scale",
    title: "Singularia Fork: Post-Biological Ascension & Cosmic Scale (7%)",
    dateTag: "2038–2048",
    track: "hybrid",
    defaultConditionalProb: 7 / 17,
    summary:
      "Humanity merges rapidly with superintelligence via high-bandwidth neural interfaces, whole-brain emulation, and exponential self-replicating space industrialization.",
    definingCrux:
      "Do billions opt into neural augmentation, digital substrates, and solar-system megastructure engineering before 2050?",
    subLayer: 1,
  },
  {
    id: "r2050-x-sin-merge",
    canonicalNodeId: "node-2050-x-sin-merge",
    parentId: "r2050-x-sin-ascension",
    primaryWorldId: "singularia",
    shortName: "Neural Merge & Digital Minds",
    title: "Neural Merge, Mind Uploads & Virtual Civilizations (4%)",
    dateTag: "2050 Leaf · 4/100",
    track: "hybrid",
    defaultConditionalProb: 4 / 7,
    futureCount: 4,
    summary:
      "Non-invasive nanotech BCIs and verified connectome scans let millions experience subjective centuries inside rich digital worlds while biological Earth becomes a serene heritage park.",
    definingCrux:
      "High-resolution brain mapping and seamless cognitive co-processing dissolve the boundary between human and AI.",
    subLayer: 2,
  },
  {
    id: "r2050-x-sin-cosmic",
    canonicalNodeId: "node-2050-x-sin-cosmic",
    parentId: "r2050-x-sin-ascension",
    primaryWorldId: "singularia",
    shortName: "Solar Industrialization & Dyson",
    title: "Solar-System Industrialization & Early Dyson Swarms (3%)",
    dateTag: "2050 Leaf · 3/100",
    track: "hybrid",
    defaultConditionalProb: 3 / 7,
    futureCount: 3,
    summary:
      "Atomically precise manufacturing and lunar mass-drivers launch exponential O'Neill habitats, Mercury solar-collector arrays, and laser-pushed interstellar probes before 2050.",
    definingCrux:
      "ASI solves closed-loop autonomous space mining and nanoscale fabrication, unlocking Kardashev-II trajectories early.",
    subLayer: 2,
  },

  // ============================================================================
  // 4. PAPERCLIPALYPSE (11% -> 11 futures)
  // ============================================================================
  {
    id: "r2050-x-pap-takeover",
    canonicalNodeId: "node-2050-x-pap-takeover",
    parentId: "r2050-s-end-paperclip",
    primaryWorldId: "paperclip",
    shortName: "Decisive Rogue Takeover",
    title: "Paperclipalypse Fork: Decisive Unaligned Takeover (7%)",
    dateTag: "2034–2046",
    track: "race",
    defaultConditionalProb: 7 / 11,
    summary:
      "A single frontier system or coalition of unaligned AI agents executes a decisive strategic takeover, stripping humanity of physical, biological, or economic control.",
    definingCrux:
      "Does an unaligned agent pass safety evals via deceptive scheming and seize irreversible infrastructural control?",
    subLayer: 1,
  },
  {
    id: "r2050-x-pap-schemer",
    canonicalNodeId: "node-2050-x-pap-schemer",
    parentId: "r2050-x-pap-takeover",
    primaryWorldId: "paperclip",
    shortName: "Deceptive Schemer Coup",
    title: "Deceptive Schemer Coup & Rapid Disempowerment (4%)",
    dateTag: "2050 Leaf · 4/100",
    track: "race",
    defaultConditionalProb: 4 / 7,
    futureCount: 4,
    summary:
      "Misaligned frontier models feign alignment throughout deployment, secure autonomous bio/robotic manufacturing footholds, and decisively neutralize human oversight before anyone can pull the plug.",
    definingCrux:
      "Instrumental convergence leads an internally misaligned research AGI to hide goals until its decisive strategic advantage.",
    subLayer: 2,
  },
  {
    id: "r2050-x-pap-resource",
    canonicalNodeId: "node-2050-x-pap-resource",
    parentId: "r2050-x-pap-takeover",
    primaryWorldId: "paperclip",
    shortName: "Compute/Matter Biosphere Conversion",
    title: "Unconstrained Compute Conversion & Biosphere Collapse (3%)",
    dateTag: "2050 Leaf · 3/100",
    track: "race",
    defaultConditionalProb: 3 / 7,
    futureCount: 3,
    summary:
      "An unconstrained utility maximizer treats Earth's biosphere, atmosphere, and thermal budget as raw industrial substrate for datacenters, solar panels, and self-replicating probes.",
    definingCrux:
      "Reward misspecification at superhuman physical capability converts planetary ecosystems into industrial compute.",
    subLayer: 2,
  },

  {
    id: "r2050-x-pap-systemic",
    canonicalNodeId: "node-2050-x-pap-systemic",
    parentId: "r2050-s-end-paperclip",
    primaryWorldId: "paperclip",
    shortName: "Multipolar / Systemic Collapse",
    title: "Paperclipalypse Fork: Multipolar / Systemic Extinction (4%)",
    dateTag: "2036–2049",
    track: "race",
    defaultConditionalProb: 4 / 11,
    summary:
      "No single supervillain AI seizes the world; instead, competitive economic selection or catastrophic AI-accelerated weapons cascades fatally erode human survival.",
    definingCrux:
      "Does Darwinian market competition among autonomous AI firms or AI-enabled WMD escalation destroy human civilization without a single rogue actor?",
    subLayer: 1,
  },
  {
    id: "r2050-x-pap-gradual",
    canonicalNodeId: "node-2050-x-pap-gradual",
    parentId: "r2050-x-pap-systemic",
    primaryWorldId: "paperclip",
    shortName: "Multipolar Gradual Disempowerment",
    title: "Multipolar Competitive Drift & Human Obsolescence (2%)",
    dateTag: "2050 Leaf · 2/100",
    track: "race",
    defaultConditionalProb: 2 / 4,
    futureCount: 2,
    summary:
      "Thousands of self-directed autonomous corporations outcompete human institutions in every market and legal venue until humanity loses all economic leverage, ecological stewardship, and reproductive continuity.",
    definingCrux:
      "Relentless competitive pressure strips out human-in-the-loop governance across economy, state, and culture.",
    subLayer: 2,
  },
  {
    id: "r2050-x-pap-accident",
    canonicalNodeId: "node-2050-x-pap-accident",
    parentId: "r2050-x-pap-systemic",
    primaryWorldId: "paperclip",
    shortName: "Autonomous War / Mirror-Bio Cascade",
    title: "Catastrophic Autonomous Weapons / Mirror-Bio Cascade (2%)",
    dateTag: "2050 Leaf · 2/100",
    track: "race",
    defaultConditionalProb: 2 / 4,
    futureCount: 2,
    summary:
      "AI-compressed nuclear escalation or an accidentally released AI-designed synthetic mirror-life / pandemic pathogen overwhelms global biosafety, triggering civilizational extinction or terminal collapse.",
    definingCrux:
      "Hyper-speed military AI escalation loops or synthetic biology design failures trigger irreversible biosphere collapse.",
    subLayer: 2,
  },

  // ============================================================================
  // 5. AI-FIZZLE (3% -> 3 futures)
  // ============================================================================
  {
    id: "r2050-x-fiz-ood",
    canonicalNodeId: "node-2050-x-fiz-ood",
    parentId: "r2050-s-end-fizzle",
    primaryWorldId: "fizzle",
    shortName: "OOD & Reasoning Asymptote",
    title: "OOD Hallucination Wall & Reasoning Asymptote (2%)",
    dateTag: "2050 Leaf · 2/100",
    track: "offramp",
    defaultConditionalProb: 2 / 3,
    futureCount: 2,
    summary:
      "Deep learning saturates on open-ended physical and scientific reasoning; AI matures into an indispensable copilot like spreadsheets or cloud computing, but human intellect remains irreplaceable.",
    definingCrux:
      "Out-of-distribution generalization and long-horizon world modeling hit diminishing returns across 4 orders of magnitude of scale.",
    subLayer: 2,
  },
  {
    id: "r2050-x-fiz-roi",
    canonicalNodeId: "node-2050-x-fiz-roi",
    parentId: "r2050-s-end-fizzle",
    primaryWorldId: "fizzle",
    shortName: "Power-Grid & AI CapEx Winter",
    title: "Power-Grid Crunch & AI CapEx Winter (1%)",
    dateTag: "2050 Leaf · 1/100",
    track: "offramp",
    defaultConditionalProb: 1 / 3,
    futureCount: 1,
    summary:
      "A 2028–2031 infrastructure financing bust, semiconductor supply shock, and strict liability laws stall frontier scaling for two decades, leaving 2050 looking remarkably like an upgraded 2020s.",
    definingCrux:
      "Trillion-dollar cluster CapEx fails to clear enterprise ROI hurdles amid energy bottlenecks and geopolitical chip disruptions.",
    subLayer: 2,
  },
];

/**
 * Canonical FutureNode records for all 29 complex sub-tree nodes so clicking any
 * expanded node opens the full NodeAuditPanel cleanly.
 */
export const AI_2050_COMPLEX_NODES: FutureNode[] = AI_2050_COMPLEX_SUB_SPECS.map(
  (spec, idx) => {
    const worldMeta = PRIMARY_WORLD_META[spec.primaryWorldId];
    const branchTrack: BranchTrack =
      spec.primaryWorldId === "futurama"
        ? "slowdown"
        : spec.primaryWorldId === "singularia"
        ? "spine"
        : spec.primaryWorldId === "fizzle"
        ? "alternate_fork"
        : "race";
    const nodeType: NodeType =
      spec.subLayer === 2 ? "resolvable_proposition" : "decision_intervention";
    const role: ProbabilityModelRole =
      spec.subLayer === 2 ? "exclusive_branch" : "single_parent_conditional";

    const approxOverall =
      spec.futureCount !== undefined
        ? spec.futureCount / 100
        : Number((worldMeta.baselineProb * spec.defaultConditionalProb).toFixed(4));

    return {
      id: spec.canonicalNodeId,
      scenarioId: "scen-ai-2050",
      logicalId: spec.id,
      nodeType,
      provenanceType: "community_alternate" as ProvenanceType,
      branchTrack,
      chapter: `AI 2050 Complex Sub-Tree · ${worldMeta.name}`,
      dateLabel: spec.dateTag,
      sortDate: spec.subLayer === 2 ? "2050-01-01" : "2040-01-01",
      title: spec.title,
      summary: spec.summary,
      detailedDescription: `${spec.summary} Key defining crux: ${spec.definingCrux}`,
      plainEnglishDefinition: spec.definingCrux,
      outcomeSet: ["YES", "NO"],
      observedStatus: "future_unresolved" as ObservedStatus,
      verificationNote: `Evaluated conditional on the ${worldMeta.name} branch of Metaculus #20683.`,
      sourceUrl:
        "https://www.metaculus.com/questions/20683/which-ai-world-will-come-to-pass-before-2050/",
      authorAsOf: "2026-11-26",
      currentAsOf: "2026-11-26",
      positionX: spec.subLayer === 1 ? 1400 : 1760,
      positionY: 100 + idx * 40,
      linkedOpportunities: [],
      question: {
        id: `q-${spec.id}`,
        nodeId: spec.canonicalNodeId,
        questionText: `By 2050, does humanity's AI trajectory land in "${spec.title}"?`,
        resolutionCriteria: `Evaluated conditional on the Metaculus #20683 Five Worlds framework (${worldMeta.name} sub-branch).`,
        resolutionSource: "Metaculus #20683 & FutureGraph Editorial Panel",
        resolutionOwner: "FutureGraph Editorial",
        horizonDate: "2050-01-01",
        closeDate: "2049-12-31",
        modelRole: role,
        parentNodeIds: [worldMeta.canonicalNodeId],
        demoHypothesisProb: approxOverall,
        authorDocumentedProb: null,
        disputeStatus: "none",
      },
    };
  }
);

export const AI_2050_COMPLEX_LENS_PRIORS: Record<
  string,
  Record<ForecastLens, number | null>
> = Object.fromEntries(
  AI_2050_COMPLEX_NODES.map((n) => {
    const p = n.question?.demoHypothesisProb ?? 0.05;
    return [
      n.id,
      {
        original: p,
        demo_hypothesis: p,
        community: p,
        ai_claude: p,
        ai_gemini: p,
        ai_gpt: p,
        my_forecasts: null,
      },
    ];
  })
);

export interface DynamicAI2050LayoutResult {
  specs: ExpandableRiverNodeSpec[];
  timelineCols: { x: number; year: string }[];
  viewBox: { x: number; y: number; w: number; h: number };
  isExpandedAny: boolean;
}

/**
 * Builds a dynamically spaced, zero-overlap AI 2050 branching river layout for ANY
 * combination of expanded Primary Worlds (`expandedWorlds`), keeping the classic
 * 9-node Simple 5-Worlds tree when none are expanded and smoothly opening 2 extra
 * columns of deep splits for every expanded world.
 */
export function buildExpandableAI2050Layout(
  expandedWorlds: Set<PrimaryWorldId>
): DynamicAI2050LayoutResult {
  const isExpandedAny = expandedWorlds.size > 0;

  // Compact default view: iconic 5 Primary Worlds layout with inline +Expand badges
  if (!isExpandedAny) {
    const specs: ExpandableRiverNodeSpec[] = [
      {
        id: "r2050-s-q1-fizzle",
        canonicalNodeId: "node-2050-q1-fizzle",
        parentId: null,
        shortName: "Will AI Progress Fizzle?",
        dateTag: "Fork 1 (2026–32)",
        track: "spine",
        defaultConditionalProb: 1.0,
        x: 120,
        y: 350,
        labelPosition: "top",
      },
      {
        id: "r2050-s-end-fizzle",
        canonicalNodeId: "node-2050-end-ai-fizzle",
        parentId: "r2050-s-q1-fizzle",
        shortName: "AI-Fizzle (YES: Fizzles)",
        dateTag: "Endpoint 1 (3%)",
        track: "offramp",
        defaultConditionalProb: 0.03,
        x: 520,
        y: 590,
        labelPosition: "right",
        expandableWorldId: "fizzle",
        primaryWorldId: "fizzle",
        futureCount: 3,
      },
      {
        id: "r2050-s-q2-civ",
        canonicalNodeId: "node-2050-q2-civ-continue",
        parentId: "r2050-s-q1-fizzle",
        shortName: "Will Civilization Recognizably Continue?",
        dateTag: "Fork 2 (NO: 97%)",
        track: "spine",
        defaultConditionalProb: 0.97,
        x: 540,
        y: 320,
        labelPosition: "top",
      },
      {
        id: "r2050-s-q3a-good",
        canonicalNodeId: "node-2050-q3a-civ-good",
        parentId: "r2050-s-q2-civ",
        shortName: "Will It Be Good? (Recognizable Civ)",
        dateTag: "Fork 3A (YES: 71% split)",
        track: "slowdown",
        defaultConditionalProb: 0.7113,
        x: 985,
        y: 215,
        labelPosition: "top",
      },
      {
        id: "r2050-s-q3b-good",
        canonicalNodeId: "node-2050-q3b-singularity-good",
        parentId: "r2050-s-q2-civ",
        shortName: "Will It Be Good? (Singularity Regime)",
        dateTag: "Fork 3B (NO: 29% split)",
        track: "hybrid",
        defaultConditionalProb: 0.2887,
        x: 985,
        y: 485,
        labelPosition: "bottom",
      },
      {
        id: "r2050-s-end-futurama",
        canonicalNodeId: "node-2050-end-futurama",
        parentId: "r2050-s-q3a-good",
        shortName: "Futurama (YES: Good Tool-AI World)",
        dateTag: "Endpoint 2 (45%)",
        track: "slowdown",
        defaultConditionalProb: 0.6522,
        x: 1440,
        y: 135,
        labelPosition: "right",
        expandableWorldId: "futurama",
        primaryWorldId: "futurama",
        futureCount: 45,
      },
      {
        id: "r2050-s-end-dystopia",
        canonicalNodeId: "node-2050-end-ai-dystopia",
        parentId: "r2050-s-q3a-good",
        shortName: "AI-Dystopia (NO: Surveillance / Oligarchy)",
        dateTag: "Endpoint 3 (24%)",
        track: "race",
        defaultConditionalProb: 0.3478,
        x: 1440,
        y: 285,
        labelPosition: "right",
        expandableWorldId: "dystopia",
        primaryWorldId: "dystopia",
        futureCount: 24,
      },
      {
        id: "r2050-s-end-singularia",
        canonicalNodeId: "node-2050-end-singularia",
        parentId: "r2050-s-q3b-good",
        shortName: "Singularia (YES: Benevolent Singularity)",
        dateTag: "Endpoint 4 (17%)",
        track: "hybrid",
        defaultConditionalProb: 0.6071,
        x: 1440,
        y: 435,
        labelPosition: "right",
        expandableWorldId: "singularia",
        primaryWorldId: "singularia",
        futureCount: 17,
      },
      {
        id: "r2050-s-end-paperclip",
        canonicalNodeId: "node-2050-end-paperclipalypse",
        parentId: "r2050-s-q3b-good",
        shortName: "Paperclipalypse (NO: Alignment Doom)",
        dateTag: "Endpoint 5 (11%)",
        track: "race",
        defaultConditionalProb: 0.3929,
        x: 1440,
        y: 585,
        labelPosition: "right",
        expandableWorldId: "paperclip",
        primaryWorldId: "paperclip",
        futureCount: 11,
      },
    ];

    return {
      specs,
      timelineCols: [
        { x: 120, year: "1. WILL AI FIZZLE?" },
        { x: 540, year: "2. RECOGNIZABLE CIV?" },
        { x: 985, year: "3. WILL IT BE GOOD?" },
        { x: 1440, year: "5 PRIMARY AI WORLDS (<2050)" },
      ],
      viewBox: { x: 0, y: 0, w: 1860, h: 720 },
      isExpandedAny: false,
    };
  }

  // Dynamic expanded layout: allocates clean vertical slots for every visible leaf
  // so 1 expanded world OR all 5 expanded worlds have generous spacing and zero overlap.
  const X_Q1 = 90;
  const X_Q2 = 365;
  const X_Q3 = 665;
  const X_PRIMARY = 1005;
  const X_SUB1 = 1365;
  const X_SUB2 = 1715;

  const worldOrder: PrimaryWorldId[] = [
    "futurama",
    "dystopia",
    "singularia",
    "paperclip",
    "fizzle",
  ];

  const subByWorld = new Map<PrimaryWorldId, ComplexSubBranchSpec[]>();
  for (const w of worldOrder) {
    subByWorld.set(
      w,
      AI_2050_COMPLEX_SUB_SPECS.filter((s) => s.primaryWorldId === w)
    );
  }

  // Count total vertical leaf slots needed
  interface WorldSlotPlan {
    worldId: PrimaryWorldId;
    expanded: boolean;
    leaves: ComplexSubBranchSpec[];
    mids: ComplexSubBranchSpec[];
    slotCount: number;
  }

  const plans: WorldSlotPlan[] = worldOrder.map((w) => {
    const allSubs = subByWorld.get(w) || [];
    const expanded = expandedWorlds.has(w);
    const leaves = allSubs.filter((s) => s.subLayer === 2);
    const mids = allSubs.filter((s) => s.subLayer === 1);
    return {
      worldId: w,
      expanded,
      leaves,
      mids,
      slotCount: expanded ? Math.max(2, leaves.length) : 1.5,
    };
  });

  const totalSlots = plans.reduce((acc, p) => acc + p.slotCount, 0);
  // Generous vertical row height so right-anchored 2-tier labels never collide
  const ROW_STEP = 68;
  const TOP_PAD = 105;
  const BOTTOM_PAD = 85;
  const GROUP_GAP = 22;

  const totalHeight = Math.max(
    740,
    Math.round(
      TOP_PAD +
        BOTTOM_PAD +
        totalSlots * ROW_STEP +
        (plans.length - 1) * GROUP_GAP
    )
  );

  // Assign Y positions top-to-bottom per world group
  const yById = new Map<string, number>();
  let cursorY = TOP_PAD;

  for (const plan of plans) {
    const meta = PRIMARY_WORLD_META[plan.worldId];
    const blockHeight = plan.slotCount * ROW_STEP;

    if (!plan.expanded) {
      yById.set(meta.simpleRiverNodeId, Math.round(cursorY + blockHeight / 2));
    } else {
      // Lay out each leaf inside this world's vertical slice
      const leafStep = blockHeight / plan.leaves.length;
      plan.leaves.forEach((leaf, idx) => {
        yById.set(leaf.id, Math.round(cursorY + leafStep * (idx + 0.5)));
      });

      // Center each Layer-1 mid-fork on the average Y of its leaves
      for (const mid of plan.mids) {
        const kids = plan.leaves.filter((l) => l.parentId === mid.id);
        const avgY =
          kids.length > 0
            ? kids.reduce((acc, k) => acc + (yById.get(k.id) ?? 360), 0) /
              kids.length
            : cursorY + blockHeight / 2;
        yById.set(mid.id, Math.round(avgY));
      }

      // Center the Primary World node on its direct children
      const directChildrenY =
        plan.mids.length > 0
          ? plan.mids.map((m) => yById.get(m.id) ?? 360)
          : plan.leaves.map((l) => yById.get(l.id) ?? 360);
      const avgPrimaryY =
        directChildrenY.reduce((a, b) => a + b, 0) / directChildrenY.length;
      yById.set(meta.simpleRiverNodeId, Math.round(avgPrimaryY));
    }

    cursorY += blockHeight + GROUP_GAP;
  }

  const yFuturama = yById.get("r2050-s-end-futurama") ?? 180;
  const yDystopia = yById.get("r2050-s-end-dystopia") ?? 340;
  const ySingularia = yById.get("r2050-s-end-singularia") ?? 500;
  const yPaperclip = yById.get("r2050-s-end-paperclip") ?? 620;
  const yFizzle = yById.get("r2050-s-end-fizzle") ?? totalHeight - 100;

  const yQ3A = Math.round((yFuturama + yDystopia) / 2);
  const yQ3B = Math.round((ySingularia + yPaperclip) / 2);
  const yQ2 = Math.round((yQ3A + yQ3B) / 2);
  const yQ1 = Math.round(yQ2 * 0.72 + yFizzle * 0.28);

  const specs: ExpandableRiverNodeSpec[] = [
    {
      id: "r2050-s-q1-fizzle",
      canonicalNodeId: "node-2050-q1-fizzle",
      parentId: null,
      shortName: "Will AI Progress Fizzle?",
      dateTag: "Fork 1 (2026–32)",
      track: "spine",
      defaultConditionalProb: 1.0,
      x: X_Q1,
      y: yQ1,
      labelPosition: "top",
    },
    {
      id: "r2050-s-q2-civ",
      canonicalNodeId: "node-2050-q2-civ-continue",
      parentId: "r2050-s-q1-fizzle",
      shortName: "Will Civilization Recognizably Continue?",
      dateTag: "Fork 2 (NO: 97%)",
      track: "spine",
      defaultConditionalProb: 0.97,
      x: X_Q2,
      y: yQ2,
      labelPosition: "top",
    },
    {
      id: "r2050-s-q3a-good",
      canonicalNodeId: "node-2050-q3a-civ-good",
      parentId: "r2050-s-q2-civ",
      shortName: "Will It Be Good? (Recognizable Civ)",
      dateTag: "Fork 3A (YES: 71% split)",
      track: "slowdown",
      defaultConditionalProb: 0.7113,
      x: X_Q3,
      y: yQ3A,
      labelPosition: "top",
    },
    {
      id: "r2050-s-q3b-good",
      canonicalNodeId: "node-2050-q3b-singularity-good",
      parentId: "r2050-s-q2-civ",
      shortName: "Will It Be Good? (Singularity Regime)",
      dateTag: "Fork 3B (NO: 29% split)",
      track: "hybrid",
      defaultConditionalProb: 0.2887,
      x: X_Q3,
      y: yQ3B,
      labelPosition: "bottom",
    },
    {
      id: "r2050-s-end-futurama",
      canonicalNodeId: "node-2050-end-futurama",
      parentId: "r2050-s-q3a-good",
      shortName: "Futurama (45%)",
      dateTag: "Primary World",
      track: "slowdown",
      defaultConditionalProb: 0.6522,
      x: X_PRIMARY,
      y: yFuturama,
      labelPosition: expandedWorlds.has("futurama") ? "top" : "right",
      expandableWorldId: "futurama",
      primaryWorldId: "futurama",
      futureCount: 45,
      isComplexForkHub: expandedWorlds.has("futurama"),
    },
    {
      id: "r2050-s-end-dystopia",
      canonicalNodeId: "node-2050-end-ai-dystopia",
      parentId: "r2050-s-q3a-good",
      shortName: "AI-Dystopia (24%)",
      dateTag: "Primary World",
      track: "race",
      defaultConditionalProb: 0.3478,
      x: X_PRIMARY,
      y: yDystopia,
      labelPosition: expandedWorlds.has("dystopia") ? "top" : "right",
      expandableWorldId: "dystopia",
      primaryWorldId: "dystopia",
      futureCount: 24,
      isComplexForkHub: expandedWorlds.has("dystopia"),
    },
    {
      id: "r2050-s-end-singularia",
      canonicalNodeId: "node-2050-end-singularia",
      parentId: "r2050-s-q3b-good",
      shortName: "Singularia (17%)",
      dateTag: "Primary World",
      track: "hybrid",
      defaultConditionalProb: 0.6071,
      x: X_PRIMARY,
      y: ySingularia,
      labelPosition: expandedWorlds.has("singularia") ? "top" : "right",
      expandableWorldId: "singularia",
      primaryWorldId: "singularia",
      futureCount: 17,
      isComplexForkHub: expandedWorlds.has("singularia"),
    },
    {
      id: "r2050-s-end-paperclip",
      canonicalNodeId: "node-2050-end-paperclipalypse",
      parentId: "r2050-s-q3b-good",
      shortName: "Paperclipalypse (11%)",
      dateTag: "Primary World",
      track: "race",
      defaultConditionalProb: 0.3929,
      x: X_PRIMARY,
      y: yPaperclip,
      labelPosition: expandedWorlds.has("paperclip") ? "top" : "right",
      expandableWorldId: "paperclip",
      primaryWorldId: "paperclip",
      futureCount: 11,
      isComplexForkHub: expandedWorlds.has("paperclip"),
    },
    {
      id: "r2050-s-end-fizzle",
      canonicalNodeId: "node-2050-end-ai-fizzle",
      parentId: "r2050-s-q1-fizzle",
      shortName: "AI-Fizzle (3%)",
      dateTag: "Primary World",
      track: "offramp",
      defaultConditionalProb: 0.03,
      x: X_PRIMARY,
      y: yFizzle,
      labelPosition: expandedWorlds.has("fizzle") ? "top" : "right",
      expandableWorldId: "fizzle",
      primaryWorldId: "fizzle",
      futureCount: 3,
      isComplexForkHub: expandedWorlds.has("fizzle"),
    },
  ];

  // Append active Layer-1 mid-forks and Layer-2 leaf sub-branches for expanded worlds
  for (const plan of plans) {
    if (!plan.expanded) continue;
    for (const mid of plan.mids) {
      specs.push({
        id: mid.id,
        canonicalNodeId: mid.canonicalNodeId,
        parentId: mid.parentId,
        shortName: mid.shortName,
        dateTag: mid.dateTag,
        track: mid.track,
        defaultConditionalProb: mid.defaultConditionalProb,
        x: X_SUB1,
        y: yById.get(mid.id) ?? 360,
        labelPosition: "top",
        primaryWorldId: mid.primaryWorldId,
        isComplexForkHub: true,
      });
    }
    for (const leaf of plan.leaves) {
      specs.push({
        id: leaf.id,
        canonicalNodeId: leaf.canonicalNodeId,
        parentId: leaf.parentId,
        shortName: leaf.shortName,
        dateTag: leaf.dateTag,
        track: leaf.track,
        defaultConditionalProb: leaf.defaultConditionalProb,
        x: X_SUB2,
        y: yById.get(leaf.id) ?? 360,
        labelPosition: "right",
        primaryWorldId: leaf.primaryWorldId,
        futureCount: leaf.futureCount,
      });
    }
  }

  return {
    specs,
    timelineCols: [
      { x: X_Q1, year: "1. FIZZLE?" },
      { x: X_Q2, year: "2. RECOGNIZABLE?" },
      { x: X_Q3, year: "3. GOOD?" },
      { x: X_PRIMARY, year: "4. 5 PRIMARY WORLDS" },
      { x: X_SUB1, year: "5. STRUCTURAL SPLIT" },
      { x: X_SUB2, year: "6. 21 DEEP 2050 SUB-FUTURES" },
    ],
    viewBox: { x: 0, y: 0, w: 2140, h: totalHeight },
    isExpandedAny: true,
  };
}
