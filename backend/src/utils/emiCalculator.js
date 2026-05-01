/**
 * EMI Calculator Utility
 * Calculates monthly EMI, total interest, and generates a full amortization schedule.
 */
const calculateEMI = ({ propertyPrice, downPaymentPercent, annualInterestRate, tenureYears }) => {
  // 1. Validations
  if (!propertyPrice || propertyPrice <= 0) {
    throw new Error('Invalid property price');
  }
  if (downPaymentPercent < 0 || downPaymentPercent >= 100) {
    throw new Error('Down payment must be between 0-99%');
  }
  if (tenureYears <= 0) {
    throw new Error('Tenure must be greater than 0');
  }
  if (annualInterestRate < 0) {
    throw new Error('Interest rate cannot be negative');
  }

  const principal = propertyPrice * (1 - downPaymentPercent / 100);
  const n = tenureYears * 12; // Total months
  const r = (annualInterestRate / 100) / 12; // Monthly interest rate

  let monthlyEMI, totalAmount, totalInterest;

  if (annualInterestRate === 0) {
    monthlyEMI = principal / n;
    totalAmount = principal;
    totalInterest = 0;
  } else {
    // Standard EMI Formula: [P x R x (1+R)^N]/[(1+R)^N-1]
    monthlyEMI = (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    totalAmount = monthlyEMI * n;
    totalInterest = totalAmount - principal;
  }

  // 2. Generate Amortization Table
  const amortizationTable = [];
  let balance = principal;
  
  for (let month = 1; month <= n; month++) {
    const interestPayment = balance * (r || 0);
    const principalPayment = monthlyEMI - interestPayment;
    balance -= principalPayment;

    amortizationTable.push({
      month,
      emi: parseFloat(monthlyEMI.toFixed(2)),
      principal: parseFloat(principalPayment.toFixed(2)),
      interest: parseFloat(interestPayment.toFixed(2)),
      balance: parseFloat(Math.max(0, balance).toFixed(2))
    });
  }

  return {
    monthlyEMI: parseFloat(monthlyEMI.toFixed(2)),
    totalAmount: parseFloat(totalAmount.toFixed(2)),
    totalInterest: parseFloat(totalInterest.toFixed(2)),
    principal: parseFloat(principal.toFixed(2)),
    downPayment: parseFloat((propertyPrice * downPaymentPercent / 100).toFixed(2)),
    amortizationTable
  };
};

module.exports = { calculateEMI };
