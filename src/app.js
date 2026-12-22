// EXAMPLE VALUES ONLY: replace these roof-area bands, installed material rates, and urgency adjustment with verified company pricing before launch.
const pricingExamples = {
  roofSizes: {
    small: { label: "Small", minSqFt: 1000, maxSqFt: 1500 },
    medium: { label: "Medium", minSqFt: 1500, maxSqFt: 2500 },
    large: { label: "Large", minSqFt: 2500, maxSqFt: 4000 },
  },
  materials: {
    asphalt: { label: "Asphalt shingles", minPerSqFt: 5, maxPerSqFt: 8 },
    metal: { label: "Metal roofing", minPerSqFt: 9, maxPerSqFt: 16 },
    tile: { label: "Tile roofing", minPerSqFt: 12, maxPerSqFt: 20 },
  },
  urgency: {
    routine: { label: "Routine", multiplier: 1 },
    urgent: { label: "Urgent leak", multiplier: 1.15 },
  },
};

const calculator = document.querySelector("#roof-estimator");
const quoteForm = document.querySelector("#quote-form");
const quoteFormStatus = document.querySelector("#quote-form-status");

if (!calculator || !quoteForm || !quoteFormStatus) {
  throw new Error("Roof estimator or quote form markup is missing.");
}

const controls = {
  roofSize: calculator.querySelector("#roof-size"),
  material: calculator.querySelector("#roof-material"),
  urgency: calculator.querySelector("#roof-urgency"),
};

const output = {
  size: document.querySelector("#estimate-size"),
  material: document.querySelector("#estimate-material"),
  base: document.querySelector("#estimate-base"),
  adjustment: document.querySelector("#estimate-adjustment"),
  total: document.querySelector("#estimate-total"),
  range: document.querySelector("#estimate-range"),
  summary: quoteForm.querySelector("#estimate-summary"),
};

if (Object.values(controls).some((control) => !control) || Object.values(output).some((element) => !element)) {
  throw new Error("Roof estimator controls or output elements are missing.");
}

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const state = {
  roofSize: controls.roofSize.value,
  material: controls.material.value,
  urgency: controls.urgency.value,
};

function formatRange(minimum, maximum) {
  return `${currency.format(minimum)}–${currency.format(maximum)}`;
}

function updateEstimate() {
  state.roofSize = controls.roofSize.value;
  state.material = controls.material.value;
  state.urgency = controls.urgency.value;

  const size = pricingExamples.roofSizes[state.roofSize];
  const material = pricingExamples.materials[state.material];
  const urgency = pricingExamples.urgency[state.urgency];

  if (!size || !material || !urgency) {
    throw new Error("Roof estimator received an unsupported selection.");
  }

  const baseMinimum = size.minSqFt * material.minPerSqFt;
  const baseMaximum = size.maxSqFt * material.maxPerSqFt;
  const adjustmentRate = urgency.multiplier - 1;
  const adjustmentMinimum = baseMinimum * adjustmentRate;
  const adjustmentMaximum = baseMaximum * adjustmentRate;
  const totalMinimum = baseMinimum + adjustmentMinimum;
  const totalMaximum = baseMaximum + adjustmentMaximum;
  const baseRange = formatRange(baseMinimum, baseMaximum);
  const adjustmentRange = formatRange(adjustmentMinimum, adjustmentMaximum);
  const totalRange = formatRange(totalMinimum, totalMaximum);
  const urgencyPercent = Math.round(adjustmentRate * 100);
  const urgencySummary =
    urgencyPercent === 0
      ? `${urgency.label} — no added allowance`
      : `${urgency.label} — +${urgencyPercent}% example allowance (${adjustmentRange})`;

  output.size.textContent = `${size.minSqFt.toLocaleString()}–${size.maxSqFt.toLocaleString()} sq ft`;
  output.material.textContent = `${currency.format(material.minPerSqFt)}–${currency.format(material.maxPerSqFt)} per sq ft`;
  output.base.textContent = baseRange;
  output.adjustment.textContent = urgencySummary;
  output.total.textContent = totalRange;
  output.range.textContent = totalRange;
  output.summary.value = [
    "Provisional planning estimate — example pricing only, not a quote.",
    `Roof size: ${size.label} (${size.minSqFt.toLocaleString()}–${size.maxSqFt.toLocaleString()} sq ft of roof surface)`,
    `Material: ${material.label} (${currency.format(material.minPerSqFt)}–${currency.format(material.maxPerSqFt)} per sq ft)`,
    `Base planning range: ${baseRange}`,
    `Timing adjustment: ${urgencySummary}`,
    `Estimated total range: ${totalRange}`,
    "Urgent leak is an example priority allowance, not a separate leak-repair estimate.",
    "Actual cost depends on roof condition, pitch, access, tear-off, and other project details.",
  ].join("\n");
}

Object.values(controls).forEach((control) => {
  control.addEventListener("change", updateEstimate);
});

quoteForm.addEventListener("submit", (event) => {
  event.preventDefault();
  quoteFormStatus.textContent = "Submission is not configured. No information was sent.";
});

updateEstimate();

const revealTargets = document.querySelectorAll("[data-reveal]");
const prefersReducedMotion =
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!prefersReducedMotion && "IntersectionObserver" in window && revealTargets.length > 0) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -24px 0px" },
  );

  revealTargets.forEach((target) => revealObserver.observe(target));
  document.documentElement.classList.add("motion-ready");
}