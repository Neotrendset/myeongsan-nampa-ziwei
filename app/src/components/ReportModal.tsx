import React, { useState } from 'react';
import { X, Printer, Download } from 'lucide-react';
import { PalaceName } from '../data/nampaData';
import { ZiWeiChartResult } from '../engine/ziweiEngine';

const ALL_PALACE_NAMES: PalaceName[] = [
  '명궁', '형제궁', '부처궁', '자녀궁', '재백궁', '질액궁',
  '천이궁', '노복궁', '관록궁', '전택궁', '복덕궁', '부모궁',
];
const CORE_4_PALACES: PalaceName[] = ['명궁', '재백궁', '관록궁', '부처궁'];

interface ReportModalProps {
  open: boolean;
  onClose: () => void;
  chart: ZiWeiChartResult;
  targetYear: number;
  targetMonth: number;
  targetDay: number;
  clientName?: string;
  clientMemo?: string;
}

function getLuckGradeLabel(score: number): string {
  if (score >= 4) return '◎ 大吉';
  if (score >= 1) return '○ 吉';
  if (score >= -1) return '△ 平';
  return 'X 凶';
}

export const ReportModal: React.FC<ReportModalProps> = ({
  open,
  onClose,
  chart,
  targetYear,
  targetMonth,
  targetDay,
  clientName,
  clientMemo,
}) => {
  const [selectedPalaces, setSelectedPalaces] = useState<PalaceName[]>(CORE_4_PALACES);

  if (!open) return null;

  const togglePalace = (name: PalaceName) => {
    setSelectedPalaces((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]
    );
  };

  const keyPalaces = ALL_PALACE_NAMES
    .filter((name) => selectedPalaces.includes(name))
    .map((name) => chart.palaces.find((p) => p.originName === name))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const handleDownloadMarkdown = () => {
    const lines: string[] = [
      `# 명산 남파자미 컨설팅 상담 리포트`,
      ``,
      `- **내담자**: ${clientName || '미지정'}`,
      `- **양력 / 음력**: ${chart.solarDateStr} / ${chart.lunarDateStr}${chart.isLeapLunar ? '(윤달)' : ''}`,
      `- **오행국 / 구분**: ${chart.fiveElementsClass} · ${chart.yinYangGender} · 현재 ${chart.currentAge}세`,
      `- **사주명반**: ${chart.saju.map((s) => `${s.label} ${s.ganZhi}`).join(' | ')}`,
      `- **조회 일시**: ${targetYear}년 ${targetMonth}월 ${targetDay}일 (대한 ${chart.decadalInfo.range[0]}~${chart.decadalInfo.range[1]}세)`,
      ``,
    ];

    if (clientMemo?.trim()) {
      lines.push(`## 상담 메모`, clientMemo.trim(), ``);
    }

    lines.push(`## 12궁 이달의 요약 (${targetYear}년 ${targetMonth}월)`);
    for (const p of chart.palaces) {
      const grade = getLuckGradeLabel(p.monthlyScore);
      const cross = p.palace73CrossMeanings.find((c) => c.source.includes('유월'));
      lines.push(
        `- **${p.originName}(${p.branch})** [${grade} ${p.monthlyScore >= 0 ? `+${p.monthlyScore}` : p.monthlyScore}점] · 유월 ${p.monthlyName} · 유년 ${p.yearlyName}${cross ? ` → ${cross.meaning}` : ''}`
      );
    }

    lines.push(``, `## 핵심 궁 상세 (원국 · 대운 · 유년 · 유월 · 유일)`);
    for (const p of keyPalaces) {
      lines.push(
        ``,
        `### ${p.originName} (${p.heavenlyStem}${p.branch})`,
        `- **원국**: ${p.layerSummary.origin.join(' / ')}`,
        `- **대한**: ${p.layerSummary.decadal.join(' / ')}`,
        `- **유년**: ${p.layerSummary.yearly.join(' / ')}`,
        `- **유월**: ${p.layerSummary.monthly.join(' / ')}`,
        `- **유일**: ${p.layerSummary.daily.join(' / ')}`
      );
    }

    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `남파자미_상담리포트_${chart.solarDateStr}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 p-0 sm:p-4 backdrop-blur-[2px] print:static print:bg-white print:p-0">
      <div className="max-h-[92vh] w-full max-w-3xl overflow-hidden rounded-t-2xl sm:rounded-xl border border-[#E2DDD2] bg-white shadow-xl flex flex-col print:max-h-none print:border-0 print:shadow-none">
        {/* Toolbar (hidden on print) */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2DDD2] px-5 py-3.5 print:hidden">
          <div>
            <h2 className="font-serif-kr text-base font-bold text-[#1A1D24]">내담자 상담 리포트</h2>
            <p className="text-[11px] text-[#5A606D]">인쇄하거나 PDF로 저장, 또는 마크다운 파일로 내보낼 수 있습니다.</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadMarkdown}
              className="inline-flex items-center gap-1 rounded-lg border border-[#E2DDD2] bg-white px-3 py-1.5 text-xs font-medium text-[#1A1D24] hover:bg-[#F7F5F0]"
            >
              <Download className="h-3.5 w-3.5 text-[#246A56]" />
              MD 저장
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1 rounded-lg bg-[#2B4570] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#223759]"
            >
              <Printer className="h-3.5 w-3.5" />
              인쇄 / PDF 저장
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-md p-1.5 text-[#5A606D] hover:bg-[#F7F5F0]"
              aria-label="닫기"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Printable Report Content */}
        <div className="overflow-y-auto p-6 space-y-5 text-xs text-[#1A1D24] print:overflow-visible">
          <div className="flex items-center justify-between border-b-2 border-[#1A1D24] pb-3">
            <div className="flex items-center gap-3">
              <img src="/logo.png" alt="명산 남파자미 컨설팅" className="h-8 w-auto object-contain" />
              <div>
                <h1 className="font-serif-kr text-lg font-bold">명산 남파자미 컨설팅 상담 리포트</h1>
                <div className="text-[11px] text-[#5A606D]">
                  기준일시: {targetYear}년 {targetMonth}월 {targetDay}일
                </div>
              </div>
            </div>
            {clientName && (
              <div className="text-right">
                <div className="text-[10px] text-[#5A606D]">내담자</div>
                <div className="text-sm font-bold">{clientName}</div>
              </div>
            )}
          </div>

          {/* Basic Info & Saju */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-lg border border-[#E2DDD2] bg-[#F7F5F0]/50 p-3.5">
            <div className="space-y-1">
              <div>양력: <strong>{chart.solarDateStr}</strong> · 음력: <strong>{chart.lunarDateStr}{chart.isLeapLunar ? '(윤)' : ''}</strong></div>
              <div>오행국: <strong>{chart.fiveElementsClass}</strong> · 구분: <strong>{chart.yinYangGender}</strong> · <strong>{chart.currentAge}세</strong></div>
              <div>명주: <strong>{chart.soulStar}</strong> · 신주: <strong>{chart.bodyStar}</strong> · 대한: <strong>{chart.decadalInfo.range[0]}~{chart.decadalInfo.range[1]}세</strong></div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {chart.saju.map((s) => (
                <div key={s.label} className="rounded border border-[#E2DDD2] bg-white px-2.5 py-1 text-center">
                  <div className="text-[10px] text-[#5A606D]">{s.label}</div>
                  <div className="font-bold text-sm">{s.ganZhi}</div>
                </div>
              ))}
            </div>
          </div>

          {clientMemo?.trim() && (
            <div className="rounded-lg border border-[#E2DDD2] p-3">
              <div className="font-bold text-[#2B4570] mb-1">상담 메모</div>
              <p className="whitespace-pre-wrap text-[#5A606D]">{clientMemo}</p>
            </div>
          )}

          {/* 12 Palaces Summary Grid */}
          <div>
            <h3 className="font-serif-kr text-sm font-bold mb-2">12궁 이달의 요약 ({targetYear}년 {targetMonth}월)</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {chart.palaces.map((p) => {
                const grade = getLuckGradeLabel(p.monthlyScore);
                const cross = p.palace73CrossMeanings.find((c) => c.source.includes('유월'));
                return (
                  <div key={p.index} className="rounded border border-[#E2DDD2] p-2.5">
                    <div className="flex items-center justify-between font-bold">
                      <span>{p.originName} ({p.branch}) · 월:{p.monthlyName.replace('궁', '')}</span>
                      <span>{grade} ({p.monthlyScore >= 0 ? `+${p.monthlyScore}` : p.monthlyScore})</span>
                    </div>
                    {cross && <div className="mt-1 text-[11px] text-[#5A606D]">• {cross.meaning}</div>}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Palace Selector for Detailed Output (hidden on print) */}
          <div className="rounded-lg border border-[#E2DDD2] bg-[#F7F5F0]/60 p-3 space-y-2 print:hidden">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-[#1A1D24]">상세 출력 궁 선택 ({selectedPalaces.length}궁)</span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedPalaces(CORE_4_PALACES)}
                  className="rounded border border-[#E2DDD2] bg-white px-2 py-0.5 text-[11px] font-medium text-[#2B4570] hover:bg-[#F7F5F0]"
                >
                  핵심 4궁
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedPalaces(ALL_PALACE_NAMES)}
                  className="rounded border border-[#E2DDD2] bg-white px-2 py-0.5 text-[11px] font-medium text-[#246A56] hover:bg-[#F7F5F0]"
                >
                  전체 12궁
                </button>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {ALL_PALACE_NAMES.map((name) => {
                const active = selectedPalaces.includes(name);
                return (
                  <button
                    key={name}
                    type="button"
                    onClick={() => togglePalace(name)}
                    className={`rounded px-2 py-1 text-[11px] font-medium border transition-colors ${
                      active
                        ? 'border-[#2B4570] bg-[#2B4570] text-white'
                        : 'border-[#E2DDD2] bg-white text-[#5A606D]'
                    }`}
                  >
                    {name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Key Palaces Deep Dive */}
          {keyPalaces.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-serif-kr text-sm font-bold">
                선택 궁 상세 ({keyPalaces.length}궁 · 원국 · 대운 · 유년 · 유월 · 유일)
              </h3>
              {keyPalaces.map((p) => (
                <div key={p.index} className="rounded-lg border border-[#E2DDD2] p-3 space-y-1">
                  <div className="font-bold text-sm text-[#2B4570]">
                    {p.originName} ({p.heavenlyStem}{p.branch})
                  </div>
                  <div>• <strong>원국:</strong> {p.layerSummary.origin[0]} / {p.layerSummary.origin[1]}</div>
                  <div>• <strong>대운:</strong> {p.layerSummary.decadal[0]}</div>
                  <div>• <strong>유년:</strong> {p.layerSummary.yearly[0]}</div>
                  <div>• <strong>유월:</strong> {p.layerSummary.monthly[0]}</div>
                  <div>• <strong>유일:</strong> {p.layerSummary.daily[0]}</div>
                </div>
              ))}
            </div>
          )}

          <div className="border-t border-[#E2DDD2] pt-3 text-center text-[10px] text-[#5A606D]">
            © 2026 명산 남파자미 컨설팅. All rights reserved. 본 자료 및 웹앱의 무단 불법 복제·재생산·개조 및 배포를 금합니다.
          </div>
        </div>
      </div>
    </div>
  );
};
