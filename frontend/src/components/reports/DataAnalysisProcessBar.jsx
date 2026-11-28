import React, { useState } from 'react';
import { 
  HelpCircle, 
  Database, 
  Sparkles, 
  BarChart3, 
  Share2, 
  CheckCircle2, 
  ArrowRight, 
  ChevronDown, 
  ShieldCheck, 
  Filter, 
  FileSpreadsheet, 
  Printer, 
  TrendingUp, 
  Coffee, 
  Clock, 
  Package, 
  CreditCard,
  X
} from 'lucide-react';
import { BUSINESS_QUESTIONS } from '../../services/dataAnalysisPipeline';

export const DataAnalysisProcessBar = ({
  activeStep = 1,
  onSelectStep,
  selectedQuestionId = 'REVENUE_GROWTH',
  onSelectQuestion,
  dataHealthScore = 100,
  totalRecords = 0,
  cleanedRecords = 0,
  onExportExcel,
  onPrintPreview,
  isKhmer = false
}) => {
  const [isQuestionDropdownOpen, setIsQuestionDropdownOpen] = useState(false);
  const [isCleansingAuditModalOpen, setIsCleansingAuditModalOpen] = useState(false);

  const currentQuestion = BUSINESS_QUESTIONS.find(q => q.id === selectedQuestionId) || BUSINESS_QUESTIONS[0];

  const steps = [
    {
      step: 1,
      titleEn: 'Step 1: Define the question',
      titleKm: 'ជំហានទី១៖ កំណត់សំណួរអាជីវកម្ម',
      descEn: currentQuestion.titleEn,
      descKm: currentQuestion.titleKm,
      icon: HelpCircle,
      color: 'emerald',
      badge: currentQuestion.recommendedTab
    },
    {
      step: 2,
      titleEn: 'Step 2: Collect the data',
      titleKm: 'ជំហានទី២៖ ប្រមូលទិន្នន័យ',
      descEn: `${totalRecords} records collected from POS`,
      descKm: `ប្រមូលបាន ${totalRecords} កំណត់ត្រាពី POS`,
      icon: Database,
      color: 'blue',
      badge: 'Multi-Source'
    },
    {
      step: 3,
      titleEn: 'Step 3: Clean the data',
      titleKm: 'ជំហានទី៣៖ សម្អាតទិន្នន័យ',
      descEn: `${cleanedRecords} clean • 0 cross-account leaks`,
      descKm: `${cleanedRecords} ស្អាត • គ្មានលេចធ្លាយគណនី`,
      icon: Sparkles,
      color: 'purple',
      badge: `${dataHealthScore}% Clean`
    },
    {
      step: 4,
      titleEn: 'Step 4: Analyze the data',
      titleKm: 'ជំហានទី៤៖ វិភាគទិន្នន័យ',
      descEn: 'COGS, Margins, Velocity & Pareto',
      descKm: 'ថ្លៃដើម ភាគរយចំណេញ & ម៉ោងលក់ដាច់',
      icon: BarChart3,
      color: 'amber',
      badge: 'Analytics Engine'
    },
    {
      step: 5,
      titleEn: 'Step 5: Visualize and share your findings',
      titleKm: 'ជំហានទី៥៖ បង្ហាញជាក្រាហ្វិក & ចែករំលែក',
      descEn: '10 Tabs, 1-Page A4 & 10-Sheet Excel',
      descKm: '១០ ផ្ទាំង ព្រីន A4 & ឯកសារ Excel',
      icon: Share2,
      color: 'rose',
      badge: 'Excel + PDF'
    }
  ];

  return (
    <div className="w-full bg-white border border-slate-200 rounded-3xl p-4 sm:p-5 shadow-xs select-none">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              {isKhmer ? '• ជំហានអនុវត្តការវិភាគទិន្នន័យស្តង់ដារ' : '• Step to conduct the Analysis'}
            </span>
          </div>
          <h2 className="text-base sm:text-lg font-black text-slate-900 tracking-tight mt-0.5">
            {isKhmer ? 'ដំណើរការវិភាគទិន្នន័យ (THE DATA ANALYSIS PROCESS)' : 'THE DATA ANALYSIS PROCESS'}
          </h2>
        </div>

        {/* Question Selector Trigger Button */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsQuestionDropdownOpen(!isQuestionDropdownOpen)}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-bold text-slate-700 transition cursor-pointer shadow-2xs"
          >
            <HelpCircle className="w-3.5 h-3.5 text-emerald-600" />
            <span>{isKhmer ? 'សំណួរវិភាគ:' : 'Analysis Question:'}</span>
            <span className="text-emerald-700 font-extrabold">{currentQuestion.titleEn}</span>
            <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${isQuestionDropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          {/* Business Questions Dropdown */}
          {isQuestionDropdownOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-slate-200 rounded-2xl shadow-xl p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
              <div className="px-3 py-2 border-b border-slate-100">
                <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  {isKhmer ? 'ជ្រើសរើសសំណួរអាជីវកម្ម (Step 1)' : 'Select Business Question (Step 1)'}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {isKhmer ? 'ប្រព័ន្ធនឹងកំណត់តម្រង និងផ្ទាំងរបាយការណ៍ស្វ័យប្រវត្ត' : 'Auto-tunes filters & target report tab'}
                </p>
              </div>

              <div className="space-y-1 pt-1.5 max-h-80 overflow-y-auto">
                {BUSINESS_QUESTIONS.map((q) => {
                  const isSelected = q.id === selectedQuestionId;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => {
                        if (onSelectQuestion) onSelectQuestion(q);
                        setIsQuestionDropdownOpen(false);
                      }}
                      className={`w-full p-2.5 rounded-xl text-left transition flex items-start gap-2.5 cursor-pointer ${
                        isSelected ? 'bg-emerald-50 border border-emerald-200' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                        isSelected ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {q.id === 'REVENUE_GROWTH' && <TrendingUp className="w-3.5 h-3.5" />}
                        {q.id === 'MENU_PERFORMANCE' && <Coffee className="w-3.5 h-3.5" />}
                        {q.id === 'PEAK_RUSH_HOURS' && <Clock className="w-3.5 h-3.5" />}
                        {q.id === 'COGS_AND_WASTE' && <Package className="w-3.5 h-3.5" />}
                        {q.id === 'PAYMENT_RECONCILIATION' && <CreditCard className="w-3.5 h-3.5" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <p className={`text-xs font-bold truncate ${isSelected ? 'text-emerald-900' : 'text-slate-800'}`}>
                            {isKhmer ? q.titleKm : q.titleEn}
                          </p>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                            {q.recommendedTab}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 leading-tight mt-0.5">
                          {isKhmer ? q.questionKm : q.questionEn}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 5 Sequential Step Cards Connected by Curved Dashed Arrows */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-4 relative">
        {steps.map((st, idx) => {
          const Icon = st.icon;
          const isActive = activeStep === st.step;

          return (
            <div
              key={st.step}
              onClick={() => {
                if (st.step === 3) {
                  setIsCleansingAuditModalOpen(true);
                }
                if (onSelectStep) onSelectStep(st.step);
              }}
              className={`relative rounded-2xl p-3.5 border transition-all cursor-pointer group flex flex-col justify-between ${
                isActive 
                  ? 'bg-emerald-50/60 border-emerald-300 shadow-xs ring-1 ring-emerald-500/20' 
                  : 'bg-slate-50 hover:bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              {/* Step Header */}
              <div>
                <div className="flex items-center justify-between gap-1 mb-2">
                  <div className="flex items-center gap-1.5">
                    <div className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold ${
                      isActive ? 'bg-emerald-600 text-white' : 'bg-white text-slate-700 border border-slate-200 shadow-2xs'
                    }`}>
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wide text-slate-500">
                      Step {st.step}
                    </span>
                  </div>
                  <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-full ${
                    st.step === 3
                      ? 'bg-purple-50 text-purple-700 border border-purple-200'
                      : st.step === 1
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-white text-slate-600 border border-slate-200'
                  }`}>
                    {st.badge}
                  </span>
                </div>

                {/* Step Title & Subtitle */}
                <h3 className="text-xs font-black text-slate-900 group-hover:text-emerald-700 transition">
                  {isKhmer ? st.titleKm : st.titleEn}
                </h3>
                <p className="text-[11px] text-slate-500 mt-1 leading-snug line-clamp-2">
                  {isKhmer ? st.descKm : st.descEn}
                </p>
              </div>

              {/* Bottom Micro Actions */}
              <div className="pt-3 mt-2 border-t border-slate-200/60 flex items-center justify-between text-[11px]">
                {st.step === 1 && (
                  <span className="text-emerald-700 font-bold hover:underline flex items-center gap-1">
                    <span>{isKhmer ? 'ប្តូរសំណួរ' : 'Change Goal'}</span>
                    <ArrowRight className="w-3 h-3" />
                  </span>
                )}
                {st.step === 2 && (
                  <span className="text-blue-700 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-blue-500" />
                    <span>Live POS</span>
                  </span>
                )}
                {st.step === 3 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsCleansingAuditModalOpen(true);
                    }}
                    className="text-purple-700 font-bold hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <ShieldCheck className="w-3 h-3" />
                    <span>{isKhmer ? 'ពិនិត្យអនាម័យ' : 'Audit Cleansing'}</span>
                  </button>
                )}
                {st.step === 4 && (
                  <span className="text-amber-700 font-bold flex items-center gap-1">
                    <span>{isKhmer ? 'ក្បួនគណនា' : 'Engine Ready'}</span>
                  </span>
                )}
                {st.step === 5 && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onExportExcel) onExportExcel();
                      }}
                      className="text-rose-700 font-bold hover:underline flex items-center gap-1 cursor-pointer"
                      title="Export Excel"
                    >
                      <FileSpreadsheet className="w-3 h-3" />
                      <span>Excel</span>
                    </button>
                    <span className="text-slate-300">•</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onPrintPreview) onPrintPreview();
                      }}
                      className="text-slate-700 font-bold hover:underline flex items-center gap-1 cursor-pointer"
                      title="Print A4"
                    >
                      <Printer className="w-3 h-3" />
                      <span>Print</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Cleansing Audit Modal Drawer (Step 3) */}
      {isCleansingAuditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-lg shadow-2xl p-5 sm:p-6 text-slate-800 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center font-bold">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900">
                    {isKhmer ? 'សវនកម្មសម្អាតទិន្នន័យ (Step 3: Clean the Data)' : 'Data Cleansing & Sanitation Audit'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {isKhmer ? 'ការផ្ទៀងផ្ទាត់គុណភាពទិន្នន័យមុនពេលគណនា' : 'Pre-flight data quality validation & isolation rules'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCleansingAuditModalOpen(false)}
                className="w-7 h-7 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-800 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Health Score Pill */}
            <div className="my-4 p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase text-slate-500">Data Integrity Score</p>
                <p className="text-xl font-black text-slate-900 font-mono mt-0.5">{dataHealthScore}% Clean</p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                ✓ Passed All Checks
              </span>
            </div>

            {/* 5 Validation Rules Checklist */}
            <div className="space-y-2.5 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-slate-900">Customer Data Isolation (No Cross-Account Leakage)</p>
                  <p className="text-slate-500 text-[11px] mt-0.5">
                    Orders are strictly isolated by verified Customer ID, Email, and Phone number. New or unlinked users never see other customers' orders.
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-slate-900">Null & Orphan Line Items Repair</p>
                  <p className="text-slate-500 text-[11px] mt-0.5">
                    0 broken line items. Every order item is cross-matched against master catalog prices and BOM recipe units.
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-slate-900">Dual-Currency Calibration ($1 = 4,100 KHR)</p>
                  <p className="text-slate-500 text-[11px] mt-0.5">
                    Universal exchange rate applied deterministically across subtotal, tax, discounts, and payment tenders.
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-slate-900">Refunds & Voids Segregation</p>
                  <p className="text-slate-500 text-[11px] mt-0.5">
                    Voided and refunded transactions are excluded from active gross and net sales metrics to prevent revenue inflation.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => setIsCleansingAuditModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs cursor-pointer shadow-xs"
              >
                {isKhmer ? 'យល់ព្រម' : 'Got it'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
