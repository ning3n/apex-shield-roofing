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
const quoteSubmitButton = document.querySelector("#quote-submit");
const quoteSuccessDialog = document.querySelector("#quote-success-dialog");
const quoteSuccessCloseButton = document.querySelector("#quote-success-close");

if (
  !calculator ||
  !quoteForm ||
  !quoteFormStatus ||
  !quoteSubmitButton ||
  !quoteSuccessDialog ||
  !quoteSuccessCloseButton
) {
  throw new Error("Roof estimator or quote form markup is missing.");
}

quoteSuccessCloseButton.addEventListener("click", () => quoteSuccessDialog.close());
quoteSuccessDialog.addEventListener("close", () => {
  quoteForm.reset();
  updateEstimate();
  setFormStatus("");
  window.scrollTo(0, 0);
});

const contactFields = {
  name: quoteForm.querySelector("#quote-name"),
  phone: quoteForm.querySelector("#quote-phone"),
  email: quoteForm.querySelector("#quote-email"),
  address: quoteForm.querySelector("#quote-address"),
};

if (Object.values(contactFields).some((field) => !field)) {
  throw new Error("Quote form contact fields are missing.");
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

function setFormStatus(message, type = "info") {
  quoteFormStatus.textContent = message;
  quoteFormStatus.dataset.state = type;
  quoteFormStatus.setAttribute("role", type === "error" ? "alert" : "status");
  quoteFormStatus.setAttribute("aria-live", type === "error" ? "assertive" : "polite");
}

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

function validateContactFields() {
  contactFields.name.setCustomValidity(
    contactFields.name.value.trim() ? "" : "Please enter your name.",
  );

  const email = contactFields.email.value.trim();
  contactFields.email.setCustomValidity(
    !email
      ? "Please enter your email address."
      : contactFields.email.validity.typeMismatch
        ? "Enter a valid email address."
        : "",
  );

  const phoneDigits = contactFields.phone.value.replace(/\D/g, "");
  contactFields.phone.setCustomValidity(
    phoneDigits.length >= 10 && phoneDigits.length <= 15
      ? ""
      : "Enter a phone number with 10 to 15 digits.",
  );

  contactFields.address.setCustomValidity(
    contactFields.address.value.trim() ? "" : "Please enter the service address.",
  );

  return quoteForm.reportValidity();
}

Object.values(contactFields).forEach((field) => {
  field.addEventListener("input", () => {
    field.setCustomValidity("");
    setFormStatus("");
  });
});

const web3FormsAccessKey = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY?.trim() || "";

quoteForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!validateContactFields()) {
    setFormStatus("Please correct the highlighted fields and try again.", "error");
    return;
  }

  if (!web3FormsAccessKey) {
    setFormStatus(
      "The quote form isn’t connected yet. No information was sent. Please contact the roofing team directly.",
      "error",
    );
    return;
  }

  const formData = new FormData(quoteForm);
  formData.set("access_key", web3FormsAccessKey);
  quoteForm.setAttribute("aria-busy", "true");
  quoteSubmitButton.disabled = true;
  quoteSubmitButton.textContent = "Sending...";
  setFormStatus("Sending your request...");

  try {
    const response = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      body: formData,
    });
    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error("Web3Forms did not accept the request.");
    }

    setFormStatus("");
    quoteSuccessDialog.showModal();
  } catch {
    setFormStatus(
      "We couldn’t send your request. Check your connection and try again; your entries are still here.",
      "error",
    );
  } finally {
    quoteForm.removeAttribute("aria-busy");
    quoteSubmitButton.disabled = false;
    quoteSubmitButton.textContent = "Send quote request";
  }
});

updateEstimate();

const comparisonFrame = document.querySelector("#roof-comparison");
const comparisonRange = document.querySelector("#roof-comparison-range");

if (!comparisonFrame || !comparisonRange) {
  throw new Error("Roof comparison slider markup is missing.");
}

function updateComparison() {
  const position = Number(comparisonRange.value);
  comparisonFrame.style.setProperty("--comparison-position", `${position}%`);
  comparisonRange.setAttribute("aria-valuetext", `After photo begins at ${position} percent`);
}

comparisonRange.addEventListener("input", updateComparison);
updateComparison();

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