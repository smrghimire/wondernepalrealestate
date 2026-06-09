import React, { useState, useEffect } from 'react';
import { Calculator, Percent, Sparkles, AlertCircle, TrendingUp, DollarSign, PenTool, Scale, HardHat } from 'lucide-react';

interface InvestmentCalculatorProps {
  selectedPrice?: number; // In lakhs
  selectedRefurbish?: number; // In lakhs (converts from raw npr format)
  selectedRent?: number; // In raw NPR
}

export default function InvestmentCalculator({ selectedPrice, selectedRefurbish, selectedRent }: InvestmentCalculatorProps) {
  // Inputs: Numbers are stored in direct NPR values unless specified in Lakhs
  const [purchasePriceLakhs, setPurchasePriceLakhs] = useState<number>(350); // e.g., 3.5 Crore = 350 Lakhs
  const [refurbishLakhs, setRefurbishLakhs] = useState<number>(15); // 15 Lakhs default
  const [loanPercent, setLoanPercent] = useState<number>(60); // 60% loan
  const [interestRate, setInterestRate] = useState<number>(10.5); // 10.5% Nepalese A-grade bank rate
  const [loanTenure, setLoanTenure] = useState<number>(15); // 15 years standard
  const [expectedMonthlyRent, setExpectedMonthlyRent] = useState<number>(120000); // 1.2 Lakhs standard expected rent

  // Sync with selected listing prop changes
  useEffect(() => {
    if (selectedPrice !== undefined) {
      setPurchasePriceLakhs(selectedPrice);
    }
    if (selectedRefurbish !== undefined) {
      setRefurbishLakhs(selectedRefurbish);
    }
    if (selectedRent !== undefined) {
      setExpectedMonthlyRent(selectedRent);
    }
  }, [selectedPrice, selectedRefurbish, selectedRent]);

  // Helper conversions (1 Lakh = 100,000 NPR)
  const purchasePrice = purchasePriceLakhs * 100000;
  const refurbishCost = refurbishLakhs * 100000;
  const registrationFees = purchasePrice * 0.02; // 2% Kathmandu registry fee
  const totalCost = purchasePrice + refurbishCost + registrationFees;

  const loanAmount = (purchasePrice * loanPercent) / 100;
  const downPayment = totalCost - loanAmount;

  // Monthly EMI Amortization (Nepalese standard amortized payment compounding monthly)
  const monthlyRate = interestRate / 12 / 100;
  const numPayments = loanTenure * 12;
  const monthlyEMI = loanAmount > 0
    ? (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, numPayments)) / (Math.pow(1 + monthlyRate, numPayments) - 1)
    : 0;

  // Maintenance & Tax (roughly 8% of rent in Kathmandu)
  const operExpenses = expectedMonthlyRent * 0.08;
  const netRentIncome = expectedMonthlyRent > 0 ? expectedMonthlyRent - operExpenses : 0;
  const monthlyCashflow = netRentIncome - monthlyEMI;

  // Calculations for Feasibility Indicators
  const annualNetIncome = netRentIncome * 12;
  const capRate = totalCost > 0 ? (annualNetIncome / totalCost) * 100 : 0;
  const rentMultiplier = expectedMonthlyRent > 0 ? (totalCost / (expectedMonthlyRent * 12)) : 0;

  // Dynamic Feasibility Score (0 - 100)
  // Higher rent-to-value, higher cap rate, positive cashflow, and realistic refurb ratio increase this score.
  let feasibilityScore = 50;
  if (capRate > 0) {
    feasibilityScore += Math.min(capRate * 5, 25); // Cap rate provides up to 25 points
  }
  if (monthlyCashflow > 0) {
    feasibilityScore += 20; // Positive cashflow is amazing, worth 20 points
  } else if (monthlyCashflow > -30000) {
    feasibilityScore += 5; // Moderately cashflow negative is standard for building equity
  }
  if (rentMultiplier > 0 && rentMultiplier < 18) {
    feasibilityScore += 15; // Low rent multipliers (fast payback) up to 15 points
  }
  if (refurbishCost / purchasePrice > 0.03 && refurbishCost / purchasePrice < 0.15) {
    feasibilityScore += 10; // Renovations increase resale value significantly
  }
  feasibilityScore = Math.min(Math.round(feasibilityScore), 100);

  // Verdict determination
  let verdictColor = "text-red-600 bg-red-50 border-red-200";
  let verdictText = "Speculative / High Capital Drawdown";
  let verdictDesc = "Strong rental potential, but high bank interest ratios or low initial yields suggest looking for alternative locations or negotiating purchase margins.";
  
  if (feasibilityScore >= 80) {
    verdictColor = "text-emerald-700 bg-emerald-50 border-emerald-200";
    verdictText = "Highly Feasible Buy (Sovereign Investment Class)";
    verdictDesc = "Generates top tier cap rates, sustainable downpayments, and excellent Kathmandu rental margins. Structural and financial paths align beautifully.";
  } else if (feasibilityScore >= 60) {
    verdictColor = "text-amber-700 bg-amber-50 border-amber-200";
    verdictText = "Feasible Post-Refurbishment";
    verdictDesc = "Good core purchase. Financial limits are average; refurbishing work could boost the property's spatial utility, expected rents, and visual demand.";
  } else if (feasibilityScore >= 45) {
    verdictColor = "text-yellow-800 bg-yellow-50 border-yellow-200";
    verdictText = "Marginal Hold / Low Capital Headroom";
    verdictDesc = "High debt service costs (EMI) offset expected monthly rent. Recommended only if high long-term land value appreciation is expected.";
  }

  // Format NPR Currency
  const formatNPR = (val: number) => {
    if (val >= 10000000) {
       return `Rs. ${(val / 10000000).toFixed(2)} Crore`;
    } else if (val >= 100000) {
       return `Rs. ${(val / 100000).toFixed(2)} Lakh`;
    } else {
       return `Rs. ${Math.round(val).toLocaleString('en-NP')}`;
    }
  };

  return (
    <div id="calculator-section" className="bg-white rounded-2xl shadow-xl overflow-hidden border border-brand-900/10">
      <div className="bg-brand-900 px-6 py-8 text-white">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-brand-800/80 rounded-xl text-gold-500 border border-gold-500/30">
              <Calculator className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold tracking-tight font-display text-white">Interactive Property Feasibility Portal</h3>
              <p className="text-sm text-brand-500/80 mt-1 font-sans">Simulate expected monthly income vs acquisition costs under standard commercial/microfinance guidelines</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-gold-500/15 text-gold-400 border border-gold-500/30">
            <Sparkles className="h-3.5 w-3.5" /> Client Sandbox
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-gray-100">
        {/* Left Side: Parameters (Input Form) */}
        <div className="lg:col-span-7 p-6 sm:p-8 space-y-6">
          <h4 className="text-sm font-semibold tracking-wider text-brand-700 uppercase">1. Investment Variables</h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Purchase Price */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-widest flex justify-between">
                <span>Property Price (Lakhs)</span>
                <span className="text-brand-900 font-bold">{formatNPR(purchasePrice)}</span>
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min="30"
                  max="1200"
                  step="10"
                  value={purchasePriceLakhs}
                  onChange={(e) => setPurchasePriceLakhs(Number(e.target.value))}
                  className="w-full accent-gold-500 cursor-pointer"
                />
              </div>
              <div className="flex justify-between text-[10px] text-gray-400 font-mono">
                <span>30 Lakh (Napi Plot)</span>
                <span>12 Crore (Estate)</span>
              </div>
            </div>

            {/* Renovation Costs */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-widest flex justify-between">
                <span>Renovation & Refurbishing (Lakhs)</span>
                <span className="text-brand-900 font-bold">{formatNPR(refurbishCost)}</span>
              </label>
              <div className="flex items-center gap-2" id="refurbish-val">
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={refurbishLakhs}
                  onChange={(e) => setRefurbishLakhs(Number(e.target.value))}
                  className="w-full accent-gold-500 cursor-pointer"
                />
              </div>
              <div className="flex justify-between text-[10px] text-gray-400 font-mono">
                <span>0 (Ready Move)</span>
                <span>1 Crore (Full Overhaul)</span>
              </div>
            </div>

            {/* Loan Funding Ratio */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-widest flex justify-between">
                <span>Bank Financing Portion</span>
                <span className="text-brand-900 font-bold">{loanPercent}% Loan</span>
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min="0"
                  max="80"
                  step="5"
                  value={loanPercent}
                  onChange={(e) => setLoanPercent(Number(e.target.value))}
                  className="w-full accent-brand-500 cursor-pointer"
                />
              </div>
              <div className="flex justify-between text-[10px] text-gray-400 font-mono">
                <span>0% (Cash Only)</span>
                <span>80% (Max Allowed)</span>
              </div>
            </div>

            {/* Interest Rate */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-widest flex justify-between">
                <span>Bank Interest Rate (p.a.)</span>
                <span className="text-brand-900 font-bold">{interestRate}%</span>
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min="7.5"
                  max="16"
                  step="0.25"
                  value={interestRate}
                  onChange={(e) => setInterestRate(Number(e.target.value))}
                  className="w-full accent-brand-500 cursor-pointer"
                />
              </div>
              <div className="flex justify-between text-[10px] text-gray-400 font-mono">
                <span>7.5% (A-Grade Prime)</span>
                <span>16% (Microfinance Limit)</span>
              </div>
            </div>

            {/* Tenure */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-widest flex justify-between">
                <span>Loan Tenure</span>
                <span className="text-brand-900 font-bold">{loanTenure} Years</span>
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min="3"
                  max="30"
                  step="1"
                  value={loanTenure}
                  onChange={(e) => setLoanTenure(Number(e.target.value))}
                  className="w-full accent-brand-500 cursor-pointer"
                />
              </div>
              <div className="flex justify-between text-[10px] text-gray-400 font-mono">
                <span>3 Years</span>
                <span>30 Years</span>
              </div>
            </div>

            {/* Expected Rent */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-widest flex justify-between">
                <span>Expected Monthly rent</span>
                <span className="text-brand-900 font-bold">{formatNPR(expectedMonthlyRent)}</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400 font-mono text-xs">
                  Rs.
                </div>
                <input
                  type="number"
                  min="0"
                  max="1500000"
                  step="1000"
                  value={expectedMonthlyRent}
                  onChange={(e) => setExpectedMonthlyRent(Math.abs(Number(e.target.value)))}
                  className="w-full pl-9 pr-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-brand-900 font-medium focus:ring-2 focus:ring-brand-500 outline-none"
                />
              </div>
              <div className="flex justify-between text-[10px] text-gray-400 font-mono">
                <span>Unbuilt / 0 Rent</span>
                <span>Estimate realistic rental yields</span>
              </div>
            </div>
          </div>

          {/* Quick Manual Entry Details */}
          <div className="p-4 bg-cream-50 rounded-xl border border-cream-100 flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-gold-500 shrink-0 mt-0.5" />
            <div className="text-xs text-brand-700 space-y-1">
              <span className="font-semibold block text-brand-900">Total Purchase Cost Calculations:</span>
              <p>We automatically add <strong>2% Governmental Registry Fees</strong> ({formatNPR(registrationFees)}) to your total cash breakdown to prevent unexpected financial surprises at the Land Revenue Office (Malpot).</p>
            </div>
          </div>
        </div>

        {/* Right Side: Analysis Results */}
        <div className="lg:col-span-5 p-6 sm:p-8 bg-gray-50/50 space-y-6 flex flex-col justify-between">
          <div>
            <h4 className="text-sm font-semibold tracking-wider text-brand-700 uppercase">2. Financial Analysis Report</h4>

            {/* Feasibility score gauge */}
            <div className="mt-4 p-5 bg-white border border-gray-100 rounded-2xl shadow-sm text-center relative overflow-hidden">
              <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-red-500 via-amber-400 to-emerald-500" />
              <span className="text-xs font-semibold text-gray-500 block uppercase tracking-widest mt-1">Feasibility Score</span>
              
              <div className="my-3 flex items-baseline justify-center gap-1.5">
                <span className="text-5xl font-black font-display text-brand-900">{feasibilityScore}</span>
                <span className="text-xl font-bold text-gray-400">/ 100</span>
              </div>

              <div className={`px-4 py-1.5 rounded-full text-xs font-bold border inline-block ${verdictColor}`}>
                {verdictText}
              </div>

              <p className="text-xs text-gray-600 mt-2.5 max-w-sm mx-auto leading-relaxed">
                {verdictDesc}
              </p>
            </div>

            {/* Income vs Cost breakdown */}
            <div className="mt-6 space-y-3.5">
              <div className="flex justify-between items-center text-sm border-b border-gray-100 pb-2">
                <span className="text-gray-500 font-medium">Expected Rent (Net Monthly)</span>
                <span className="font-bold text-emerald-600">+{formatNPR(netRentIncome)}</span>
              </div>
              <div className="flex justify-between items-center text-sm border-b border-gray-100 pb-2">
                <span className="text-gray-500 font-medium">Monthly Bank EMI Service</span>
                <span className="font-bold text-red-500">-{formatNPR(monthlyEMI)}</span>
              </div>
              <div className="flex justify-between items-center p-3 rounded-xl bg-white border border-gray-100 shadow-xs">
                <span className="text-sm font-semibold text-brand-900">Net Monthly Surplus</span>
                <span className={`text-base font-black ${monthlyCashflow >= 0 ? "text-emerald-600" : "text-brand-800"}`}>
                  {monthlyCashflow >= 0 ? "+" : ""}{formatNPR(monthlyCashflow)}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-4 text-xs">
                <div className="bg-white p-3 rounded-xl border border-gray-100">
                  <span className="text-gray-400 block pb-1">Capitalization Rate</span>
                  <span className="font-bold text-brand-900 text-sm flex items-center gap-1">
                    <TrendingUp className="h-3.5 w-3.5 text-gold-500" /> {capRate.toFixed(2)}%
                  </span>
                </div>
                <div className="bg-white p-3 rounded-xl border border-gray-100">
                  <span className="text-gray-400 block pb-1">Required Capital</span>
                  <span className="font-bold text-brand-900 text-xs text-ellipsis overflow-hidden">
                    {formatNPR(downPayment)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Core Expert Advice - Voted on the simulation model */}
          <div className="border-t border-gray-200/60 pt-5 space-y-3.5 mt-5">
            <h5 className="text-[11px] font-bold text-brand-700 tracking-wider uppercase">Vetted Staff Perspectives on this Simulation:</h5>
            
            <div className="space-y-3">
              {/* Lawyer */}
              <div className="flex gap-2.5 items-start">
                <Scale className="h-4 w-4 text-gold-500 shrink-0 mt-0.5" />
                <p className="text-[11px] text-gray-600">
                  <strong className="text-brand-900">Lawyer Sapkota:</strong>{" "}
                  {loanPercent > 70 
                    ? "70%+ gearing requires extra bank collateral documentation. We must secure official Land Registry approvals (Dakhil Kharij)." 
                    : "Excellent safety. Land appraisal aligns nicely with collateral ratios. Drafting clear property deeds will be fast and seamless."}
                </p>
              </div>

              {/* Engineer */}
              <div className="flex gap-2.5 items-start">
                <HardHat className="h-4 w-4 text-gold-500 shrink-0 mt-0.5" />
                <p className="text-[11px] text-gray-600">
                  <strong className="text-brand-900">Er. Adhikari:</strong>{" "}
                  {refurbishCost > 0
                    ? `Allocating ${formatNPR(refurbishCost)} for remodeling allows implementing eco-solar backups, earthquake-re-reinforcements, and concrete cures.`
                    : "Zero refurbishment selected. We highly advise a 1% structural reserve fund allocation for any old building in Kathmandu's humid monsoons."}
                </p>
              </div>

              {/* Designer */}
              <div className="flex gap-2.5 items-start">
                <PenTool className="h-4 w-4 text-gold-500 shrink-0 mt-0.5" />
                <p className="text-[11px] text-gray-600">
                  <strong className="text-brand-900">Designer Priyanka:</strong>{" "}
                  {expectedMonthlyRent / purchasePrice > 0.005
                    ? "Ambitious expected rental yield. We recommend a modular, floor-unit partition project post-purchase to attract expats."
                    : "Conservative yields are safe. Adding false ceilings, structural glass, and micro-gardens will trigger higher bids easily."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
