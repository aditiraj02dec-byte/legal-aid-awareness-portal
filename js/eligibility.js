const ANNUAL_INCOME_LIMIT_INR = 300000; // Standard ₹3,00,000 benchmark; state-specific limits may vary

const CATEGORY_RULES = {
  woman: {
    label: "Woman citizen",
    eligible: true,
    reason: "Women are generally entitled to free legal aid regardless of income criteria under legal services provisions.",
  },
  child: {
    label: "Child (under 18 years)",
    eligible: true,
    reason: "Children are eligible for free legal aid and representation.",
  },
  sc_st: {
    label: "Scheduled Caste (SC) or Scheduled Tribe (ST)",
    eligible: true,
    reason: "Members of Scheduled Castes and Scheduled Tribes are eligible for free legal aid.",
  },
  disabled: {
    label: "Person with disability",
    eligible: true,
    reason: "Persons with disabilities are eligible for free legal aid support.",
  },
  senior: {
    label: "Senior citizen",
    eligible: false,
    reason: "Senior citizen eligibility often depends on state legal services rules and annual income limits.",
  },
  general: {
    label: "General / Other citizen",
    eligible: false,
    reason: "General category eligibility typically depends on annual household income and specific legal provisions.",
  },
};

export function checkLegalAidEligibility({ category = "general", annualIncome = null } = {}) {
  const normalizedCategory = CATEGORY_RULES[category] ? category : "general";
  const rule = CATEGORY_RULES[normalizedCategory];

  if (rule.eligible) {
    return {
      isEligible: true,
      status: "Likely Eligible",
      summary: `Likely eligible for free legal aid (${rule.label}).`,
      details: rule.reason,
      nextStep: "Contact your nearest District Legal Services Authority (DLSA) or call helpline 15100 to verify documents.",
    };
  }

  const numericIncome =
    annualIncome === "" || annualIncome === null || annualIncome === undefined
      ? null
      : Number(annualIncome);

  if (numericIncome !== null && !Number.isNaN(numericIncome) && numericIncome >= 0) {
    if (numericIncome <= ANNUAL_INCOME_LIMIT_INR) {
      return {
        isEligible: true,
        status: "Likely Eligible (Income Criteria)",
        summary: `Likely eligible based on an annual income of ₹${numericIncome.toLocaleString("en-IN")}.`,
        details: `Your declared income is within the ₹${ANNUAL_INCOME_LIMIT_INR.toLocaleString("en-IN")} reference limit (exact limits can vary by state/authority).`,
        nextStep: "Carry income proof and ID documents to your local Legal Services Authority or call 15100.",
      };
    }

    return {
      isEligible: false,
      status: "May Not Qualify on Income Alone",
      summary: `Above the ₹${ANNUAL_INCOME_LIMIT_INR.toLocaleString("en-IN")} reference income threshold.`,
      details: `${rule.reason} You may still check if a special statutory provision applies to your case.`,
      nextStep: "You can still call 15100 for guidance on legal procedures and nearby legal aid clinics.",
    };
  }

  return {
    isEligible: null,
    status: "Check Income or Category Details",
    summary: rule.reason,
    details: `Enter your annual family income in INR to check against the ₹${ANNUAL_INCOME_LIMIT_INR.toLocaleString("en-IN")} reference limit.`,
    nextStep: "Fill in your annual income or contact 15100 / your local DLSA for case-specific guidance.",
  };
}

export function initEligibilityChecker({
  formId = "eligibility-form",
  categorySelectId = "applicant-category",
  incomeInputId = "annual-income",
  resultContainerId = "eligibility-result",
} = {}) {
  const form = document.getElementById(formId);
  const categorySelect = document.getElementById(categorySelectId);
  const incomeInput = document.getElementById(incomeInputId);
  const resultContainer = document.getElementById(resultContainerId);

  if (!form || !resultContainer) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const category = categorySelect ? categorySelect.value : "general";
    const annualIncome = incomeInput ? incomeInput.value : null;
    const outcome = checkLegalAidEligibility({ category, annualIncome });

    const badgeText =
      outcome.isEligible === true
        ? "Eligible"
        : outcome.isEligible === false
          ? "Check Details"
          : "More Info Needed";

    resultContainer.innerHTML = `
      <div class="eligibility-card">
        <span>${badgeText}</span>
        <h3>${outcome.status}</h3>
        <p><strong>${outcome.summary}</strong></p>
        <p>${outcome.details}</p>
        <p><strong>Next step:</strong> ${outcome.nextStep}</p>
      </div>
    `;
  });
}