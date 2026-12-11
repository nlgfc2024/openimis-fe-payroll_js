export const getPaymentPlanBenefitPlan = (paymentPlan) => {
  let benefitPlan = paymentPlan?.benefitPlan;
  for (let attempt = 0; attempt < 2 && typeof benefitPlan === 'string'; attempt += 1) {
    try {
      benefitPlan = JSON.parse(benefitPlan);
    } catch {
      return null;
    }
  }
  return benefitPlan && typeof benefitPlan === 'object' && !Array.isArray(benefitPlan)
    ? benefitPlan
    : null;
};

export const getPaymentPlanBenefitPlanId = (paymentPlan) => (
  getPaymentPlanBenefitPlan(paymentPlan)?.id ?? null
);

// Validity dates arrive as ISO date-times; their YYYY-MM-DD prefixes compare correctly as strings.
export const getPaymentPlanValidity = (paymentPlan) => ({
  validFrom: paymentPlan?.dateValidFrom ? String(paymentPlan.dateValidFrom).slice(0, 10) : null,
  validTo: paymentPlan?.dateValidTo ? String(paymentPlan.dateValidTo).slice(0, 10) : null,
});

export const isPaymentPlanActive = (paymentPlan, now = new Date()) => {
  if (!paymentPlan || paymentPlan.isDeleted) return false;
  const today = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('-');
  const { validFrom, validTo } = getPaymentPlanValidity(paymentPlan);
  return (!validFrom || validFrom <= today) && (!validTo || validTo >= today);
};

// Mirrors the backend rule: a payroll's dates lie within its cycle and end on or after they start.
// Missing dates or cycle are left to the required-field check.
export const arePayrollDatesWithinPaymentCycle = ({ dateValidFrom, dateValidTo, paymentCycle } = {}) => {
  if (!dateValidFrom || !dateValidTo || !paymentCycle?.startDate || !paymentCycle?.endDate) return true;
  const from = String(dateValidFrom).slice(0, 10);
  const to = String(dateValidTo).slice(0, 10);
  return from >= String(paymentCycle.startDate).slice(0, 10)
    && to <= String(paymentCycle.endDate).slice(0, 10)
    && from <= to;
};

// Mirrors the backend rule: a payroll's cycle must lie within its plan's validity.
// Without a cycle or a plan there is nothing to contradict.
export const isPaymentCycleWithinPaymentPlan = (paymentCycle, paymentPlan) => {
  if (!paymentCycle || !paymentPlan) return true;
  const { validFrom, validTo } = getPaymentPlanValidity(paymentPlan);
  return (!validFrom || paymentCycle.startDate >= validFrom) && (!validTo || paymentCycle.endDate <= validTo);
};

// The enrolments the payroll's calculation did not pay, kept by the backend as
// jsonExt.left_out = { count, items }: null when nobody was left out.
export const getPayrollLeftOut = (jsonExt) => {
  let data = jsonExt;
  if (typeof data === 'string') {
    try {
      data = JSON.parse(data);
    } catch {
      return null;
    }
  }
  const leftOut = data?.left_out;
  const count = Number(leftOut?.count);
  if (!Number.isFinite(count) || count <= 0) return null;
  return { count, items: Array.isArray(leftOut.items) ? leftOut.items : [] };
};
