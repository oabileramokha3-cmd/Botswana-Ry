import React, { useState } from 'react';
import { 
  Calculator, 
  HelpCircle, 
  FileCheck, 
  ArrowRight, 
  CheckCircle2, 
  Info,
  Calendar,
  Percent
} from 'lucide-react';

interface FinanceCalculatorProps {
  onPreFillInquiry: (notes: string, program: string) => void;
}

export const FinanceCalculator: React.FC<FinanceCalculatorProps> = ({
  onPreFillInquiry,
}) => {
  // Preset programs in Botswana
  const programs = [
    {
      id: 'ceda',
      name: 'CEDA Agri-Business Loan',
      rate: 5.75,
      description: 'Subsidized citizen rate for agricultural machinery & tractors.',
      badge: 'Most Popular in Botswana'
    },
    {
      id: 'ndb',
      name: 'NDB Machinery Facility',
      rate: 8.5,
      description: 'National Development Bank term asset finance with seasonal grace period.',
      badge: 'Development Facility'
    },
    {
      id: 'commercial',
      name: 'Commercial Asset Finance',
      rate: 11.5,
      description: 'Fast bank approval (First National Bank, Stanbic, Absa Botswana).',
      badge: 'Commercial Banks'
    }
  ];

  const [selectedProgram, setSelectedProgram] = useState('ceda');
  const [equipmentCost, setEquipmentCost] = useState<number>(595000); // Default to RY-Terra 125
  const [depositPercent, setDepositPercent] = useState<number>(15);
  const [termYears, setTermYears] = useState<number>(5);
  const [scheduleType, setScheduleType] = useState<'monthly' | 'seasonal'>('monthly');

  const currentProgram = programs.find((p) => p.id === selectedProgram) || programs[0];

  // Calculations
  const depositAmount = (equipmentCost * depositPercent) / 100;
  const loanPrincipal = equipmentCost - depositAmount;
  const annualInterestRate = currentProgram.rate / 100;
  const totalMonths = termYears * 12;
  const monthlyRate = annualInterestRate / 12;

  // Standard amortized monthly payment
  const monthlyInstallment = 
    monthlyRate > 0
      ? (loanPrincipal * monthlyRate * Math.pow(1 + monthlyRate, totalMonths)) / 
        (Math.pow(1 + monthlyRate, totalMonths) - 1)
      : loanPrincipal / totalMonths;

  // Seasonal semi-annual payment (twice per year after summer harvest & winter crop)
  const seasonalInstallment = monthlyInstallment * 6;
  const totalRepayment = monthlyInstallment * totalMonths;
  const totalInterest = totalRepayment - loanPrincipal;

  const formatPula = (num: number) => `P ${Math.round(num).toLocaleString('en-US')}`;

  const handleRequestQuoteWithFinance = () => {
    const notes = `Estimated repayment plan (${currentProgram.name}, ${currentProgram.rate}% benchmark). Equipment Cost: ${formatPula(equipmentCost)}, Deposit: ${depositPercent}% (${formatPula(depositAmount)}), Term: ${termYears} Years. Indicative ${scheduleType === 'monthly' ? 'Monthly' : 'Seasonal'} payment: ${formatPula(scheduleType === 'monthly' ? monthlyInstallment : seasonalInstallment)}. Please provide an official BWP pro-forma invoice.`;
    onPreFillInquiry(notes, currentProgram.name);
  };

  return (
    <section id="finance" className="py-16 sm:py-20 bg-[#0c0d12] border-t border-[#1f2330]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#221010] border border-red-900/60 text-red-400 text-xs font-bold uppercase tracking-wider">
            <Calculator className="w-3.5 h-3.5" />
            Equipment Financing Estimator
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight font-heading">
            MACHINERY REPAYMENT ESTIMATOR
          </h2>
          <p className="text-xs sm:text-sm text-gray-300">
            Estimate indicative monthly or post-harvest repayments for your equipment purchase. RY AGRI Botswana welcomes customers funded by CEDA, NDB, and commercial banks and issues official BWP pro-forma invoices for your application.
          </p>
        </div>

        {/* Calculator Grid */}
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Controls Column */}
          <div className="lg:col-span-7 bg-[#12141c] border border-[#262b3a] rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl">
            {/* Program Tabs */}
            <div>
              <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-2.5">
                Select Reference Funding Benchmark
              </label>
              <div className="grid sm:grid-cols-3 gap-2.5">
                {programs.map((prog) => {
                  const isSelected = prog.id === selectedProgram;
                  return (
                    <button
                      key={prog.id}
                      onClick={() => setSelectedProgram(prog.id)}
                      className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                        isSelected
                          ? 'bg-[#211111] border-red-500 shadow-md shadow-red-950/40 text-white'
                          : 'bg-[#181a24] border-[#292e3e] text-gray-300 hover:border-gray-600'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-bold">{prog.name}</span>
                        </div>
                        <span className="text-[10px] text-gray-400 block line-clamp-2">
                          {prog.description}
                        </span>
                      </div>
                      <div className="mt-3 flex items-baseline justify-between pt-2 border-t border-white/5">
                        <span className="text-xs text-red-400 font-extrabold">{prog.rate}% p.a.</span>
                        {isSelected && <span className="text-[10px] bg-red-600 px-1.5 py-0.5 rounded text-white font-bold">Active</span>}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Equipment Cost Slider */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-gray-300">Equipment / Machinery Package Cost:</span>
                <span className="font-black text-white text-base text-red-400">{formatPula(equipmentCost)}</span>
              </div>
              <input
                type="range"
                min="50000"
                max="2500000"
                step="25000"
                value={equipmentCost}
                onChange={(e) => setEquipmentCost(Number(e.target.value))}
                className="w-full h-2 bg-[#212534] rounded-lg appearance-none cursor-pointer accent-red-600"
              />
              <div className="flex justify-between text-[11px] text-gray-500">
                <span>P 50,000 (Implements)</span>
                <span>P 850,000 (185HP Tractor)</span>
                <span>P 2.5M+ (Harvester Package)</span>
              </div>
            </div>

            {/* Deposit Slider */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-gray-300">Deposit / Farmer Contribution ({depositPercent}%):</span>
                <span className="font-bold text-white">{formatPula(depositAmount)}</span>
              </div>
              <input
                type="range"
                min="0"
                max="40"
                step="5"
                value={depositPercent}
                onChange={(e) => setDepositPercent(Number(e.target.value))}
                className="w-full h-2 bg-[#212534] rounded-lg appearance-none cursor-pointer accent-red-600"
              />
              <div className="flex justify-between text-[11px] text-gray-500">
                <span>0% (Full Facility)</span>
                <span>15% (Standard Deposit)</span>
                <span>40% (Reduced Interest)</span>
              </div>
            </div>

            {/* Loan Term Selector */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-gray-300">
                Repayment Tenure (Years):
              </label>
              <div className="grid grid-cols-5 gap-2">
                {[2, 3, 4, 5, 7].map((yr) => (
                  <button
                    key={yr}
                    onClick={() => setTermYears(yr)}
                    className={`py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      termYears === yr
                        ? 'bg-red-600 text-white'
                        : 'bg-[#181a24] text-gray-300 hover:bg-[#202330] border border-[#2b3040]'
                    }`}
                  >
                    {yr} Years
                  </button>
                ))}
              </div>
            </div>

            {/* Repayment Frequency */}
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-2">
                Repayment Schedule Preference:
              </label>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <button
                  onClick={() => setScheduleType('monthly')}
                  className={`p-3 rounded-xl border flex items-center gap-2 cursor-pointer transition-colors ${
                    scheduleType === 'monthly'
                      ? 'bg-red-950/40 border-red-500 text-white font-bold'
                      : 'bg-[#181a24] border-[#292e3e] text-gray-400'
                  }`}
                >
                  <Calendar className="w-4 h-4 text-red-400" />
                  <span>Monthly Installments</span>
                </button>

                <button
                  onClick={() => setScheduleType('seasonal')}
                  className={`p-3 rounded-xl border flex items-center gap-2 cursor-pointer transition-colors ${
                    scheduleType === 'seasonal'
                      ? 'bg-red-950/40 border-red-500 text-white font-bold'
                      : 'bg-[#181a24] border-[#292e3e] text-gray-400'
                  }`}
                >
                  <Calendar className="w-4 h-4 text-red-400" />
                  <span>Seasonal (Post-Harvest)</span>
                </button>
              </div>
            </div>
          </div>

          {/* Results Summary Box */}
          <div className="lg:col-span-5 bg-gradient-to-br from-[#16141a] via-[#151215] to-[#1a0e0e] border border-red-900/40 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6 relative overflow-hidden">
            <div className="border-b border-red-900/30 pb-4">
              <span className="text-[11px] font-bold uppercase tracking-wider text-red-400 block mb-1">
                Indicative Repayment Estimate
              </span>
              <div className="text-3xl sm:text-4xl font-black text-white font-heading">
                {scheduleType === 'monthly' ? formatPula(monthlyInstallment) : formatPula(seasonalInstallment)}
                <span className="text-xs font-normal text-gray-400 ml-1.5">
                  / {scheduleType === 'monthly' ? 'month' : 'semi-annual harvest'}
                </span>
              </div>
              <span className="text-xs text-gray-400 block mt-1">
                Indicative figure using {currentProgram.name} ({currentProgram.rate}% p.a.). Final terms are set by your lender.
              </span>
            </div>

            {/* Breakdown List */}
            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-1.5 border-b border-white/5">
                <span className="text-gray-400">Total Machinery Cost:</span>
                <span className="text-white font-semibold">{formatPula(equipmentCost)}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-white/5">
                <span className="text-gray-400">Your Deposit ({depositPercent}%):</span>
                <span className="text-white font-semibold">{formatPula(depositAmount)}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-white/5">
                <span className="text-gray-400">Loan Facility Amount:</span>
                <span className="text-white font-semibold">{formatPula(loanPrincipal)}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-white/5">
                <span className="text-gray-400">Repayment Period:</span>
                <span className="text-white font-semibold">{termYears} Years ({totalMonths} months)</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-white/5">
                <span className="text-gray-400">Total Estimated Interest:</span>
                <span className="text-red-400 font-semibold">{formatPula(totalInterest)}</span>
              </div>
            </div>

            {/* Pro-forma Callout */}
            <div className="bg-[#1f1313] p-4 rounded-xl border border-red-800/40 text-xs text-gray-300 space-y-2">
              <div className="flex items-center gap-2 font-bold text-white">
                <FileCheck className="w-4 h-4 text-red-400" />
                <span>Funded by CEDA, NDB, or a Bank?</span>
              </div>
              <p className="text-[11px] text-gray-300 leading-relaxed">
                We welcome customers purchasing through CEDA, NDB, and commercial agricultural banks. RY AGRI Botswana prepares formal BWP pro-forma invoices, specification sheets, and dealership documentation to support your funding application.
              </p>
            </div>

            {/* CTA */}
            <button
              onClick={handleRequestQuoteWithFinance}
              className="w-full py-3.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-sm tracking-wide shadow-lg shadow-red-950/60 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Get Official Pro-Forma Invoice</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
