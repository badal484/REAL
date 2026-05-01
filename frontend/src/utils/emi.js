/**
 * Frontend EMI Calculator Utility
 */
export const calculateEMI = ({ propertyPrice, downPaymentPercent, annualInterestRate, tenureYears }) => {
  const principal = propertyPrice * (1 - downPaymentPercent / 100);
  const n = tenureYears * 12; // Total months
  const r = (annualInterestRate / 100) / 12; // Monthly interest rate

  if (annualInterestRate === 0) {
    const monthlyEMI = principal / n;
    return {
      monthlyEMI,
      totalAmount: principal,
      totalInterest: 0,
      principal
    };
  }

  // Formula: [P x R x (1+R)^N]/[(1+R)^N-1]
  const monthlyEMI = (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  const totalAmount = monthlyEMI * n;
  const totalInterest = totalAmount - principal;

  return {
    monthlyEMI,
    totalAmount,
    totalInterest,
    principal
  };
};
