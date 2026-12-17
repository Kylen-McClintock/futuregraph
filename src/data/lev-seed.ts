export interface LevPredictionMarket {
  id: string;
  platform: "Metaculus" | "Manifold Markets" | "Foresight / Manifold" | "Metaculus Community";
  questionTitle: string;
  url: string;
  resolutionMetric: string;
  rawMarketDisplay: string;
  rawProbabilityOrMedian: string;
  forecasterCountOrLiquidity: string;
  targetPopulation: "national_population" | "living_cohort" | "general_public" | "age_stratified";
  implied50thPercentileYear: number;
  implied80thPercentileYear: number;
  implied99thPercentileYear: number;
  translationMethodology: string;
  weightInMarketAggregate: number;
  lastVerifiedDate: string;
}

export interface LevExpertPrediction {
  id: string;
  expertName: string;
  roleAndAffiliation: string;
  avatarInitials: string;
  category: "ai_biotech" | "biogerontology" | "genetics_reprogramming" | "longevity_protocol" | "regulatory_realist";
  statedTimelineLabel: string;
  pointEstimate99thYear: number;
  lowBound99thYear: number;
  highBound99thYear: number;
  implied80thYear: number;
  implied50thYear: number;
  statedConfidenceNote: string;
  primaryMechanism: string;
  sourceTitle: string;
  sourceUrl: string;
  publicationYear: number;
  weightInExpertAggregate: number;
}

export interface CohortPaceProfile {
  cohortId: "p99" | "p80" | "p50";
  label: string;
  shortLabel: string;
  percentileRank: number;
  badgeColor: string;
  strokeColorDark: string;
  strokeColorLight: string;
  description: string;
  /** Baseline intrinsic Pace of Aging (bio-years per calendar year) as of 2026-01-01 */
  baselineIntrinsicPoA2026: number;
  /** Raw unshrunk leaderboard/population reference before Bayesian shrinkage */
  rawObservedReferencePoA: number;
  /** Conservative Empirical Bayes shrinkage factor toward multi-organ physiological clock */
  bayesianShrinkageLambda: number;
  /** Conservative annual protocol refinement drift (bio-yr/yr improvement per year) */
  conservativeAnnualProtocolDrift: number;
  /** Biotech Rejuvenation translation efficiency & early-access lead time (years ahead of population) */
  biotechAccessLeadYears: number;
  /** Protocol & biomarker stack summary tied to LEVL Trajectory */
  protocolSummary: string[];
}

export const LEVL_TRAJECTORY_REFERENCE = {
  name: "LEVL Health — LEV Trajectory & Benchmark",
  url: "https://www.levlhealth.com/LEVTrajectory/",
  platformUrl: "https://www.levlhealth.com/",
  benchmarkName: "LEV Benchmark (DunedinPACE + Multi-System Physiological Composite)",
  referenceEpochIso: "2026-01-01T00:00:00Z",
  methodologyNote:
    "Models Longevity Escape Velocity (LEV) as the intercept where annual biological damage accumulation (Pace of Aging) is fully offset by personal protocol deceleration plus compounding medical rejuvenation breakthroughs (Net Biological Aging <= 0.00 bio-yr/yr, or >= +1.0 yr remaining healthy life expectancy gained per calendar year). Single-assay epigenetic outliers are conservatively shrunk toward multi-organ physiological biomarkers.",
};

export const COHORT_PACE_PROFILES: Record<"p99" | "p80" | "p50", CohortPaceProfile> = {
  p99: {
    cohortId: "p99",
    label: "99th Percentile Person (Top 1% Frontier Optimizer)",
    shortLabel: "99th Percentile (Top 1%)",
    percentileRank: 99,
    badgeColor: "emerald",
    strokeColorDark: "#10b981",
    strokeColorLight: "#047857",
    description:
      "Top 1% longevity protocol adherent combining multi-biomarker feedback loops, elite cardiorespiratory fitness (VO2 max top 1.5%), sleep architecture optimization, and LEVL Synergy Engine multi-compound interventions.",
    baselineIntrinsicPoA2026: 0.668,
    rawObservedReferencePoA: 0.56,
    bayesianShrinkageLambda: 0.35,
    conservativeAnnualProtocolDrift: 0.0095,
    biotechAccessLeadYears: 14.5,
    protocolSummary: [
      "DunedinPACE + GrimAge2 + Multi-Organ MRI/Liquid Biopsy feedback loop",
      "VO2 max > 55 mL/kg/min, Zone-2 + HIIT & resistance training",
      "Precision circadian caloric/glycemic control + 8h sleep efficiency > 90%",
      "Synergy-screened geroprotectors & early Phase II/III clinical trial access",
    ],
  },
  p80: {
    cohortId: "p80",
    label: "80th Percentile Person (Top 20% Proactive Health)",
    shortLabel: "80th Percentile (Top 20%)",
    percentileRank: 80,
    badgeColor: "sky",
    strokeColorDark: "#38bdf8",
    strokeColorLight: "#0369a1",
    description:
      "Top 20% health-conscious adult maintaining structured aerobic/strength exercise, healthy metabolic biomarkers, restorative sleep, and evidence-backed Tier-1 longevity habits.",
    baselineIntrinsicPoA2026: 0.844,
    rawObservedReferencePoA: 0.81,
    bayesianShrinkageLambda: 0.35,
    conservativeAnnualProtocolDrift: 0.0065,
    biotechAccessLeadYears: 8.5,
    protocolSummary: [
      "Annual comprehensive blood panel (ApoB, HbA1c, hsCRP, homocysteine)",
      "150–240 min/wk structured aerobic + strength training",
      "Consistent 7.5–8h sleep schedule & Mediterranean/whole-food nutrition",
      "Early-mainstream adoption of FDA-cleared preventive gerotherapeutics",
    ],
  },
  p50: {
    cohortId: "p50",
    label: "50th Percentile Person (Status Quo Baseline)",
    shortLabel: "50th Percentile (Status Quo)",
    percentileRank: 50,
    badgeColor: "amber",
    strokeColorDark: "#f59e0b",
    strokeColorLight: "#b45309",
    description:
      "Median population aging trajectory (Status Quo dashed baseline on LEVL Trajectory). Ages 1.00 biological year per chronological year today and receives longevity therapies after standard population-wide regulatory & insurance rollout.",
    baselineIntrinsicPoA2026: 1.0,
    rawObservedReferencePoA: 1.0,
    bayesianShrinkageLambda: 0.0,
    conservativeAnnualProtocolDrift: 0.002,
    biotechAccessLeadYears: 0.0,
    protocolSummary: [
      "Standard reactive sick-care & actuarial population baseline (PoA = 1.00)",
      "Receives rejuvenation therapeutics only after full population-scale reimbursement",
    ],
  },
};

export const LEV_PREDICTION_MARKETS: LevPredictionMarket[] = [
  {
    id: "mkt-metaculus-6592",
    platform: "Metaculus",
    questionTitle:
      "When will a country reach longevity escape velocity, i.e. sustained increase of life expectancy of at least 1?",
    url: "https://www.metaculus.com/questions/6592/date-life-expectancy-hits-escape-velocity/",
    resolutionMetric:
      "First calendar year in which any country's period life expectancy increases by >= 1.0 year/year over a sustained multi-year window.",
    rawMarketDisplay: "Median: Nov 2053 (Q1: Oct 2038 • Q3: 2096)",
    rawProbabilityOrMedian: "2053.85 (Median) | 2038.80 (25th Pct)",
    forecasterCountOrLiquidity: "480+ forecasters • 1,200+ predictions",
    targetPopulation: "national_population",
    implied50thPercentileYear: 2053.8,
    implied80thPercentileYear: 2043.6,
    implied99thPercentileYear: 2038.2,
    translationMethodology:
      "National period life expectancy lags 99th-percentile frontier individuals by ~15.6 yrs due to population demographic inertia, regulatory reimbursement lag, and the 34% lower baseline biological damage rate (PoA ~0.66 vs 1.00) in top-1% protocol adherents. Aligns with Metaculus Q1 (2038.8).",
    weightInMarketAggregate: 0.34,
    lastVerifiedDate: "2026-11-05",
  },
  {
    id: "mkt-manifold-lev-2036",
    platform: "Manifold Markets",
    questionTitle:
      "Life Extension Velocity (LEV) - for every year we survive, we gain an extra year - by 2036?",
    url: "https://manifold.markets/",
    resolutionMetric:
      "Resolves YES if scientific/medical consensus or verified clinical survival metrics show >= 1 year of life expectancy gained per calendar year by end of 2036.",
    rawMarketDisplay: "34% probability by 2036",
    rawProbabilityOrMedian: "34% by Dec 2036",
    forecasterCountOrLiquidity: "High-liquidity binary market",
    targetPopulation: "living_cohort",
    implied50thPercentileYear: 2050.5,
    implied80thPercentileYear: 2042.2,
    implied99thPercentileYear: 2037.8,
    translationMethodology:
      "Fitting a Weibull cumulative hazard curve anchored at 11% (2030) and 34% (2036) places the 50% threshold for frontier human LEV at ~2037.8 and general population rollout at ~2050.5.",
    weightInMarketAggregate: 0.22,
    lastVerifiedDate: "2026-11-05",
  },
  {
    id: "mkt-manifold-foresight-alive",
    platform: "Foresight / Manifold",
    questionTitle:
      "Will one person currently alive reach longevity escape velocity? (Foresight Vision Weekend)",
    url: "https://manifold.markets/",
    resolutionMetric:
      "Resolves YES if at least one human alive today reaches actuarial/biological escape velocity without reliance on cryonics suspension.",
    rawMarketDisplay: "49% probability (48%–51% range)",
    rawProbabilityOrMedian: "49% Yes",
    forecasterCountOrLiquidity: "Foresight Institute benchmark market",
    targetPopulation: "living_cohort",
    implied50thPercentileYear: 2052.0,
    implied80thPercentileYear: 2041.8,
    implied99thPercentileYear: 2036.9,
    translationMethodology:
      "For top-1% biologically optimized cohorts alive today to bridge into full regenerative escape velocity before late-life frailty, the initial frontier LEV window implied by a ~49% survival-to-LEV odds centers at ~2036.9.",
    weightInMarketAggregate: 0.18,
    lastVerifiedDate: "2026-11-05",
  },
  {
    id: "mkt-manifold-lev-2030",
    platform: "Manifold Markets",
    questionTitle: "Longevity escape velocity before 2030?",
    url: "https://manifold.markets/",
    resolutionMetric:
      "Scientific consensus, major journal publication, or regulatory recognition that human LEV is achieved prior to Jan 1, 2030.",
    rawMarketDisplay: "11% probability before 2030",
    rawProbabilityOrMedian: "11% before 2030",
    forecasterCountOrLiquidity: "Active binary market",
    targetPopulation: "living_cohort",
    implied50thPercentileYear: 2051.4,
    implied80thPercentileYear: 2042.0,
    implied99thPercentileYear: 2037.4,
    translationMethodology:
      "Establishes the early-tail P10 bound (~2030.2): traders assign an 11% chance that AI-accelerated therapeutics + extreme protocol optimization cross LEV this decade, with median frontier crossing in the late 2030s.",
    weightInMarketAggregate: 0.14,
    lastVerifiedDate: "2026-11-05",
  },
  {
    id: "mkt-manifold-public-2040",
    platform: "Manifold Markets",
    questionTitle:
      "General anti-aging treatments available to the public by 2040 & age-cohort split (30yo vs 80yo)",
    url: "https://manifold.markets/",
    resolutionMetric:
      "Broad commercial/clinical availability of validated age-reversing therapeutics by 2040 (38%) + 64% probability that 30yo cohorts reach LEV earlier than 80yo cohorts.",
    rawMarketDisplay: "38% Public by 2040 • 64% Younger/Low-Damage First",
    rawProbabilityOrMedian: "38% Public by 2040",
    forecasterCountOrLiquidity: "Composite demographic markets",
    targetPopulation: "general_public",
    implied50thPercentileYear: 2051.8,
    implied80thPercentileYear: 2041.9,
    implied99thPercentileYear: 2036.6,
    translationMethodology:
      "38% mass-public availability by 2040 implies a median mass rollout around ~2043–2045 and 99th-percentile early-access / clinical-protocol intercept ~6–7 years earlier (~2036.6).",
    weightInMarketAggregate: 0.12,
    lastVerifiedDate: "2026-11-05",
  },
];

export const LEV_EXPERT_PREDICTIONS: LevExpertPrediction[] = [
  {
    id: "exp-de-grey",
    expertName: "Aubrey de Grey, PhD",
    roleAndAffiliation: "President, LEV Foundation • Coiner of 'Longevity Escape Velocity'",
    avatarInitials: "AG",
    category: "biogerontology",
    statedTimelineLabel: "2036–2038 (50% probability mark)",
    pointEstimate99thYear: 2037.0,
    lowBound99thYear: 2034.0,
    highBound99thYear: 2042.0,
    implied80thYear: 2041.5,
    implied50thYear: 2049.0,
    statedConfidenceNote: "Estimates ~50% chance of reaching human LEV by mid-to-late 2030s if Robust Mouse Rejuvenation & combination trials stay funded.",
    primaryMechanism:
      "Comprehensive damage repair across 7 SENS pillars: multi-modal senolytics, extracellular matrix crosslink breakers, mitochondrial allotopic expression, and stem cell replenishment.",
    sourceTitle: "LEV Foundation Roadmap & Robust Mouse Rejuvenation Updates",
    sourceUrl: "https://www.levf.org/",
    publicationYear: 2025,
    weightInExpertAggregate: 0.16,
  },
  {
    id: "exp-amodei",
    expertName: "Dario Amodei, PhD",
    roleAndAffiliation: "CEO & Co-Founder, Anthropic • PhD Biophysics (Princeton)",
    avatarInitials: "DA",
    category: "ai_biotech",
    statedTimelineLabel: "2033–2036 ('Compressed 21st Century')",
    pointEstimate99thYear: 2034.5,
    lowBound99thYear: 2032.0,
    highBound99thYear: 2038.0,
    implied80thYear: 2039.5,
    implied50thYear: 2047.0,
    statedConfidenceNote:
      "Projects AI compressing 50–100 years of biological research into 5–10 years, doubling human lifespan to ~150 years and enabling escape velocity for living cohorts.",
    primaryMechanism:
      "AI-accelerated biological discovery: virtual cell modeling, automated wet-lab hypothesis loops, precision clinical trial design, and multi-target genetic/epigenetic interventions.",
    sourceTitle: "Machines of Loving Grace: How AI Could Transform the World for the Better",
    sourceUrl: "https://darioamodei.com/machines-of-loving-grace",
    publicationYear: 2024,
    weightInExpertAggregate: 0.14,
  },
  {
    id: "exp-church",
    expertName: "George Church, PhD",
    roleAndAffiliation: "Professor of Genetics, Harvard Medical School & MIT • Wyss Institute",
    avatarInitials: "GC",
    category: "genetics_reprogramming",
    statedTimelineLabel: "Mid-to-Late 2030s (~2035–2040)",
    pointEstimate99thYear: 2037.5,
    lowBound99thYear: 2034.0,
    highBound99thYear: 2043.0,
    implied80thYear: 2042.5,
    implied50thYear: 2050.0,
    statedConfidenceNote:
      "Notes frontier cohorts could cross early borders of LEV within a decade via multiplex gene therapy and combinatorial cellular reprogramming.",
    primaryMechanism:
      "Multiplex AAV & CRISPR gene therapies (simultaneously targeting TGF-β, FGF21, αKlotho, telomerase) plus programmable epigenetic editing.",
    sourceTitle: "Harvard Wyss Institute & Rejuvenate Bio Combinatorial Gene Therapy Research",
    sourceUrl: "https://wyss.harvard.edu/",
    publicationYear: 2025,
    weightInExpertAggregate: 0.12,
  },
  {
    id: "exp-kurzweil",
    expertName: "Ray Kurzweil",
    roleAndAffiliation: "Principal Researcher & AI Visionary, Google • Author, The Singularity Is Nearer",
    avatarInitials: "RK",
    category: "ai_biotech",
    statedTimelineLabel: "2029–2032 (99th Percentile by ~2030)",
    pointEstimate99thYear: 2030.5,
    lowBound99thYear: 2029.0,
    highBound99thYear: 2033.0,
    implied80thYear: 2035.0,
    implied50thYear: 2042.0,
    statedConfidenceNote:
      "Explicitly distinguishes diligent, well-resourced early adopters (reaching LEV ~2029–2030) from broader population rollout (~2032+).",
    primaryMechanism:
      "Bridge 1 (current precision protocols) -> Bridge 2 (AI-simulated biology & mRNA/gene reprogramming in late 2020s/early 2030s) -> Bridge 3 (medical nanorobotics).",
    sourceTitle: "The Singularity Is Nearer: When We Merge with AI",
    sourceUrl: "https://en.wikipedia.org/wiki/The_Singularity_Is_Nearer",
    publicationYear: 2024,
    weightInExpertAggregate: 0.11,
  },
  {
    id: "exp-sinclair",
    expertName: "David Sinclair, PhD",
    roleAndAffiliation: "Professor of Genetics, Harvard Medical School • Author, Lifespan",
    avatarInitials: "DS",
    category: "genetics_reprogramming",
    statedTimelineLabel: "Late 2030s (~2036–2040)",
    pointEstimate99thYear: 2038.0,
    lowBound99thYear: 2035.0,
    highBound99thYear: 2043.0,
    implied80thYear: 2043.0,
    implied50thYear: 2051.0,
    statedConfidenceNote:
      "Following primate optic nerve restoration and early human partial-reprogramming trials, projects systemic age-resetting therapeutics scaling in the late 2030s.",
    primaryMechanism:
      "Information Theory of Aging: partial epigenetic reprogramming using inducible OSK (Oct4, Sox2, Klf4) Yamanaka factors & chemical reprogramming cocktails.",
    sourceTitle: "Harvard Glenn Center for Biology of Aging Research / Life Biosciences",
    sourceUrl: "https://sinclair.hms.harvard.edu/",
    publicationYear: 2025,
    weightInExpertAggregate: 0.1,
  },
  {
    id: "exp-johnson",
    expertName: "Bryan Johnson",
    roleAndAffiliation: "Founder, Project Blueprint & Rejuvenation Olympics",
    avatarInitials: "BJ",
    category: "longevity_protocol",
    statedTimelineLabel: "Mid 2030s (~2034–2038 Bridge Intercept)",
    pointEstimate99thYear: 2035.8,
    lowBound99thYear: 2033.0,
    highBound99thYear: 2039.5,
    implied80thYear: 2041.5,
    implied50thYear: 2052.0,
    statedConfidenceNote:
      "Demonstrated DunedinPACE scores of 0.48–0.64; argues that cutting personal biological aging velocity by ~35–45% halves the biotech hurdle needed to hit LEV.",
    primaryMechanism:
      "Continuous 100+ organ biomarker quantification, caloric/circadian precision, exercise/VO2 max optimization, and stacked regenerative therapies (plasma, follistatin, senolytics).",
    sourceTitle: "Rejuvenation Olympics & Project Blueprint Longitudinal Biomarker Ledger",
    sourceUrl: "https://rejuvenationolympics.com/",
    publicationYear: 2026,
    weightInExpertAggregate: 0.1,
  },
  {
    id: "exp-diamandis",
    expertName: "Peter Diamandis, MD",
    roleAndAffiliation: "Founder, XPRIZE Healthspan ($101M) & Fountain Life",
    avatarInitials: "PD",
    category: "longevity_protocol",
    statedTimelineLabel: "2030–2034 (Frontier Early Adopters)",
    pointEstimate99thYear: 2032.2,
    lowBound99thYear: 2030.0,
    highBound99thYear: 2035.5,
    implied80thYear: 2037.5,
    implied50thYear: 2045.0,
    statedConfidenceNote:
      "XPRIZE Healthspan targets a verified 10–20 year functional reversal in muscle, cognition, and immunity by 2030 as the direct catalyst for 99th-percentile LEV.",
    primaryMechanism:
      "AI multimodal early detection (full-body MRI + liquid biopsy) + therapeutic plasma exchange, NK/stem cell infusions, and XPRIZE Healthspan clinical trial winners.",
    sourceTitle: "XPRIZE Healthspan & Longevity Mindset Roadmap",
    sourceUrl: "https://www.xprize.org/prizes/healthspan",
    publicationYear: 2025,
    weightInExpertAggregate: 0.08,
  },
  {
    id: "exp-hassabis-altman",
    expertName: "Demis Hassabis & Sam Altman (AI-Bio Labs)",
    roleAndAffiliation: "Isomorphic Labs / DeepMind (Nobel '24) & Retro Biosciences ($1B+)",
    avatarInitials: "HA",
    category: "ai_biotech",
    statedTimelineLabel: "2035–2040 (+10 Healthy Years Bridge -> LEV)",
    pointEstimate99thYear: 2037.8,
    lowBound99thYear: 2035.0,
    highBound99thYear: 2042.0,
    implied80thYear: 2042.8,
    implied50thYear: 2051.0,
    statedConfidenceNote:
      "Retro Biosciences targets adding +10 healthy human years in the 2030s; Isomorphic Labs targets AI-designed clinical drug candidates compressing preclinical timelines by 10x.",
    primaryMechanism:
      "AlphaFold 3 rational molecular design + Retro's 3-pillar focus: autophagy enhancement, hematopoietic/microglia rejuvenation, and partial cellular reprogramming.",
    sourceTitle: "Retro Biosciences & Isomorphic Labs Translational Roadmaps",
    sourceUrl: "https://retrobio.com/",
    publicationYear: 2025,
    weightInExpertAggregate: 0.08,
  },
  {
    id: "exp-cordeiro",
    expertName: "José Luis Cordeiro, PhD",
    roleAndAffiliation: "MIT Engineer • Fellow, World Academy of Art & Science • Author, The Death of Death",
    avatarInitials: "JC",
    category: "biogerontology",
    statedTimelineLabel: "2029–2030 (LEV Bridge) • 2045 (Full Rejuvenation)",
    pointEstimate99thYear: 2030.5,
    lowBound99thYear: 2029.0,
    highBound99thYear: 2035.0,
    implied80thYear: 2036.5,
    implied50thYear: 2045.0,
    statedConfidenceNote:
      "Predicts initial escape velocity bridge by 2029–2030 for proactive individuals, culminating in full clinical biological age reversal by 2045.",
    primaryMechanism:
      "Exponential biotechnology convergence: induced pluripotent stem cells, telomere extension, organ bioprinting, and gene editing.",
    sourceTitle: "The Death of Death: The Scientific Possibility of Physical Immortality",
    sourceUrl: "https://en.wikipedia.org/wiki/Jos%C3%A9_Luis_Cordeiro",
    publicationYear: 2023,
    weightInExpertAggregate: 0.05,
  },
  {
    id: "exp-regulatory-realists",
    expertName: "Celine Halioua & Laura Deming (Biotech Realists)",
    roleAndAffiliation: "CEO, Loyal • Founder, The Longevity Fund (Translational Geroscience)",
    avatarInitials: "CD",
    category: "regulatory_realist",
    statedTimelineLabel: "2042–2050 (FDA-Cleared Systemic Rollout)",
    pointEstimate99thYear: 2045.0,
    lowBound99thYear: 2040.0,
    highBound99thYear: 2052.0,
    implied80thYear: 2051.0,
    implied50thYear: 2060.0,
    statedConfidenceNote:
      "Emphasizes clinical trial safety windows, biodistribution hurdles for in vivo reprogramming, and stepwise FDA validation before human LEV is achieved.",
    primaryMechanism:
      "Validated preventive metabolic & senolytic drugs clearing FDA proxy endpoints first, followed by multi-decade translational scaling of systemic rejuvenation.",
    sourceTitle: "Translational Geroscience & Regulatory Pathways for Aging Therapeutics",
    sourceUrl: "https://loyal.com/",
    publicationYear: 2025,
    weightInExpertAggregate: 0.06,
  },
];

export interface LevKpiVelocityUpdate {
  id: string;
  annualVelocityPct?: number;
  displayValue?: string;
  trendMagnitude?: string;
  lastUpdated?: string;
}

export interface LevKpiVelocityMetric {
  id: string;
  name: string;
  shortLabel: string;
  currentValue: number | string;
  unit: string;
  displayValue: string;
  trendDirection: "up" | "down" | "flat";
  trendMagnitude: string;
  confidenceClass: "Measured" | "Estimated" | "Modeled" | "Reported" | "Calculated";
  sourceQuality: string;
  sourceName: string;
  sourceUrl: string;
  methodologyNote: string;
  lastUpdated: string;
  updateCadence: string;
  whyItMatters: string;
  annualVelocityPct: number;
  indexWeight: number;
  weightedContribution: number;
}

export const CANONICAL_LEV_KPI_METRICS: LevKpiVelocityMetric[] = [
  {
    id: "kpi-lev-readiness",
    name: "LEV Readiness Index (Composite Bridge)",
    shortLabel: "LEV Velocity Bridge",
    currentValue: 26.8,
    unit: "Index (0-100)",
    displayValue: "26.8 / 100",
    trendDirection: "up",
    trendMagnitude: "+2.8 pts (Nov 2026 Pulse)",
    confidenceClass: "Calculated",
    sourceQuality: "Tier 1 Multi-Model Synthesis",
    sourceName: "FutureGraph × LEVL Trajectory & AGI Futures",
    sourceUrl: "https://www.levlhealth.com/newsletter/edition-1",
    methodologyNote:
      "Composite index measuring proximity to the actuarial intercept where annual biological damage accumulation (Pace of Aging ~0.66 bio-yr/yr in 99th-pct cohorts) is fully offset by clinical rejuvenation velocity (>= 1.0 yr/yr).",
    lastUpdated: "2026-11-05",
    updateCadence: "Weekly (Outpace Aging Sync)",
    whyItMatters:
      "Tracks the macro crossover where living cohorts add more than one year of healthy remaining life expectancy per calendar year.",
    annualVelocityPct: 28.5,
    indexWeight: 1.0,
    weightedContribution: 28.5,
  },
  {
    id: "kpi-cellular-reprogramming",
    name: "In Vivo Partial Cellular Reprogramming",
    shortLabel: "Epigenetic Reset (OSK)",
    currentValue: 2,
    unit: "Stage (1-4)",
    displayValue: "NHP Safety / IND Prep",
    trendDirection: "up",
    trendMagnitude: "Zero teratoma at 18m in NHP (OSK)",
    confidenceClass: "Measured",
    sourceQuality: "Tier 1 Preclinical & IND",
    sourceName: "Life Biosciences / Retro Bio / Altos Labs",
    sourceUrl: "https://life-biosciences.com/",
    methodologyNote:
      "Tracks clinical translation of inducible Yamanaka factor (OSK) and chemical reprogramming cocktails from murine lifespan extension to non-human primate (NHP) optic nerve restoration and human Phase 1 IND filings.",
    lastUpdated: "2026-11-05",
    updateCadence: "Quarterly / Milestone",
    whyItMatters:
      "Partial epigenetic reprogramming resets cellular methylation age without erasing somatic cell identity, forming the core 2030s rejuvenation wave.",
    annualVelocityPct: 32.0,
    indexWeight: 1.0,
    weightedContribution: 32.0,
  },
  {
    id: "kpi-epigenetic-clock-validation",
    name: "Epigenetic Clock Surrogate Validation (TranslAGE)",
    shortLabel: "Biomarker Clock Trials",
    currentValue: 51,
    unit: "Human Trials ($85/assay)",
    displayValue: "51 Human RCTs • $85/assay",
    trendDirection: "up",
    trendMagnitude: "DunedinPACE & PCGrimAge validated across 51 trials",
    confidenceClass: "Measured",
    sourceQuality: "Tier 1 Nature Medicine Benchmark",
    sourceName: "Nature Medicine (TranslAGE) & ARPA-H PROSPR",
    sourceUrl: "https://doi.org/10.1038/s41591-026-04562-9",
    methodologyNote:
      "Combines the TranslAGE standardized benchmark across 51 longitudinal human interventional studies (16 clocks, 94 DNAm biomarkers) with the annualized drop in clinical methylation assay cost.",
    lastUpdated: "2026-11-05",
    updateCadence: "Weekly (Outpace Aging Sync)",
    whyItMatters:
      "Validated surrogate aging clocks compress human longevity clinical trial readouts from 10-year mortality studies down to 6-to-12-month biomarker windows.",
    annualVelocityPct: 38.0,
    indexWeight: 0.9,
    weightedContribution: 34.2,
  },
  {
    id: "kpi-senolytics-clinical",
    name: "Senolytics & Immune Senescence Clearance",
    shortLabel: "Senolytic Therapeutics",
    currentValue: 2.5,
    unit: "Phase / Platform",
    displayValue: "Phase 2 + Nanovaccines",
    trendDirection: "up",
    trendMagnitude: "HR 0.28 survival gain in Gpnmb+ nanovaccine",
    confidenceClass: "Measured",
    sourceQuality: "Tier 1 Clinical & Advanced Science",
    sourceName: "Advanced Science (Oct 2026) / Unity / Rubedo",
    sourceUrl: "https://doi.org/10.1002/advs.78545",
    methodologyNote:
      "Tracks Phase 2 human senolytic trials, BCL-xL PROTAC degraders, and bi-adjuvant spider-silk nanovaccines (CK5-GC-NV) that mobilize CD8+ T cells against Gpnmb+ senescent cells (extending murine median survival from 79 to 91 weeks, HR = 0.28).",
    lastUpdated: "2026-11-05",
    updateCadence: "Weekly (Outpace Aging Sync)",
    whyItMatters:
      "Clearing senescent cells eliminates chronic inflammatory SASP signaling without continuous daily small-molecule toxicity.",
    annualVelocityPct: 26.0,
    indexWeight: 0.85,
    weightedContribution: 22.1,
  },
  {
    id: "kpi-nad-salvage-proteostasis",
    name: "Proteostasis & NAD+ Salvage Enzyme Preservation",
    shortLabel: "NAMPT / AEP Blockade",
    currentValue: 17.0,
    unit: "% Murine Lifespan Gain",
    displayValue: "+17% Lifespan (AEP/NAMPT)",
    trendDirection: "up",
    trendMagnitude: "24m → 28m murine lifespan via #11a AEP blockade",
    confidenceClass: "Measured",
    sourceQuality: "Tier 1 Peer-Reviewed (iScience)",
    sourceName: "iScience (Oct 2026) / Calico / Buck Institute",
    sourceUrl: "https://www.cell.com/iscience/fulltext/S2589-0042(26)03373-0",
    methodologyNote:
      "Measures enzymatic NAD+ salvage preservation via oral asparaginyl endopeptidase (AEP) inhibition (#11a), blocking age-driven cleavage of NAMPT at N164/N335 and extending aged mouse lifespan from 24 to 28 months (+17%).",
    lastUpdated: "2026-11-05",
    updateCadence: "Weekly (Outpace Aging Sync)",
    whyItMatters:
      "Protecting the rate-limiting NAMPT enzyme restores endogenous NAD+ and sirtuin DNA repair far more durably than bolus precursor supplementation alone.",
    annualVelocityPct: 22.5,
    indexWeight: 0.8,
    weightedContribution: 18.0,
  },
  {
    id: "kpi-neuro-glial-rejuvenation",
    name: "Glial Autophagy & Microglial Lipid Remodeling",
    shortLabel: "Neuro-Glial Clearance",
    currentValue: 66.0,
    unit: "% Lipid/Cytokine Reduction",
    displayValue: "FGF13 + PLA2G2F Rescue",
    trendDirection: "up",
    trendMagnitude: "-66% microglial lipid load & lower systemic IL-6",
    confidenceClass: "Measured",
    sourceQuality: "Tier 1 Nature Neuroscience & Aging Cell",
    sourceName: "Nature Neuroscience & Aging Cell (Oct 2026)",
    sourceUrl: "https://doi.org/10.1038/s41593-026-02465-z",
    methodologyNote:
      "Tracks central-to-peripheral brain rejuvenation via astrocyte FGF13/Phafin2 lysosomal autophagy restoration (lowering blood IL-6/IFN-gamma) and neuronal PLA2G2F phospholipase delivery (clearing APOE4/aged microglial lipid droplets by 66%).",
    lastUpdated: "2026-11-05",
    updateCadence: "Weekly (Outpace Aging Sync)",
    whyItMatters:
      "Proves that restoring glial waste clearance simultaneously rescues memory and suppresses systemic inflammaging across peripheral organs.",
    annualVelocityPct: 24.0,
    indexWeight: 0.8,
    weightedContribution: 19.2,
  },
  {
    id: "kpi-omics-genome-cost",
    name: "Multi-Omics & Whole-Genome Sequencing Efficiency",
    shortLabel: "Omics Cost Velocity",
    currentValue: 100,
    unit: "USD / WGS",
    displayValue: "$100 WGS • $240 Multi-Omic",
    trendDirection: "down",
    trendMagnitude: "68% annualized cost-throughput improvement",
    confidenceClass: "Measured",
    sourceQuality: "Tier 1 Industry & NHGRI",
    sourceName: "NHGRI / Ultima Genomics / Illumina",
    sourceUrl: "https://www.genome.gov/about-genomics/fact-sheets/DNA-Sequencing-Costs-Data",
    methodologyNote:
      "Tracks the combined cost curve of 30x whole-genome sequencing ($100 floor) plus high-plex plasma proteomics (7,000+ SomaScan/Olink proteins) and single-cell transcriptomics.",
    lastUpdated: "2026-11-05",
    updateCadence: "Quarterly",
    whyItMatters:
      "Ultra-low-cost longitudinal multi-omics powers both AI virtual-cell training sets and personal Pace-of-Aging protocol feedback loops.",
    annualVelocityPct: 68.0,
    indexWeight: 0.8,
    weightedContribution: 54.4,
  },
  {
    id: "kpi-gene-therapies",
    name: "FDA & EMA Approved Gene & RNA Therapies",
    shortLabel: "Approved Gene Therapies",
    currentValue: 28,
    unit: "Approved Therapies",
    displayValue: "28 Approved (+6 YoY)",
    trendDirection: "up",
    trendMagnitude: "+27% YoY clinical clearances",
    confidenceClass: "Measured",
    sourceQuality: "Tier 1 Regulatory Registry",
    sourceName: "FDA CBER / ASGCT Pipeline Report",
    sourceUrl: "https://www.fda.gov/vaccines-blood-biologics/cellular-gene-therapy-products",
    methodologyNote:
      "Total cumulative FDA and EMA commercial approvals for in vivo and ex vivo gene, CRISPR base-editing, and programmable RNA therapies.",
    lastUpdated: "2026-11-05",
    updateCadence: "Quarterly",
    whyItMatters:
      "Validates the viral and lipid nanoparticle (LNP) delivery vectors required to administer systemic longevity gene therapies.",
    annualVelocityPct: 30.0,
    indexWeight: 0.75,
    weightedContribution: 22.5,
  },
  {
    id: "kpi-organ-tissue-engineering",
    name: "Xenotransplantation & Bioengineered Organ Replacement",
    shortLabel: "Organ Replacement",
    currentValue: 2,
    unit: "Clinical Stage",
    displayValue: "FDA Phase 1/2 Pig Kidney Trials",
    trendDirection: "up",
    trendMagnitude: "Multi-month 69-gene-edited porcine graft survival",
    confidenceClass: "Measured",
    sourceQuality: "Tier 1 Clinical Trial",
    sourceName: "eGenesis / United Therapeutics / FDA",
    sourceUrl: "https://egenesisbio.com/",
    methodologyNote:
      "Tracks clinical survival of multiplex CRISPR-edited porcine kidneys/hearts (retroviral inactivation + human complement/coagulation transgenes) alongside 3D vascularized bioprinting.",
    lastUpdated: "2026-11-05",
    updateCadence: "Quarterly",
    whyItMatters:
      "Provides a structural replacement failsafe for end-stage organ fibrosis while systemic molecular rejuvenation matures.",
    annualVelocityPct: 21.0,
    indexWeight: 0.7,
    weightedContribution: 14.7,
  },
  {
    id: "kpi-cell-therapies",
    name: "Approved Stem, NK & Engineered Cell Therapies",
    shortLabel: "Approved Cell Therapies",
    currentValue: 74,
    unit: "Approved Therapies",
    displayValue: "74 Approved Globally",
    trendDirection: "up",
    trendMagnitude: "+20% YoY regenerative & CAR-T clearances",
    confidenceClass: "Measured",
    sourceQuality: "Tier 1 Regulatory Registry",
    sourceName: "FDA CBER / Alliance for Regenerative Medicine",
    sourceUrl: "https://alliancerm.org/",
    methodologyNote:
      "Tracks cumulative regulatory approvals of autologous/allogeneic CAR-T, iPSC-derived progenitor cells, and NK immune rejuvenation infusions.",
    lastUpdated: "2026-11-05",
    updateCadence: "Quarterly",
    whyItMatters:
      "Scalable iPSC and immune cell manufacturing directly enables thymic, hematopoietic, and tissue stem-cell replenishment.",
    annualVelocityPct: 20.0,
    indexWeight: 0.65,
    weightedContribution: 13.0,
  },
  {
    id: "kpi-longevity-clinical-trials",
    name: "Active Gerotherapeutic & Healthspan Clinical Trials",
    shortLabel: "Longevity Clinical Trials",
    currentValue: 194,
    unit: "Active Trials",
    displayValue: "194 Active Trials",
    trendDirection: "up",
    trendMagnitude: "+18.5% YoY interventional aging trials",
    confidenceClass: "Measured",
    sourceQuality: "Tier 1 Clinical Registry",
    sourceName: "ClinicalTrials.gov / XPRIZE Healthspan",
    sourceUrl: "https://clinicaltrials.gov/",
    methodologyNote:
      "Count of registered Phase 1-3 human interventional trials explicitly targeting biological aging pathways, multimorbidity prevention, or XPRIZE Healthspan functional reversal endpoints.",
    lastUpdated: "2026-11-05",
    updateCadence: "Monthly",
    whyItMatters:
      "Measures the real-world clinical pipeline throughput translating geroscience discoveries into human protocols.",
    annualVelocityPct: 18.5,
    indexWeight: 0.65,
    weightedContribution: 12.025,
  },
  {
    id: "kpi-cancer-5yr-survival",
    name: "5-Year All-Cancer Composite Survival Rate",
    shortLabel: "All-Cancer 5-Yr Survival",
    currentValue: 69.8,
    unit: "% Survival",
    displayValue: "69.8%",
    trendDirection: "up",
    trendMagnitude: "+1.2% YoY (ctDNA biopsy + mRNA vaccines)",
    confidenceClass: "Measured",
    sourceQuality: "Tier 1 Epidemiological Registry",
    sourceName: "NCI SEER / American Cancer Society 2026",
    sourceUrl: "https://seer.cancer.gov/",
    methodologyNote:
      "Age-adjusted 5-year relative survival across all cancer sites, accelerated by cell-free DNA multi-cancer early detection (MCED) and personalized neoantigen mRNA immunotherapies.",
    lastUpdated: "2026-11-05",
    updateCadence: "Annual",
    whyItMatters:
      "Oncogenesis is a primary age-related mortality bottleneck; intercepting solid tumors at Stage I via liquid biopsy is essential to reaching actuarial LEV.",
    annualVelocityPct: 1.2,
    indexWeight: 0.9,
    weightedContribution: 1.08,
  },
  {
    id: "kpi-cancer-early-stage-panel",
    name: "Major Solid Tumor Survival Index (Lung, Breast, Colorectal)",
    shortLabel: "Solid Tumor Survival",
    currentValue: 74.2,
    unit: "% Weighted Survival",
    displayValue: "74.2% Composite (Lung 28.4%)",
    trendDirection: "up",
    trendMagnitude: "+2.1% YoY (targeted ADCs & early screening)",
    confidenceClass: "Measured",
    sourceQuality: "Tier 1 Epidemiological Registry",
    sourceName: "NCI SEER Explorer",
    sourceUrl: "https://seer.cancer.gov/statistics-network/explorer/",
    methodologyNote:
      "Consolidated survival index across the three highest-mortality solid tumors: Lung & Bronchus (28.4%, up +1.8% YoY), Breast (91.4%), and Colorectal (65.4%). Consolidates previously separate organ survival sub-rows.",
    lastUpdated: "2026-11-05",
    updateCadence: "Annual",
    whyItMatters:
      "Tracks therapeutic progress in metastatic solid tumors that historically capped human healthspan in the 7th and 8th decades.",
    annualVelocityPct: 2.1,
    indexWeight: 0.5,
    weightedContribution: 1.05,
  },
  {
    id: "kpi-cryonics-biostasis",
    name: "Biostasis & Reversible Cryopreservation Readiness",
    shortLabel: "Biostasis & Cryonics",
    currentValue: 5420,
    unit: "Signed Members (~610 Preserved)",
    displayValue: "5,420 Members • ~610 Patients",
    trendDirection: "up",
    trendMagnitude: "+8.5% YoY vitrification & nanowarming R&D",
    confidenceClass: "Reported",
    sourceQuality: "Tier 2 Organizational Census",
    sourceName: "Alcor / Tomorrow Biostasis / Cryonics Institute",
    sourceUrl: "https://www.alcor.org/",
    methodologyNote:
      "Consolidated metric tracking funded biostasis memberships (~5,420 globally), cryopreserved patients (~610), and cryoprotectant toxicity/nanowarming organ recovery milestones.",
    lastUpdated: "2026-11-05",
    updateCadence: "Quarterly",
    whyItMatters:
      "Serves as the Ambulance to Future Medicine (Plan B bridge) for individuals whose chronological age precedes clinical LEV intercept.",
    annualVelocityPct: 8.5,
    indexWeight: 0.25,
    weightedContribution: 2.125,
  },
];

export interface LevWeeklyBreakthrough {
  id: string;
  title: string;
  category: "clinical_trial" | "biomarker_clock" | "ai_biotech" | "market_shift" | "expert_revision";
  summary: string;
  sourceUrl: string;
  sourceLabel: string;
  /** Conservative Bayesian shift applied to 99th-percentile LEV date (in years; negative = pulls LEV closer) */
  delta99thLevYears: number;
  /** Conservative Bayesian shift applied to 99th-percentile Pace of Aging (in bio-yr/yr; negative = slower aging) */
  deltaPoA99th: number;
  /** Conservative Bayesian shift applied to 80th-percentile Pace of Aging (in bio-yr/yr; negative = slower aging) */
  deltaPoA80th: number;
}

export interface LevWeeklyPulse {
  id: string;
  weekOf: string; // YYYY-MM-DD
  issueLabel: string;
  newsletterTitle: string;
  newsletterUrl: string;
  authorOrSource: string;
  predictionMarketsSummary: string;
  expertConsensusSummary: string;
  breakthroughsSummary: string;
  breakthroughs: LevWeeklyBreakthrough[];
  /** Optional KPI velocity updates pushed by this weekly issue */
  kpiUpdates?: LevKpiVelocityUpdate[];
  /** Net conservative Bayesian shift applied by this week's pulse */
  netWeeklyDelta: {
    /** Days shifted on 99th-Pct LEV intercept (negative = pulled closer) */
    days99thLevShift: number;
    /** Days shifted on 80th-Pct LEV intercept (negative = pulled closer) */
    days80thLevShift: number;
    /** Shift in 99th-Pct intrinsic Pace of Aging (bio-yr/yr) */
    poa99thShift: number;
    /** Shift in 80th-Pct intrinsic Pace of Aging (bio-yr/yr) */
    poa80thShift: number;
  };
}

/**
 * Canonical Weekly Newsletter Pulse Log.
 * New issues pushed via `POST /api/v1/lev/weekly-pulse` (or added here)
 * automatically feed into `computeLevDashboard()` and render in both
 * FutureGraph (`/lev`), `levlhealth.com/newsletter`, and `agifutures.org/singularity-tracker`.
 */
export const LEV_WEEKLY_PULSES: LevWeeklyPulse[] = [
  {
    id: "pulse-2026-outpace-06",
    weekOf: "2026-12-17",
    issueLabel: "Outpace Aging • Edition #6 (Dec 17, 2026)",
    newsletterTitle:
      "Whole-Body Rejuvenation Switches, Brain Methylation Clocks, and Fasting-Activated Resilience Genes",
    newsletterUrl: "https://www.levlhealth.com/newsletter/edition-6",
    authorOrSource: "Outpace Aging • LEVL Weekly Longevity Roundup",
    predictionMarketsSummary:
      "Metaculus #6592 (152 forecasters, 679 forecasts) held steady near mid-2053 while Manifold LEV markets priced 33.8% by 2036, 47.8% for a living human, 10.6% before 2030, and 30.0% for 12-month mouse rejuvenation; five peer-reviewed breakthroughs pulled our Optimal Protocol (99th-percentile) LEV estimate 18 days closer into February 2036 (and 12 days closer into October 2041 for Active Health 80th-percentile adopters).",
    expertConsensusSummary:
      "Longevity research this week bridged whole-organism cell reprogramming, human brain epigenetic mediation, blood-based Alzheimer's phenotyping, an interpretable metabolic blood clock across 29,390 people, and acute fasting's activation of genetically encoded longevity resilience.",
    breakthroughsSummary:
      "Five peer-reviewed studies mapped biological age reversal and measurable aging clocks across organisms and human cohorts: Cell decoded how the immortal jellyfish Turritopsis dohrnii resets adult cells back to youth by remodeling DNA packaging (chromatin) and quieting the conserved RAS and PI3K/AKT growth pathway; Nature Aging profiled 1,057 human prefrontal cortex samples aged 1 to 106, proving chemical DNA tags (methylation across 899 CpG sites) carry 27.9% of chronological aging's effect on Alzheimer's brain damage; Nature Aging trained blood-protein models on 1,611 deeply phenotyped adults and scaled them to 18,925 participants, lifting Alzheimer's precision-recall by 17.8% over protein levels alone; Aging Cell built an interpretable NMR blood-metabolite clock across 29,390 people aged 7 to 106 (r = 0.88) led by albumin and inflammation marker ESR, showing remission sheds ~3 years of metabolic distortion; and Aging Cell modeled genetic longevity resilience across 2.61 million effective genomes, finding a 26-hour fast shifts 470 genes (over 11x more than mild intermittent fasting) and activates the human longevity gene ADH1B.",
    breakthroughs: [
      {
        id: "bt-outpace-06-1",
        title: "Whole-Body Rejuvenation in Immortal Jellyfish Triggered by Quieting the RAS/PI3K/AKT Growth Pathway",
        category: "ai_biotech",
        summary:
          "Mapping single-cell gene activity and DNA packaging during Turritopsis dohrnii life-cycle reversal showed adult cells directly transform back into youthful tissue when chromatin-remodeling histone enzymes and the conserved RAS/PI3K/AKT nutrient-growth pathway are inhibited.",
        sourceUrl: "https://doi.org/10.1016/j.cell.2026.10.048",
        sourceLabel: "Cell (Dec 10, 2026)",
        delta99thLevYears: -0.011,
        deltaPoA99th: -0.0005,
        deltaPoA80th: -0.0003,
      },
      {
        id: "bt-outpace-06-2",
        title: "Human Brain Epigenetic Tags Mediate 27.9% of How Chronological Aging Drives Alzheimer's Damage (N = 1,057)",
        category: "biomarker_clock",
        summary:
          "Profiling 1,057 human prefrontal cortex brains aged 1 to 106 years identified 899 DNA methylation sites tied to Alzheimer's pathology and showed tissue-specific brain epigenetic changes carry 27.9% of aging's causal toll on neurodegeneration.",
        sourceUrl: "https://doi.org/10.1038/s43587-026-01284-y",
        sourceLabel: "Nature Aging (Dec 16, 2026)",
        delta99thLevYears: -0.01,
        deltaPoA99th: -0.0005,
        deltaPoA80th: -0.0004,
      },
      {
        id: "bt-outpace-06-3",
        title: "Blood Protein Phenotype Models Scaled Across 18,925 Adults Improve Brain Risk Detection by 17.8%",
        category: "biomarker_clock",
        summary:
          "By training machine-learning models on 1,611 deeply studied ROSMAP participants (~100 clinical and brain traits) and applying them across 18,925 global plasma samples, researchers improved Alzheimer's risk precision-recall by 17.8% and separated APOE ε4 and tau trajectories.",
        sourceUrl: "https://doi.org/10.1038/s43587-026-01280-2",
        sourceLabel: "Nature Aging (Dec 15, 2026)",
        delta99thLevYears: -0.01,
        deltaPoA99th: -0.0005,
        deltaPoA80th: -0.0004,
      },
      {
        id: "bt-outpace-06-4",
        title: "Interpretable Blood Metabolic Clock Across 29,390 People Links Albumin and Inflammation to Biological Age",
        category: "biomarker_clock",
        summary:
          "Using serum nuclear magnetic resonance (NMR) across 29,390 people aged 7 to 106 and 3,882 patients across 11 diseases, an interpretable blood clock (r = 0.88) identified low albumin and elevated ESR inflammation as primary metabolic aging drivers that partially reverse (~3 years) during disease remission.",
        sourceUrl: "https://doi.org/10.1111/acel.70886",
        sourceLabel: "Aging Cell (Dec 14, 2026)",
        delta99thLevYears: -0.01,
        deltaPoA99th: -0.0005,
        deltaPoA80th: -0.0004,
      },
      {
        id: "bt-outpace-06-5",
        title: "26-Hour Acute Fasting Activates 470 Genes and Human Longevity Resilience Gene ADH1B (2.61M Genome Model)",
        category: "clinical_trial",
        summary:
          "Modeling shared longevity genetics across 2.61 million effective genomes showed a 26-hour fast shifts 470 human genes (more than 11x broader than chronic intermittent fasting's 23 to 41 genes) and activates the longevity-linked ADH1B variant rs1229984.",
        sourceUrl: "https://doi.org/10.1111/acel.70884",
        sourceLabel: "Aging Cell (Dec 14, 2026)",
        delta99thLevYears: -0.009,
        deltaPoA99th: -0.0004,
        deltaPoA80th: -0.0003,
      },
    ],
    kpiUpdates: [
      {
        id: "kpi-lev-readiness",
        annualVelocityPct: 31.8,
        displayValue: "29.4 / 100",
        trendMagnitude: "+0.6 pts WoW (+5.4 pts Nov-Dec Pulse)",
        lastUpdated: "2026-12-17",
      },
      {
        id: "kpi-cellular-reprogramming",
        annualVelocityPct: 36.8,
        displayValue: "OSK + Whole-Body RAS/PI3K Reset",
        trendMagnitude: "Chromatin remodeling + RAS/PI3K/AKT inhibition drives full tissue rejuvenation (Cell)",
        lastUpdated: "2026-12-17",
      },
      {
        id: "kpi-epigenetic-clock-validation",
        annualVelocityPct: 40.8,
        displayValue: "51 RCTs + 1,057 Brains + 29K NMR",
        trendMagnitude: "Brain DNAm mediates 27.9% AD pathology + 29,390-person blood NMR clock",
        lastUpdated: "2026-12-17",
      },
      {
        id: "kpi-nad-salvage-proteostasis",
        annualVelocityPct: 25.1,
        displayValue: "Acute Fast ADH1B + Albumin Axis",
        trendMagnitude: "26h fast shifts 470 genes (11x chronic IF) + albumin/ESR clock drivers",
        lastUpdated: "2026-12-17",
      },
      {
        id: "kpi-longevity-clinical-trials",
        annualVelocityPct: 22.0,
        displayValue: "206 Active Trials",
        trendMagnitude: "+22.0% YoY + 18,925-patient plasma proteomics phenotyping",
        lastUpdated: "2026-12-17",
      },
    ],
    netWeeklyDelta: {
      days99thLevShift: -18,
      days80thLevShift: -12,
      poa99thShift: -0.0024,
      poa80thShift: -0.0018,
    },
  },
  {
    id: "pulse-2026-outpace-05",
    weekOf: "2026-12-10",
    issueLabel: "Outpace Aging • Edition #5 (Dec 10, 2026)",
    newsletterTitle:
      "Brain Cleanup Cells Recharged, Stiff Heart Failure Reversed, and 24-Month Human Calorie Restriction Decoded",
    newsletterUrl: "https://www.levlhealth.com/newsletter/edition-5",
    authorOrSource: "Outpace Aging • LEVL Weekly Longevity Roundup",
    predictionMarketsSummary:
      "Metaculus #6592 (152 forecasters, 679 forecasts) held steady near mid-2053 while Manifold LEV markets priced 33.9% by 2036, 47.8% for a living human, 10.6% before 2030, and 30.0% for 12-month mouse rejuvenation; five peer-reviewed breakthroughs pulled our Optimal Protocol (99th-percentile) LEV estimate 20 days closer to March 2036 (and 13 days closer into October 2041 for Active Health 80th-percentile adopters).",
    expertConsensusSummary:
      "Longevity research this week unified brain immune cleanup, heart muscle energy remodeling, vascular immune memory, and human calorie restriction, showing that targeted metabolic switches can clear aging bottlenecks in living organs while olive polyphenols strengthen cellular antioxidant defenses.",
    breakthroughsSummary:
      "Five peer-reviewed studies advanced multi-organ healthspan and brain resilience: Nature showed that blocking an age-activated DNA-sensing alarm (cGAS-STING) restores the MEF2C gene switch in brain cleanup cells (microglia), cutting amyloid plaques and improving spatial memory in aged mice and human stem-cell microglia; Cell demonstrated that slowing the methionine salvage pathway (by deleting MTAP, restricting dietary methionine, or dosing methylthioadenosine) resets heart epigenetics and reverses heart failure with preserved ejection fraction (HFpEF); Nature Cardiovascular Research revealed that past high blood pressure stamps a 14-week inflammatory memory onto bone marrow stem cells via the Dectin-1 receptor, accelerating artery plaque until Dectin-1 is blocked; Aging Cell analyzed blood serum from 177 adults in the 24-month CALERIE randomized trial, proving calorie restriction lowers thyroid hormone T3 by 22.7% and shifts young human cells into a stress-free energy-saving metabolic state; and Aging Cell showed that the olive-oil polyphenol ligstroside binds and boosts the antioxidant enzyme PRDX1 (327.9% peak activity), extending worm lifespan and improving memory and physical stamina in aged mice.",
    breakthroughs: [
      {
        id: "bt-outpace-05-1",
        title: "Blocking Brain Immune Alarm cGAS-STING Restores Microglial Plaque Clearing and Memory",
        category: "ai_biotech",
        summary:
          "As the brain ages, the innate DNA-sensing alarm cGAS-STING turns on chronically inside microglia (the brain's immune cleanup cells), shutting down the MEF2C gene switch needed to clear toxic amyloid plaques; blocking STING in aged mice restored MEF2C activity, shrank plaque burden, and improved spatial memory, matching human Alzheimer's brain and stem-cell microglia.",
        sourceUrl: "https://doi.org/10.1038/s41586-026-11362-1",
        sourceLabel: "Nature (Dec 9, 2026)",
        delta99thLevYears: -0.013,
        deltaPoA99th: -0.0006,
        deltaPoA80th: -0.0004,
      },
      {
        id: "bt-outpace-05-2",
        title: "Slowing the Methionine Salvage Pathway Resets Heart Epigenetics and Reverses Stiff Heart Failure (HFpEF)",
        category: "clinical_trial",
        summary:
          "Heart failure with preserved ejection fraction (HFpEF, where aging heart muscle grows too stiff to relax properly) is driven by overactive methionine recycling; deleting its gatekeeper enzyme MTAP, restricting dietary methionine, or dosing methylthioadenosine remodeled heart DNA methylation and reversed HFpEF in preclinical rodent models.",
        sourceUrl: "https://doi.org/10.1016/j.cell.2026.11.021",
        sourceLabel: "Cell (Dec 7, 2026)",
        delta99thLevYears: -0.014,
        deltaPoA99th: -0.0006,
        deltaPoA80th: -0.0004,
      },
      {
        id: "bt-outpace-05-3",
        title: "Past High Blood Pressure Stamps a 14-Week Plaque-Driving Immune Memory Onto Bone Marrow Stem Cells",
        category: "clinical_trial",
        summary:
          "Blood pressure hormone angiotensin II reprograms bone marrow blood-forming stem cells via the Dectin-1 receptor, producing inflammatory monocytes that accelerate artery plaque for up to 14 weeks even after blood pressure normalizes; blocking Dectin-1 erased this residual cardiovascular risk in mice.",
        sourceUrl: "https://doi.org/10.1038/s44161-026-00915-2",
        sourceLabel: "Nature Cardiovascular Research (Dec 9, 2026)",
        delta99thLevYears: -0.01,
        deltaPoA99th: -0.0005,
        deltaPoA80th: -0.0004,
      },
      {
        id: "bt-outpace-05-4",
        title: "24-Month Human CALERIE Trial (n = 177) Shows Calorie Restriction Serum Shifts Cells Into Energy-Saving Mode",
        category: "biomarker_clock",
        summary:
          "Exposing human cells to blood serum from 177 healthy non-obese adults in the 24-month CALERIE randomized trial (121 calorie-restricted vs. 56 control) lowered thyroid hormone T3 by 22.7% and dialed down basal (p = 0.0174) and maximal (p = 0.0092) mitochondrial burn in young donor cells without membrane leak or stress, while 72-year-old donor cells lost responsiveness.",
        sourceUrl: "https://doi.org/10.1111/acel.70867",
        sourceLabel: "Aging Cell (Dec 2026)",
        delta99thLevYears: -0.009,
        deltaPoA99th: -0.0005,
        deltaPoA80th: -0.0004,
      },
      {
        id: "bt-outpace-05-5",
        title: "Olive-Oil Polyphenol Ligstroside Boosts Antioxidant Enzyme PRDX1 (328%) to Extend Worm Lifespan and Mouse Healthspan",
        category: "clinical_trial",
        summary:
          "Natural olive polyphenol ligstroside binds directly to the cellular antioxidant enzyme peroxiredoxin 1 (PRDX1, KD = 397.4 nM), boosting its peroxide-clearing activity to 327.9% of baseline, extending C. elegans median lifespan and oxidative stress survival (+25%), and improving memory and stamina in aged mice over 3 months.",
        sourceUrl: "https://doi.org/10.1111/acel.70879",
        sourceLabel: "Aging Cell (Dec 2026)",
        delta99thLevYears: -0.009,
        deltaPoA99th: -0.0004,
        deltaPoA80th: -0.0003,
      },
    ],
    kpiUpdates: [
      {
        id: "kpi-lev-readiness",
        annualVelocityPct: 31.2,
        displayValue: "28.8 / 100",
        trendMagnitude: "+0.7 pts WoW (+4.8 pts Nov-Dec Pulse)",
        lastUpdated: "2026-12-10",
      },
      {
        id: "kpi-neuro-glial-rejuvenation",
        annualVelocityPct: 29.5,
        displayValue: "cGAS-STING + HypoAD Rescue",
        trendMagnitude: "Blocking STING restores brain microglia MEF2C plaque clearing (Nature)",
        lastUpdated: "2026-12-10",
      },
      {
        id: "kpi-cellular-reprogramming",
        annualVelocityPct: 36.0,
        displayValue: "OSK + Heart Epigenome Reset",
        trendMagnitude: "Methionine salvage tuning resets heart chromatin to reverse HFpEF (Cell)",
        lastUpdated: "2026-12-10",
      },
      {
        id: "kpi-nad-salvage-proteostasis",
        annualVelocityPct: 24.5,
        displayValue: "PRDX1 + CALERIE Metabolic Shift",
        trendMagnitude: "Olive ligstroside boosts PRDX1 328% + 24-month human CR T3 conservation",
        lastUpdated: "2026-12-10",
      },
      {
        id: "kpi-longevity-clinical-trials",
        annualVelocityPct: 21.5,
        displayValue: "204 Active Trials",
        trendMagnitude: "+21.5% YoY + 177-adult 24-month CALERIE serum bioenergetics",
        lastUpdated: "2026-12-10",
      },
    ],
    netWeeklyDelta: {
      days99thLevShift: -20,
      days80thLevShift: -13,
      poa99thShift: -0.0026,
      poa80thShift: -0.0019,
    },
  },
  {
    id: "pulse-2026-outpace-04",
    weekOf: "2026-12-03",
    issueLabel: "Outpace Aging • Edition #4 (Dec 3, 2026)",
    newsletterTitle:
      "Artificial Cohesin Restores Aged Egg Accuracy to 74%, RABIT Infers Proteomes Across 1.48M Patients, and Exercise Acidification Signals Multi-Organ Senescence",
    newsletterUrl: "https://www.levlhealth.com/newsletter/edition-4",
    authorOrSource: "Outpace Aging • LEVL Weekly Longevity Roundup",
    predictionMarketsSummary:
      "Metaculus #6592 (152 forecasters) held near mid-2053 while Manifold LEV markets priced 33.8% by 2036, 47.8% for a living human, and 10.6% before 2030; five peer-reviewed breakthroughs pulled our Optimal Protocol (99th-percentile) LEV estimate 22 days closer to March 2036 (and 14 days closer to November 2041 for Active Health 80th-percentile adopters).",
    expertConsensusSummary:
      "Longevity research this week unified mechanical, reproductive, proteomic, and cross-species translational geroscience, showing that optimal physiological stress preserves osteocyte telomeres and mitochondrial resilience while excessive acidification triggers systemic EPDR1-LRP1 aging.",
    breakthroughsSummary:
      "Five peer-reviewed studies advanced multi-organ healthspan and clinical translation: Cell Metabolism linked excessive exercise-induced muscle acidification to YBX1 phase separation and EPDR1-LRP1 multi-organ senescence across THPA (n = 578) and UK Biobank (~456,000), blocked by oral sodium bicarbonate; Science engineered TALhesin to restore intact chromosome cohesion in aged mouse eggs from 46.7% to 74.1% (matching 74.7% young); Science Translational Medicine introduced RABIT to infer plasma proteomes from routine EHRs across 1.48M+ patients (+33.7% and +70.3% 5-year onset AUPRC); Aging Cell compared cMSCs, NMN (2.5 g q48h), and rapamycin (3 mg q48h) in 18 aged dogs, showing shared IL-6/TNF-alpha reduction and immunosenescence remodeling; and Advanced Science revealed that mechanical unloading disrupts MACF1/beta-catenin/TCF7/TERT osteocyte telomere protection, rescued by bone-targeted AAV-DSS-Macf1 gene therapy.",
    breakthroughs: [
      {
        id: "bt-outpace-04-1",
        title: "Muscle Acidification Links Excessive Exercise to YBX1-EPDR1-LRP1 Multi-Organ Senescence (THPA & UK Biobank)",
        category: "clinical_trial",
        summary:
          "Population analyses in THPA (n = 578) and UK Biobank (~456,000) revealed a J-shaped exercise-aging curve; excessive muscle acidification triggered YBX1 phase separation, EPDR1 secretion, and LRP1 fibroblast senescence, prevented in mice by oral sodium bicarbonate.",
        sourceUrl: "https://doi.org/10.1016/j.cmet.2026.11.005",
        sourceLabel: "Cell Metabolism (Dec 2, 2026)",
        delta99thLevYears: -0.011,
        deltaPoA99th: -0.0006,
        deltaPoA80th: -0.0005,
      },
      {
        id: "bt-outpace-04-2",
        title: "Engineered Separase-Cleavable TALhesin Restores Aged Mammalian Egg Chromosome Cohesion (46.7% to 74.1%)",
        category: "ai_biotech",
        summary:
          "Artificial chromosome tether TALhesin raised intact sister chromatid cohesion in aged mouse eggs from 46.7% to 74.1% (matching 74.7% young eggs) and successfully tethered human oocyte chromosomes.",
        sourceUrl: "https://doi.org/10.1126/science.aei5852",
        sourceLabel: "Science (Nov 26, 2026)",
        delta99thLevYears: -0.014,
        deltaPoA99th: -0.0005,
        deltaPoA80th: -0.0003,
      },
      {
        id: "bt-outpace-04-3",
        title: "RABIT AI Augments Routine EHRs With Inferred Plasma Proteomes Across 1.48M+ Patients (+33.7% to +70.3% AUPRC)",
        category: "biomarker_clock",
        summary:
          "Stanford's RABIT framework projected longitudinal EHRs into plasma proteomic space, boosting 5-year disease onset prediction across 14 conditions in n = 449,223 (+33.7% AUPRC) and n = 1,038,419 (+70.3% AUPRC) while tracking organ-specific biological aging.",
        sourceUrl: "https://doi.org/10.1126/scitranslmed.aeh7963",
        sourceLabel: "Science Translational Medicine (Nov 25, 2026)",
        delta99thLevYears: -0.016,
        deltaPoA99th: -0.0006,
        deltaPoA80th: -0.0005,
      },
      {
        id: "bt-outpace-04-4",
        title: "18-Dog Head-to-Head Trial Shows cMSCs, NMN, and Rapamycin Converge on Lower IL-6, TNF-alpha & Immunosenescence",
        category: "clinical_trial",
        summary:
          "Prospective comparison of intravenous cMSCs (5x10^7 cells), oral NMN (2.5 g q48h), and oral rapamycin (3 mg q48h) in 18 aged retired police dogs (~9 yrs) raised heart rate reserve, reduced IL-6 and TNF-alpha, and remodeled immunosenescence biomarkers CCRL2, TOX, PYCR1, and NRG2.",
        sourceUrl: "https://doi.org/10.1111/acel.70868",
        sourceLabel: "Aging Cell (Dec 1, 2026)",
        delta99thLevYears: -0.01,
        deltaPoA99th: -0.0005,
        deltaPoA80th: -0.0003,
      },
      {
        id: "bt-outpace-04-5",
        title: "Bone-Targeted AAV-DSS-Macf1 Restores MACF1-TCF7-TERT Telomere Homeostasis and Blocks Osteocyte Senescence",
        category: "ai_biotech",
        summary:
          "Mechanical unloading downregulates MACF1 to disrupt beta-catenin/TCF7-driven TERT transcription and trigger osteocyte telomere attrition; bone-targeted AAV-DSS-Macf1 gene therapy preserves telomeres and prevents bone loss.",
        sourceUrl: "https://doi.org/10.1002/advs.79017",
        sourceLabel: "Advanced Science (Nov 26, 2026)",
        delta99thLevYears: -0.009,
        deltaPoA99th: -0.0004,
        deltaPoA80th: -0.0002,
      },
    ],
    kpiUpdates: [
      {
        id: "kpi-lev-readiness",
        annualVelocityPct: 30.5,
        displayValue: "28.1 / 100",
        trendMagnitude: "+0.7 pts WoW (+4.1 pts Nov-Dec Pulse)",
        lastUpdated: "2026-12-03",
      },
      {
        id: "kpi-epigenetic-clock-validation",
        annualVelocityPct: 39.5,
        displayValue: "51 RCTs + 1.48M EHR Proteome",
        trendMagnitude: "RABIT EHR-proteome +33.7% to +70.3% AUPRC (Sci Transl Med)",
        lastUpdated: "2026-12-03",
      },
      {
        id: "kpi-nad-salvage-proteostasis",
        annualVelocityPct: 23.5,
        displayValue: "+17% AEP/NAMPT + Canine NMN/Rapa",
        trendMagnitude: "18-dog trial: NMN, Rapamycin & cMSCs lower IL-6 & TNF-alpha",
        lastUpdated: "2026-12-03",
      },
      {
        id: "kpi-gene-therapies",
        annualVelocityPct: 33.0,
        displayValue: "28 Approved + TALhesin & AAV-Macf1",
        trendMagnitude: "TALhesin 74.1% egg cohesion + AAV-DSS-Macf1 TERT bone rescue",
        lastUpdated: "2026-12-03",
      },
      {
        id: "kpi-longevity-clinical-trials",
        annualVelocityPct: 21.0,
        displayValue: "201 Active Trials",
        trendMagnitude: "+21.0% YoY + UK Biobank exercise-EPDR1 threshold",
        lastUpdated: "2026-12-03",
      },
    ],
    netWeeklyDelta: {
      days99thLevShift: -22,
      days80thLevShift: -14,
      poa99thShift: -0.0026,
      poa80thShift: -0.0018,
    },
  },
  {
    id: "pulse-2026-outpace-03",
    weekOf: "2026-11-26",
    issueLabel: "Outpace Aging • Edition #3 (Nov 26, 2026)",
    newsletterTitle:
      "Centenarian Microbiome Enzymes Restore Aged Metabolism, Senolytics Block Liver Tumors, and HypoAD Maps 614,403 Aging Brain Cells",
    newsletterUrl: "https://www.levlhealth.com/newsletter/edition-3",
    authorOrSource: "Outpace Aging • LEVL Weekly Longevity Roundup",
    predictionMarketsSummary:
      "Metaculus #6592 held near mid-2053 while Manifold LEV markets traded at 33.8% by 2036 and 47.8% for a living human; five peer-reviewed breakthroughs pulled our Optimal Protocol (99th-percentile) LEV estimate 20 days closer to April 2036 (and 13 days closer to November 2041 for Active Health 80th-percentile adopters).",
    expertConsensusSummary:
      "Geroscience teams converged on multi-system coordination this week, showing that microbiome bile-acid remodeling, senolytic liver surveillance, CD8 T-cell chromatin maintenance, and hypothalamic circadian resilience govern organ-level aging.",
    breakthroughsSummary:
      "Five peer-reviewed studies advanced metabolic, immune, and brain longevity: UC San Diego analyzed 125 centenarians and engineered bile salt hydrolase bacteria to improve insulin sensitivity and body composition in 82-week-old mice (Cell Metabolism); Nature Aging showed dasatinib plus quercetin clears senescent hepatocytes and Spp1+ macrophages to cut liver tumors; Science Immunology mapped 3-level CD8 T-cell chromatin drift and Fcgr2b+ CD8 Treg emergence; Nature built the 458-human MRI and 614,403-nucleus HypoAD atlas; and Nature Medicine tracked 219,000 people across 30 years to tie higher cognitive reserve to a 13% per-decade dementia drop.",
    breakthroughs: [
      {
        id: "bt-outpace-03-1",
        title: "Centenarian-Linked Microbial Bile Salt Hydrolase Improves Aged Mouse Insulin Sensitivity & Body Composition",
        category: "ai_biotech",
        summary:
          "Reanalysis of 125 centenarians and 155 controls linked bile salt hydrolase (BSH) activity to exceptional longevity; engineered native BSH bacteria improved insulin sensitivity at 20 weeks and fat-to-lean composition and mitochondrial function at 32 weeks in 82-week-old mice.",
        sourceUrl: "https://doi.org/10.1016/j.cmet.2026.10.016",
        sourceLabel: "Cell Metabolism (Nov 16, 2026)",
        delta99thLevYears: -0.012,
        deltaPoA99th: -0.0006,
        deltaPoA80th: -0.0004,
      },
      {
        id: "bt-outpace-03-2",
        title: "Intermittent Dasatinib Plus Quercetin Clears Senescent Liver Cells and Spp1+ Macrophages to Prevent Tumors",
        category: "clinical_trial",
        summary:
          "Aged livers fail to clear oncogene-induced senescent hepatocytes and accumulate Spp1+ macrophages; intermittent dasatinib and quercetin senolytic dosing restored surveillance and lowered liver tumor incidence in aged mice.",
        sourceUrl: "https://doi.org/10.1038/s43587-026-01275-z",
        sourceLabel: "Nature Aging (Nov 26, 2026)",
        delta99thLevYears: -0.016,
        deltaPoA99th: -0.0007,
        deltaPoA80th: -0.0005,
      },
      {
        id: "bt-outpace-03-3",
        title: "Chromatin Atlas Maps Three-Layer CD8 T-Cell Aging and Identifies Fcgr2b+ CD8 Treg Emergence",
        category: "ai_biotech",
        summary:
          "Chromatin accessibility profiling in young and aged mice revealed loss of stemness and restraint loci alongside terminal inhibitory opening and an emerging suppressive CD32b+ CD8 Treg population.",
        sourceUrl: "https://doi.org/10.1126/sciimmunol.aej5412",
        sourceLabel: "Science Immunology (Nov 20, 2026)",
        delta99thLevYears: -0.01,
        deltaPoA99th: -0.0005,
        deltaPoA80th: -0.0003,
      },
      {
        id: "bt-outpace-03-4",
        title: "HypoAD Atlas (458 Human MRIs, 614,403 Nuclei) Maps Circadian Neuron Loss in Aging and Alzheimer's",
        category: "biomarker_clock",
        summary:
          "High-resolution MRI and single-nucleus RNA sequencing across 458 living humans and 614,403 nuclei pinpointed pro-inflammatory microglia and GPCR disruption in sleep and circadian hypothalamic neurons.",
        sourceUrl: "https://doi.org/10.1038/s41586-026-11305-w",
        sourceLabel: "Nature (Nov 18, 2026)",
        delta99thLevYears: -0.009,
        deltaPoA99th: -0.0005,
        deltaPoA80th: -0.0004,
      },
      {
        id: "bt-outpace-03-5",
        title: "30-Year Study of 219,000 Adults Links Generational Memory Gains and Slower Hippocampal Atrophy to -13%/Decade Dementia",
        category: "biomarker_clock",
        summary:
          "Across 783,000 episodic memory assessments in five Western cohorts, later-born adults entered old age with higher baseline memory and slower decline, accounting for a 13% per-decade drop in dementia incidence.",
        sourceUrl: "https://doi.org/10.1038/s41591-026-04759-y",
        sourceLabel: "Nature Medicine (Nov 17, 2026)",
        delta99thLevYears: -0.008,
        deltaPoA99th: -0.0004,
        deltaPoA80th: -0.0003,
      },
    ],
    kpiUpdates: [
      {
        id: "kpi-lev-readiness",
        annualVelocityPct: 30.0,
        displayValue: "27.4 / 100",
        trendMagnitude: "+3.4 pts (Nov 26, 2026 Pulse)",
        lastUpdated: "2026-11-26",
      },
      {
        id: "kpi-senolytics-clinical",
        annualVelocityPct: 30.0,
        displayValue: "Phase 2 + Hepatocyte D+Q",
        trendMagnitude: "D+Q restores senescent liver surveillance (Nature Aging)",
        lastUpdated: "2026-11-26",
      },
      {
        id: "kpi-neuro-glial-rejuvenation",
        annualVelocityPct: 28.0,
        displayValue: "HypoAD 614k Nuclei + CSF",
        trendMagnitude: "458-MRI HypoAD maps circadian & microglial aging",
        lastUpdated: "2026-11-26",
      },
      {
        id: "kpi-longevity-clinical-trials",
        annualVelocityPct: 20.5,
        displayValue: "198 Active Trials",
        trendMagnitude: "+20.5% YoY + microbiome BSH metabolic rescue",
        lastUpdated: "2026-11-26",
      },
    ],
    netWeeklyDelta: {
      days99thLevShift: -20,
      days80thLevShift: -13,
      poa99thShift: -0.0027,
      poa80thShift: -0.0019,
    },
  },
  {
    id: "pulse-2026-outpace-02",
    weekOf: "2026-11-19",
    issueLabel: "Outpace Aging • Edition #2 (Nov 19, 2026)",
    newsletterTitle:
      "Single RNA Factor Cuts Mouse Frailty 44% and Extends Lifespan 14%, Vanadyl Sulfate Clears Zombie Cells, and Modified mRNA Repairs Damaged Hearts",
    newsletterUrl: "https://www.levlhealth.com/newsletter/edition-2",
    authorOrSource: "Outpace Aging • LEVL Weekly Longevity Roundup",
    predictionMarketsSummary:
      "Metaculus #6592 held steady while frontier cellular reprogramming and cardiac mRNA breakthroughs pulled our Optimal Protocol (99th-percentile) LEV estimate 24 days closer to May 2036 (and 15 days closer to December 2041 for Active Health 80th-percentile adopters).",
    expertConsensusSummary:
      "Rejuvenation biology expanded beyond Yamanaka factors this week as single-gene RNA splicing (SRSF1), slow-motion direct lineage de-aging, and transient cardiac mRNA therapies showed that adult tissues can be reset safely without erasing cellular identity.",
    breakthroughsSummary:
      "Five peer-reviewed studies advanced safe organ and cellular rejuvenation: RNA splicing factor SRSF1 cut frailty progression 44% and extended aged mouse lifespan 14%; oral vanadyl sulfate targeted senescent cysteine reactivity to extend mouse median lifespan 7.4% (886.5 to 952 days); transient Myc and cyclin T1 mRNA boosted injured heart pumping by ~10%; MIT EEG-fMRI across 72 healthy humans mapped age-related loss of deep-sleep cerebrospinal fluid wash waves; and gradual direct reprogramming reset 80-year-old human blood precursors into neural stem cells reading under 20.",
    breakthroughs: [
      {
        id: "bt-outpace-02-1",
        title: "Single RNA Splicing Factor SRSF1 Cuts Frailty Progression 44% and Extends Aged Mouse Lifespan 14%",
        category: "ai_biotech",
        summary:
          "Machine-learning transcriptomic screening in aged human fibroblasts identified SRSF1 as a non-Yamanaka rejuvenation factor that lowers senescence without erasing cell identity, reducing frailty progression by 44% and extending median lifespan by 14% in aged mice.",
        sourceUrl: "https://doi.org/10.1038/s43587-026-01234-8",
        sourceLabel: "Nature Aging (Oct 2026)",
        delta99thLevYears: -0.022,
        deltaPoA99th: -0.0009,
        deltaPoA80th: -0.0005,
      },
      {
        id: "bt-outpace-02-2",
        title: "Late-Life Oral Vanadyl Sulfate Exploits Cysteine Reactivity to Clear Senescent Cells and Extend Mouse Lifespan 7.4%",
        category: "clinical_trial",
        summary:
          "Declining glutathione reductase leaves senescent cell protein cysteines vulnerable to selective oxidation by vanadyl sulfate, extending median lifespan in aged male mice from 886.5 to 952 days (+7.4%) while improving endurance and metabolism.",
        sourceUrl: "https://doi.org/10.1038/s43587-026-01253-5",
        sourceLabel: "Nature Aging (Nov 2026)",
        delta99thLevYears: -0.014,
        deltaPoA99th: -0.0007,
        deltaPoA80th: -0.0005,
      },
      {
        id: "bt-outpace-02-3",
        title: "Transient Modified mRNA Encoding Myc and Cyclin T1 Triggers Adult Heart Muscle Regeneration (+10% Pump Output)",
        category: "ai_biotech",
        summary:
          "Localized short-acting mRNA reawakened adult cardiomyocytes after myocardial injury in mice, increasing blood pumped per heartbeat by ~10% and limiting rigid post-infarction scar remodeling.",
        sourceUrl: "https://doi.org/10.1038/s44161-026-00910-7",
        sourceLabel: "Nature Cardiovascular Research (Nov 2026)",
        delta99thLevYears: -0.012,
        deltaPoA99th: -0.0006,
        deltaPoA80th: -0.0004,
      },
      {
        id: "bt-outpace-02-4",
        title: "MIT 72-Human Nighttime EEG-fMRI Maps Age-Related Loss of Deep-Sleep Cerebrospinal Fluid Clearance Waves",
        category: "biomarker_clock",
        summary:
          "Simultaneous EEG-fMRI in 31 younger (18–39) and 41 older (60–83) healthy adults linked weakened deep-sleep CSF waste clearance to lower slow-wave power and blunted cerebrovascular reactivity (r = 0.44), while revealing resilient older brains that retain youthful wash waves.",
        sourceUrl: "https://doi.org/10.1038/s43587-026-01270-4",
        sourceLabel: "Nature Aging (Nov 2026)",
        delta99thLevYears: -0.006,
        deltaPoA99th: -0.0005,
        deltaPoA80th: -0.0004,
      },
      {
        id: "bt-outpace-02-5",
        title: "Gradual Direct Reprogramming Resets 80-Year-Old Human Blood Precursors to Neural Stem Cells Reading Under 20",
        category: "ai_biotech",
        summary:
          "Direct conversion across 15 human donors (aged 0 to 101) using SOX2 and c-MYC bypassed embryonic pluripotency and unwound roughly 60 years of epigenetic clock age steadily over 50 to 100+ days.",
        sourceUrl: "https://doi.org/10.1111/acel.70751",
        sourceLabel: "Aging Cell (Oct 2026)",
        delta99thLevYears: -0.012,
        deltaPoA99th: -0.0004,
        deltaPoA80th: -0.0002,
      },
    ],
    kpiUpdates: [
      {
        id: "kpi-cellular-reprogramming",
        annualVelocityPct: 35.0,
        displayValue: "OSK + SRSF1 + Direct iNSC",
        trendMagnitude: "SRSF1 +14% lifespan; 80yo→<20yo direct neural reset",
        lastUpdated: "2026-11-19",
      },
      {
        id: "kpi-senolytics-clinical",
        annualVelocityPct: 28.5,
        displayValue: "Phase 2 + Cysteine Senolysis",
        trendMagnitude: "Oral vanadyl sulfate +7.4% mouse median lifespan",
        lastUpdated: "2026-11-19",
      },
      {
        id: "kpi-gene-therapies",
        annualVelocityPct: 32.0,
        displayValue: "28 Approved + Cardiac mRNA",
        trendMagnitude: "Transient Myc+Cyclin T1 mRNA boosts heart output +10%",
        lastUpdated: "2026-11-19",
      },
      {
        id: "kpi-neuro-glial-rejuvenation",
        annualVelocityPct: 26.0,
        displayValue: "Human Sleep CSF & Glial Rescue",
        trendMagnitude: "MIT 72-human EEG-fMRI maps sleep vascular-CSF clearance",
        lastUpdated: "2026-11-19",
      },
    ],
    netWeeklyDelta: {
      days99thLevShift: -24,
      days80thLevShift: -15,
      poa99thShift: -0.0031,
      poa80thShift: -0.002,
    },
  },
  {
    id: "pulse-2026-outpace-01",
    weekOf: "2026-11-05",
    issueLabel: "Outpace Aging • Edition #1 (Nov 5, 2026)",
    newsletterTitle:
      "Enzyme Shield Extends Mouse Lifespan 17%, Spider-Silk Senolytic Nanovaccine Cuts Mortality 72%, and 51-Trial TranslAGE Clock Benchmark",
    newsletterUrl: "https://www.levlhealth.com/newsletter/edition-1",
    authorOrSource: "Outpace Aging • LEVL Weekly Longevity Roundup",
    predictionMarketsSummary:
      "Metaculus #6592 (national LEV) held at Nov 2053 while Manifold 2036/2040 frontier LEV markets firmed (+1.5% WoW), pulling our 99th-percentile LEV aggregate 26 days closer to June 2036 (and 16 days closer to December 2041 for Active Health 80th-percentile adopters).",
    expertConsensusSummary:
      "Translational geroscience teams highlighted that standardized surrogate methylation clocks (DunedinPACE, PCGrimAge across 51 human trials) and immune-mediated senolytics are compressing Phase 2 efficacy readouts from multi-year survival studies to 6-month biomarker windows.",
    breakthroughsSummary:
      "Five peer-reviewed breakthroughs converged on intracellular maintenance: oral AEP inhibitor #11a preserved NAMPT to extend aged mouse lifespan 17% (24m to 28m); spider-silk nanovaccine CK5-GC-NV cleared Gpnmb+ senescent cells (HR = 0.28); astrocyte FGF13 and neuronal PLA2G2F reversed glial lipid toxicity and systemic IL-6; and TranslAGE benchmarked 16 epigenetic clocks across 51 human clinical trials.",
    breakthroughs: [
      {
        id: "bt-outpace-01-1",
        title: "Oral AEP Inhibitor #11a Protects NAMPT to Extend Aged Mouse Lifespan by 17% (24 to 28 Months)",
        category: "ai_biotech",
        summary:
          "Blocking asparaginyl endopeptidase (AEP) prevents proteolytic cleavage of NAMPT at N164/N335, restoring tissue NAD+ and SIRT1 deacetylation and extending average lifespan in 18-month-old mice by 17%.",
        sourceUrl: "https://www.cell.com/iscience/fulltext/S2589-0042(26)03373-0",
        sourceLabel: "iScience (Oct 2026)",
        delta99thLevYears: -0.02,
        deltaPoA99th: -0.0008,
        deltaPoA80th: -0.0004,
      },
      {
        id: "bt-outpace-01-2",
        title: "Bi-Adjuvant Spider-Silk Senolytic Nanovaccine (CK5-GC-NV) Extends Median Mouse Survival to 91 Weeks (HR = 0.28)",
        category: "clinical_trial",
        summary:
          "Dual STING + TLR9 spider-silk nanovaccine rejuvenated aged dendritic cells and primed CD8+ T cells to clear Gpnmb+ senescent cells, extending median survival from 79.0 to 91.0 weeks (72% lower mortality hazard).",
        sourceUrl: "https://doi.org/10.1002/advs.78545",
        sourceLabel: "Advanced Science (Oct 2026)",
        delta99thLevYears: -0.025,
        deltaPoA99th: -0.001,
        deltaPoA80th: -0.0005,
      },
      {
        id: "bt-outpace-01-3",
        title: "Restoring Astrocyte FGF13 Reactivates Phafin2 Autophagy and Lowers Systemic Blood IL-6 & IFN-γ",
        category: "ai_biotech",
        summary:
          "Prefrontal cortex astrocyte FGF13 restoration reactivated lysosomal autophagy and reduced circulating inflammatory cytokines and peripheral organ senescence in 26-month-old mice.",
        sourceUrl: "https://doi.org/10.1111/acel.70784",
        sourceLabel: "Aging Cell (Oct 2026)",
        delta99thLevYears: -0.01,
        deltaPoA99th: -0.0004,
        deltaPoA80th: -0.0002,
      },
      {
        id: "bt-outpace-01-4",
        title: "Secreted Neuronal Phospholipase PLA2G2F Clears 66% of Toxic Microglial Lipid Droplets in Human iPSC & APOE4 Models",
        category: "ai_biotech",
        summary:
          "Replacing neuronal PLA2G2F hydrolyzed peroxidized phospholipids and cholesterol esters in human iPSC-derived microglia, restoring Aβ phagocytosis and spatial memory.",
        sourceUrl: "https://doi.org/10.1038/s41593-026-02465-z",
        sourceLabel: "Nature Neuroscience (Oct 2026)",
        delta99thLevYears: -0.01,
        deltaPoA99th: -0.0004,
        deltaPoA80th: -0.0002,
      },
      {
        id: "bt-outpace-01-5",
        title: "TranslAGE Standardized Benchmark Across 51 Human Interventional Trials Validates DunedinPACE & PCGrimAge",
        category: "biomarker_clock",
        summary:
          "Harmonized evaluation of 16 epigenetic clocks and 94 DNAm biomarkers across 51 human longitudinal trials confirmed DunedinPACE and PCGrimAge reliably detect biological age deceleration within months.",
        sourceUrl: "https://doi.org/10.1038/s41591-026-04562-9",
        sourceLabel: "Nature Medicine (Aug 2026)",
        delta99thLevYears: -0.025,
        deltaPoA99th: -0.0009,
        deltaPoA80th: -0.0007,
      },
    ],
    kpiUpdates: [
      {
        id: "kpi-epigenetic-clock-validation",
        annualVelocityPct: 38.0,
        displayValue: "51 Human RCTs • $85/assay",
        trendMagnitude: "DunedinPACE & PCGrimAge validated across 51 trials",
        lastUpdated: "2026-11-05",
      },
      {
        id: "kpi-senolytics-clinical",
        annualVelocityPct: 26.0,
        displayValue: "Phase 2 + Nanovaccines",
        trendMagnitude: "HR 0.28 survival gain in Gpnmb+ nanovaccine",
        lastUpdated: "2026-11-05",
      },
      {
        id: "kpi-nad-salvage-proteostasis",
        annualVelocityPct: 22.5,
        displayValue: "+17% Lifespan (AEP/NAMPT)",
        trendMagnitude: "24m → 28m murine lifespan via #11a AEP blockade",
        lastUpdated: "2026-11-05",
      },
      {
        id: "kpi-neuro-glial-rejuvenation",
        annualVelocityPct: 24.0,
        displayValue: "FGF13 + PLA2G2F Rescue",
        trendMagnitude: "-66% microglial lipid load & lower systemic IL-6",
        lastUpdated: "2026-11-05",
      },
    ],
    netWeeklyDelta: {
      days99thLevShift: -26,
      days80thLevShift: -16,
      poa99thShift: -0.0035,
      poa80thShift: -0.002,
    },
  },
  {
    id: "pulse-2026-w44",
    weekOf: "2026-10-29",
    issueLabel: "Weekly Longevity Pulse • Issue #44",
    newsletterTitle:
      "ARPA-H PROSPR Biomarker Validation & Thymic Regeneration Phase II Readouts",
    newsletterUrl: "https://www.levlhealth.com/LEVTrajectory/",
    authorOrSource: "LEVL Weekly Longevity Dispatch",
    predictionMarketsSummary:
      "Foresight Institute / Metaculus Rejuvenation Milestone Panel held steady at 2036.8 median for first multi-tissue human biological age reversal trial.",
    expertConsensusSummary:
      "ARPA-H PROSPR program directors emphasized surrogate aging clock endpoints that could compress Phase II longevity clinical trial timelines from 7 years to 24 months.",
    breakthroughsSummary:
      "FOXN1-targeted thymic regeneration and plasma dilution protocols demonstrated measurable T-cell receptor diversity restoration in adults aged 55–75.",
    breakthroughs: [
      {
        id: "bt-2026-w44-1",
        title: "ARPA-H Surrogate Clock Qualification Framework Drafted for Multi-Morbidity Prevention Trials",
        category: "biomarker_clock",
        summary:
          "Composite proteomic + methylation Pace-of-Aging endpoints proposed as accelerated regulatory surrogates, lowering clinical translation lag for 80th-percentile adopters.",
        sourceUrl: "https://arpa-h.gov/",
        sourceLabel: "ARPA-H PROSPR Initiative",
        delta99thLevYears: -0.03,
        deltaPoA99th: -0.001,
        deltaPoA80th: -0.0012,
      },
    ],
    netWeeklyDelta: {
      days99thLevShift: -11,
      days80thLevShift: -15,
      poa99thShift: -0.001,
      poa80thShift: -0.0012,
    },
  },
  {
    id: "pulse-2026-w43",
    weekOf: "2026-10-22",
    issueLabel: "Weekly Longevity Pulse • Issue #43",
    newsletterTitle:
      "AlphaFold-Guided Senolytic Degraders & Mitochondrial Heteroplasmy Editing",
    newsletterUrl: "https://www.levlhealth.com/LEVTrajectory/",
    authorOrSource: "LEVL Weekly Longevity Dispatch",
    predictionMarketsSummary:
      "Manifold 'Aubrey de Grey RMR2 mouse lifespan doubling' traded at 31% as second-cohort combination therapy survival curves passed median control lifespan.",
    expertConsensusSummary:
      "AI-biotech forecasters (Amodei, Hassabis) reiterated that closed-loop generative protein design is cutting preclinical target discovery cycles by 3–4x.",
    breakthroughsSummary:
      "PROTAC senolytics with 12x reduced platelet toxicity cleared senescent endothelial cells in aged vascular models.",
    breakthroughs: [
      {
        id: "bt-2026-w43-1",
        title: "Second-Generation BCL-xL PROTAC Senolytics Eliminate Platelet Toxicity Bottleneck",
        category: "ai_biotech",
        summary:
          "E3-ligase tissue-restricted senolytics selectively cleared senescent myofibroblasts while sparing circulating platelets.",
        sourceUrl: "https://www.levf.org/",
        sourceLabel: "LEVF / Geroscience Preprint",
        delta99thLevYears: -0.02,
        deltaPoA99th: -0.0008,
        deltaPoA80th: -0.0006,
      },
    ],
    netWeeklyDelta: {
      days99thLevShift: -7,
      days80thLevShift: -5,
      poa99thShift: -0.0008,
      poa80thShift: -0.0006,
    },
  },
];

