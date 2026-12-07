import React, { useState } from 'react';
import { 
  Leaf, 
  TrendingDown, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight, 
  BarChart2,
  Clock,
  Wrench,
  Calendar,
  Zap,
  AlertTriangle
} from 'lucide-react';
import { translations, formatCurrency, getTechName, getTechCategory, getTechDescription } from '../i18n';

export default function AbatementDesk({ 
  facility, 
  state,
  allowanceMarketPrice = 42.50, 
  onImplementAbatement,
  lang = 'vi',
  currency = 'USD'
}) {
  const [loadingTechId, setLoadingTechId] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const t = translations[lang] || translations.vi;
  const isVi = lang === 'vi';

  const currentPeriod = state?.currentPeriod || 1;
  const totalPeriods = state?.totalPeriods || 3;
  const startYear = state?.parameters?.startYear || 2025;
  const periodLen = state?.parameters?.periodLengthYears || 2;
  const currentStartYear = startYear + (currentPeriod - 1) * periodLen;
  const currentEndYear = currentStartYear + periodLen - 1;
  const pilotEndYear = startYear + totalPeriods * periodLen - 1;

  const formatPeriodLabel = (p) => {
    const s = startYear + (p - 1) * periodLen;
    const e = s + periodLen - 1;
    return s === e ? `${s}` : `${s}–${e}`;
  };

  const technologies = facility?.abatementTechnologies || [];
  const sortedTechs = [...technologies].sort((a, b) => a.unitCost - b.unitCost);

  const handleImplement = async (tech) => {
    setErrorMsg('');
    if (facility.cash < tech.capex) {
      setErrorMsg(`${t.insufficientCash}: Cần ${formatCurrency(tech.capex, currency)} nhưng số dư khả dụng là ${formatCurrency(facility.cash, currency)}`);
      return;
    }

    setLoadingTechId(tech.id);
    try {
      await onImplementAbatement(facility.id, tech.id);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoadingTechId(null);
    }
  };

  const getTechStatus = (tech) => {
    if (tech.status) return tech.status;
    if (tech.implemented) return 'OPERATIONAL';
    if (tech.invested) return 'IN_CONSTRUCTION';
    return 'AVAILABLE';
  };

  const totalPossibleAbatement = technologies.reduce((s, item) => s + item.abatementTons, 0);
  const totalActiveAbatement = technologies.reduce((s, item) => {
    const st = getTechStatus(item);
    if (st === 'OPERATIONAL') return s + item.abatementTons;
    if (st === 'RAMPING_UP') return s + (item.effectiveAbatement || 0);
    return s;
  }, 0);
  const totalPendingAbatement = technologies.reduce((s, item) => {
    const st = getTechStatus(item);
    if (st === 'IN_CONSTRUCTION') return s + item.abatementTons;
    if (st === 'RAMPING_UP') return s + Math.max(0, item.abatementTons - (item.effectiveAbatement || 0));
    return s;
  }, 0);
  
  const annualSavings = technologies.reduce((s, item) => {
    const st = getTechStatus(item);
    if (st === 'OPERATIONAL') return s + (item.annualOpexSavings || 0);
    if (st === 'RAMPING_UP') return s + Math.round((item.annualOpexSavings || 0) * (item.activeFraction || 0));
    return s;
  }, 0);

  return (
    <div className="space-y-6">
      
      {/* Intro & Economic Concept Banner */}
      <div className="bg-slate-900 border border-teal-500/30 rounded-3xl p-6 shadow-md">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-teal-400 font-bold text-xs uppercase tracking-wide">
              <Leaf className="w-4 h-4" />
              {t.macTitle}
            </div>
            <h2 className="text-xl font-black text-white mt-1">{t.macSubtitle}</h2>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
              {t.macDescription} ({isVi ? 'Giá hạn ngạch tham chiếu hiện tại:' : 'Current market allowance price:'}{' '}
              <span className="text-emerald-400 font-mono font-bold">{formatCurrency(allowanceMarketPrice, currency)}/tCO2e</span>).{' '}
              <span className="text-amber-300 font-medium">
                {isVi
                  ? 'Lưu ý: Các dự án chuyển đổi nhiên liệu và công nghệ sâu cần 1–4 năm nghiên cứu, đầu tư xây dựng trước khi vận hành và tạo ra kết quả giảm phát thải.'
                  : 'Note: Fuel switching and deep decarbonization projects require 1–4 years of R&D and construction before coming online and reducing emissions.'}
              </span>
            </p>
          </div>

          <div className="bg-slate-950/80 p-3.5 rounded-2xl border border-slate-800 text-right shrink-0">
            <span className="text-[10px] text-slate-400 uppercase font-semibold block">
              {isVi ? `Cắt Giảm Hiệu Lực (Kỳ ${currentPeriod}: ${formatPeriodLabel(currentPeriod)})` : `Active Reduction (Period ${currentPeriod})`}
            </span>
            <div className="text-xl font-black font-mono text-teal-400">
              {totalActiveAbatement.toLocaleString()} <span className="text-xs text-slate-400 font-normal">/ {totalPossibleAbatement.toLocaleString()} tCO2e</span>
            </div>
            {totalPendingAbatement > 0 && (
              <div className="text-[11px] text-amber-400 font-semibold mt-0.5 flex items-center justify-end gap-1">
                <Wrench className="w-3 h-3" />
                <span>
                  {isVi
                    ? `Đang đầu tư/xây dựng: +${totalPendingAbatement.toLocaleString()} t chờ vận hành`
                    : `In construction pipeline: +${totalPendingAbatement.toLocaleString()} t pending`}
                </span>
              </div>
            )}
            <span className="text-[11px] text-emerald-400 font-medium block mt-0.5">
              {t.annualSavings}: {annualSavings >= 0 ? '+' : ''}{formatCurrency(annualSavings, currency)}/{isVi ? 'năm' : 'yr'}
            </span>
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="bg-rose-950/60 border border-rose-500/40 rounded-xl p-3 flex items-center gap-2 text-xs text-rose-300">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Visual MAC Curve Bar Comparison */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wide flex items-center gap-1.5">
            <BarChart2 className="w-4 h-4 text-teal-400" />
            {isVi ? 'Đường Chi Phí Giảm Phát Thải Biên & Thời Gian Triển Khai' : 'Marginal Abatement Cost & Deployment Lead Time'}
          </h3>
          <span className="text-xs font-mono text-emerald-400 font-bold">
            {isVi ? 'Giá Hạn Ngạch Sàn:' : 'Market Allowance:'} {formatCurrency(allowanceMarketPrice, currency)}/t
          </span>
        </div>

        <div className="space-y-2.5 pt-2">
          {sortedTechs.map((tech) => {
            const isCheaper = tech.unitCost <= allowanceMarketPrice;
            const savingsPerTon = Math.abs(allowanceMarketPrice - tech.unitCost);
            const leadYears = tech.leadTimeYears != null ? Number(tech.leadTimeYears) : 0;
            const status = getTechStatus(tech);
            
            return (
              <div key={tech.id} className="space-y-1">
                <div className="flex items-center justify-between text-xs gap-2 flex-wrap">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-slate-200">{getTechName(tech, lang)}</span>
                    <span className="text-[10px] text-slate-400">({tech.abatementTons.toLocaleString()} t/{isVi ? 'kỳ' : 'period'})</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-semibold inline-flex items-center gap-1 ${
                      leadYears === 0
                        ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                        : leadYears <= 2
                        ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                        : 'bg-purple-500/15 text-purple-300 border border-purple-500/30'
                    }`}>
                      <Clock className="w-2.5 h-2.5" />
                      {leadYears === 0
                        ? (isVi ? 'Vận hành ngay' : 'Immediate')
                        : (isVi ? `${leadYears} năm` : `${leadYears} yr${leadYears > 1 ? 's' : ''}`)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 font-mono">
                    <span className={`font-bold ${isCheaper ? 'text-teal-400' : 'text-amber-400'}`}>
                      {formatCurrency(tech.unitCost, currency)}/t
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {isCheaper ? `(${t.saveVsBuying} ${formatCurrency(savingsPerTon, currency)}/t)` : `(${t.higherThanMarket})`}
                    </span>
                  </div>
                </div>

                <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden flex relative">
                  <div 
                    className={`h-full rounded-full transition-all duration-500 ${
                      status === 'OPERATIONAL'
                        ? 'bg-emerald-500'
                        : status === 'RAMPING_UP'
                        ? 'bg-cyan-500'
                        : status === 'IN_CONSTRUCTION'
                        ? 'bg-amber-500/80'
                        : isCheaper ? 'bg-teal-500' : 'bg-amber-500'
                    }`}
                    style={{ width: `${Math.min(100, (tech.unitCost / 20) * 100)}%` }}
                  />
                  <div 
                    className="absolute top-0 bottom-0 w-0.5 bg-emerald-300 shadow-sm z-10"
                    style={{ left: `${Math.min(100, (allowanceMarketPrice / 20) * 100)}%` }}
                    title={`${isVi ? 'Giá hạn ngạch hiện tại:' : 'Current Allowance Price:'} ${formatCurrency(allowanceMarketPrice, currency, false, lang)}`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Abatement Project Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {technologies.map((tech) => {
          const isCheaper = tech.unitCost <= allowanceMarketPrice;
          const canAfford = facility.cash >= tech.capex;
          const isLoading = loadingTechId === tech.id;
          const leadYears = tech.leadTimeYears != null ? Number(tech.leadTimeYears) : 0;
          const status = getTechStatus(tech);

          // Projected timeline if invested right now
          const projectedOpYear = currentStartYear + leadYears;
          const projectedOpPeriod = Math.floor((projectedOpYear - startYear) / periodLen) + 1;
          const exceedsPilot = projectedOpYear > pilotEndYear;

          // Actual timeline if already invested
          const actualOpYear = tech.operationalYear || projectedOpYear;
          const actualOpPeriod = tech.operationalPeriod || projectedOpPeriod;
          const activePct = Math.round((tech.activeFraction || (status === 'OPERATIONAL' ? 1 : 0)) * 100);
          const effectiveTons = status === 'OPERATIONAL'
            ? tech.abatementTons
            : status === 'RAMPING_UP'
            ? (tech.effectiveAbatement || Math.round(tech.abatementTons * (tech.activeFraction || 0)))
            : 0;

          // Construction progress percentage for IN_CONSTRUCTION
          const elapsedYears = tech.investedYear != null ? Math.max(0, currentStartYear - tech.investedYear) : 0;
          const buildProgressPct = leadYears > 0 ? Math.min(95, Math.max(15, Math.round((elapsedYears / leadYears) * 100))) : 100;

          const cardStyle =
            status === 'OPERATIONAL'
              ? 'bg-emerald-950/15 border-emerald-500/35'
              : status === 'RAMPING_UP'
              ? 'bg-cyan-950/20 border-cyan-500/40'
              : status === 'IN_CONSTRUCTION'
              ? 'bg-amber-950/15 border-amber-500/40'
              : 'bg-slate-900 border-slate-800 hover:border-slate-700';

          const leadNote = isVi
            ? (tech.leadTimeNoteVi || (leadYears === 0 ? 'Vận hành ngay trong kỳ hiện tại.' : `Cần ${leadYears} năm nghiên cứu, đầu tư lắp đặt trước khi vận hành.`))
            : (tech.leadTimeNote || (leadYears === 0 ? 'Operational immediately in current period.' : `Requires ${leadYears} year(s) of R&D and installation before operating.`));

          return (
            <div 
              key={tech.id}
              className={`rounded-2xl p-5 border transition-all flex flex-col justify-between ${cardStyle}`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                        {getTechCategory(tech, lang)}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded inline-flex items-center gap-1 border ${
                        leadYears === 0
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                          : leadYears <= 2
                          ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                          : 'bg-purple-500/15 text-purple-300 border-purple-500/30'
                      }`}>
                        {leadYears === 0 ? <Zap className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                        {leadYears === 0
                          ? (isVi ? 'Triển khai ngay' : 'Immediate')
                          : (isVi ? `Triển khai: ${leadYears} năm` : `Lead time: ${leadYears} yr${leadYears > 1 ? 's' : ''}`)}
                      </span>
                    </div>
                    <h4 className="text-base font-bold text-white mt-1.5">{getTechName(tech, lang)}</h4>
                    <p className="text-xs text-slate-400 mt-1">{getTechDescription(tech, lang)}</p>
                  </div>

                  {status === 'OPERATIONAL' && (
                    <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 rounded-lg shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {isVi ? 'Đang Hoạt Động' : 'Operational'}
                    </span>
                  )}
                  {status === 'RAMPING_UP' && (
                    <span className="flex items-center gap-1 text-[11px] font-bold text-cyan-300 bg-cyan-500/15 border border-cyan-500/35 px-2.5 py-1 rounded-lg shrink-0">
                      <Clock className="w-3.5 h-3.5" />
                      {isVi ? `Chạy Thử (${activePct}%)` : `Ramping (${activePct}%)`}
                    </span>
                  )}
                  {status === 'IN_CONSTRUCTION' && (
                    <span className="flex items-center gap-1 text-[11px] font-bold text-amber-300 bg-amber-500/15 border border-amber-500/35 px-2.5 py-1 rounded-lg shrink-0">
                      <Wrench className="w-3.5 h-3.5" />
                      {isVi ? 'Đang Đầu Tư' : 'In Progress'}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-2 py-3 my-3 border-y border-slate-800/80 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-500 block">{t.reductionPotential}</span>
                    <span className="font-mono font-bold text-teal-400">-{tech.abatementTons.toLocaleString()} t</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">{t.capitalCost}</span>
                    <span className="font-mono font-bold text-white">{formatCurrency(tech.capex, currency, true)}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">{t.unitAbatementCost}</span>
                    <span className={`font-mono font-bold ${isCheaper ? 'text-teal-400' : 'text-amber-400'}`}>
                      {formatCurrency(tech.unitCost, currency)}/t
                    </span>
                  </div>
                </div>

                {/* Deployment Lead Time & Schedule Box */}
                {status === 'IN_CONSTRUCTION' && (
                  <div className="mb-3 p-3 rounded-xl bg-amber-950/35 border border-amber-500/30 space-y-2 text-[11px]">
                    <div className="flex items-center justify-between text-amber-200 font-semibold">
                      <span className="flex items-center gap-1.5">
                        <Wrench className="w-3.5 h-3.5 text-amber-400" />
                        {isVi ? 'Đang nghiên cứu, đầu tư & lắp đặt' : 'Under R&D, investment & construction'}
                      </span>
                      <span className="font-mono text-amber-300">
                        {isVi ? `Còn ${tech.remainingYears || leadYears} năm` : `${tech.remainingYears || leadYears} yr(s) left`}
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
                      <div className="h-full bg-amber-400 rounded-full transition-all" style={{ width: `${buildProgressPct}%` }} />
                    </div>
                    <div className="flex items-center justify-between text-slate-300">
                      <span>{isVi ? `Khởi công: Kỳ ${tech.investedPeriod} (${tech.investedYear})` : `Started: P${tech.investedPeriod} (${tech.investedYear})`}</span>
                      <span className="font-bold text-amber-300">
                        {isVi ? `Vận hành: Năm ${actualOpYear} (Kỳ ${actualOpPeriod})` : `Online: ${actualOpYear} (P${actualOpPeriod})`}
                      </span>
                    </div>
                    <p className="text-[10px] text-amber-200/80">
                      {isVi
                        ? `Kết quả giảm phát thải Kỳ ${currentPeriod}: 0 tCO2e. Tự động kích hoạt cắt giảm -${tech.abatementTons.toLocaleString()} tCO2e khi đến năm ${actualOpYear}.`
                        : `Period ${currentPeriod} reduction: 0 tCO2e. Automatically activates -${tech.abatementTons.toLocaleString()} tCO2e starting ${actualOpYear}.`}
                    </p>
                  </div>
                )}

                {status === 'RAMPING_UP' && (
                  <div className="mb-3 p-3 rounded-xl bg-cyan-950/35 border border-cyan-500/30 space-y-1.5 text-[11px]">
                    <div className="flex items-center justify-between text-cyan-200 font-semibold">
                      <span className="flex items-center gap-1.5">
                        <TrendingDown className="w-3.5 h-3.5 text-cyan-400" />
                        {isVi ? `Đang giảm -${effectiveTons.toLocaleString()} tCO2e (${activePct}%) trong Kỳ ${currentPeriod}` : `Reducing -${effectiveTons.toLocaleString()} tCO2e (${activePct}%) in P${currentPeriod}`}
                      </span>
                    </div>
                    <p className="text-[10px] text-cyan-200/85">
                      {isVi
                        ? `Sau ${leadYears} năm nghiên cứu & lắp đặt, dự án bắt đầu vận hành từ năm ${actualOpYear} (đạt ${activePct}% công suất kỳ này, đạt 100% = -${tech.abatementTons.toLocaleString()} tCO2e từ Kỳ ${currentPeriod + 1}).`
                        : `After ${leadYears} yr(s) setup, commissioning begins in ${actualOpYear} (${activePct}% this period; 100% = -${tech.abatementTons.toLocaleString()} tCO2e from Period ${currentPeriod + 1}).`}
                    </p>
                  </div>
                )}

                {status === 'AVAILABLE' && (
                  <div className="mb-3 p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1.5 text-[11px]">
                    <div className="flex items-start gap-1.5 text-slate-300">
                      <Calendar className="w-3.5 h-3.5 text-teal-400 shrink-0 mt-0.5" />
                      <span>{leadNote}</span>
                    </div>
                    <div className="text-[10px] font-medium pl-5">
                      {leadYears === 0 ? (
                        <span className="text-emerald-400">
                          {isVi
                            ? `→ Vận hành 100% ngay trong Kỳ ${currentPeriod} (${formatPeriodLabel(currentPeriod)}).`
                            : `→ 100% operational immediately in Period ${currentPeriod} (${formatPeriodLabel(currentPeriod)}).`}
                        </span>
                      ) : projectedOpYear <= currentEndYear ? (
                        <span className="text-cyan-300">
                          {isVi
                            ? `→ Nếu đầu tư ngay: Năm ${currentStartYear} lắp đặt, vận hành từ ${projectedOpYear} (đạt ${Math.round(((currentEndYear - projectedOpYear + 1) / periodLen) * 100)}% Kỳ ${currentPeriod}, 100% từ Kỳ ${currentPeriod + 1}).`
                            : `→ If invested now: ${currentStartYear} setup, online in ${projectedOpYear} (${Math.round(((currentEndYear - projectedOpYear + 1) / periodLen) * 100)}% in P${currentPeriod}, 100% from P${currentPeriod + 1}).`}
                        </span>
                      ) : (
                        <span className={exceedsPilot ? 'text-rose-300' : 'text-amber-300'}>
                          {isVi
                            ? `→ Nếu đầu tư ngay: Kỳ ${currentPeriod} chưa giảm phát thải (0 t). Chính thức vận hành từ năm ${projectedOpYear} (Kỳ ${projectedOpPeriod}${projectedOpPeriod <= totalPeriods ? `: ${formatPeriodLabel(projectedOpPeriod)}` : ' — sau giai đoạn thí điểm'}).`
                            : `→ If invested now: 0 reduction in Period ${currentPeriod}. Comes online in ${projectedOpYear} (Period ${projectedOpPeriod}${projectedOpPeriod <= totalPeriods ? `: ${formatPeriodLabel(projectedOpPeriod)}` : ' — post-pilot'}).`}
                        </span>
                      )}
                    </div>
                    {exceedsPilot && (
                      <div className="flex items-center gap-1.5 text-[10px] text-rose-300 bg-rose-950/40 border border-rose-500/30 rounded-lg px-2 py-1 mt-1">
                        <AlertTriangle className="w-3 h-3 shrink-0" />
                        <span>
                          {isVi
                            ? `Cảnh báo: Dự án cần ${leadYears} năm nên sẽ đi vào vận hành sau năm ${pilotEndYear} (ngoài khung thí điểm hiện tại).`
                            : `Warning: ${leadYears}-year lead time means commissioning occurs after ${pilotEndYear} (beyond current pilot).`}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-1 gap-2">
                <span className="text-[11px] text-slate-400">
                  {tech.annualOpexSavings > 0 
                    ? `${isVi ? 'Tiết kiệm vận hành:' : 'Opex benefit:'} +${formatCurrency(tech.annualOpexSavings, currency)}/năm` 
                    : tech.annualOpexSavings < 0 
                    ? `${isVi ? 'Tải vận hành thêm:' : 'Operating load:'} -${formatCurrency(Math.abs(tech.annualOpexSavings), currency)}/năm` 
                    : (isVi ? 'Opex trung tính' : 'Neutral opex')}
                </span>

                {status === 'OPERATIONAL' ? (
                  <span className="text-xs font-semibold text-emerald-400">
                    {isVi
                      ? `Vận hành từ ${actualOpYear} (Kỳ ${tech.implementedPeriod || actualOpPeriod})`
                      : `Active since ${actualOpYear} (P${tech.implementedPeriod || actualOpPeriod})`}
                  </span>
                ) : status === 'RAMPING_UP' ? (
                  <span className="text-xs font-semibold text-cyan-300">
                    {isVi ? `100% từ Kỳ ${currentPeriod + 1}` : `Full in P${currentPeriod + 1}`}
                  </span>
                ) : status === 'IN_CONSTRUCTION' ? (
                  <span className="text-xs font-semibold text-amber-300">
                    {isVi ? `Mở vận hành: Kỳ ${actualOpPeriod}` : `Online in P${actualOpPeriod}`}
                  </span>
                ) : (
                  <button
                    onClick={() => handleImplement(tech)}
                    disabled={!canAfford || isLoading}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      canAfford 
                        ? leadYears === 0
                          ? 'bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white shadow-md shadow-teal-600/20'
                          : 'bg-gradient-to-r from-amber-600 to-teal-600 hover:from-amber-500 hover:to-teal-500 text-white shadow-md shadow-amber-600/20'
                        : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                    }`}
                  >
                    <span>
                      {isLoading
                        ? (isVi ? 'Đang khởi công...' : 'Investing...')
                        : !canAfford
                        ? t.insufficientCash
                        : leadYears === 0
                        ? (isVi ? 'Triển Khai Ngay' : 'Deploy Now')
                        : (isVi ? 'Đầu Tư & Khởi Công' : 'Invest & Start Build')}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
}
