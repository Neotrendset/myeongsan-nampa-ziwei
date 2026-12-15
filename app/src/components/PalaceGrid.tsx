import React from 'react';
import { DosaphoneSettings, formatBrightness } from '../data/nampaData';
import { PalaceAnalysis, ZiWeiChartResult, getSanFangSiZheng } from '../engine/ziweiEngine';
import { TermLink } from './GlossaryView';

export type ActiveLayer = 'all' | 'origin' | 'decadal' | 'yearly' | 'monthly' | 'daily';

interface PalaceGridProps {
  chart: ZiWeiChartResult;
  selectedIndex: number;
  onSelectPalace: (index: number) => void;
  activeLayer: ActiveLayer;
  onChangeLayer: (layer: ActiveLayer) => void;
  settings: DosaphoneSettings;
  targetYear: number;
  targetMonth: number;
  targetDay: number;
  onOpenGlossary: (term: string) => void;
}

// Traditional 4x4 grid coordinates (1-based col, row) for iztro palace index 0..11 (인..축)
const GRID_POSITIONS: Record<number, { col: number; row: number }> = {
  3: { col: 1, row: 1 }, // 사
  4: { col: 2, row: 1 }, // 오
  5: { col: 3, row: 1 }, // 미
  6: { col: 4, row: 1 }, // 신
  2: { col: 1, row: 2 }, // 진
  7: { col: 4, row: 2 }, // 유
  1: { col: 1, row: 3 }, // 묘
  8: { col: 4, row: 3 }, // 술
  0: { col: 1, row: 4 }, // 인
  11: { col: 2, row: 4 }, // 축
  10: { col: 3, row: 4 }, // 자
  9: { col: 4, row: 4 }, // 해
};

const MUTAGEN_COLOR: Record<string, string> = {
  록: 'bg-[#246A56] text-white',
  권: 'bg-[#2B4570] text-white',
  과: 'bg-[#A66E1E] text-white',
  기: 'bg-[#B83A2D] text-white',
};

export const PalaceGrid: React.FC<PalaceGridProps> = ({
  chart,
  selectedIndex,
  onSelectPalace,
  activeLayer,
  onChangeLayer,
  settings,
  targetYear,
  targetMonth,
  targetDay,
  onOpenGlossary,
}) => {
  const sanfang = getSanFangSiZheng(selectedIndex);
  const selectedPalace = chart.palaces[selectedIndex];

  return (
    <div className="space-y-2.5">
      {/* Mobile-only Compact Summary & Layer Controls above the 4x4 grid */}
      <div className="sm:hidden rounded-xl border border-[#E2DDD2] bg-white p-3 shadow-sm space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="font-serif-kr text-sm font-bold text-[#1A1D24]">
            자미두수 명반 ({targetYear}.{String(targetMonth).padStart(2, '0')}.{String(targetDay).padStart(2, '0')})
          </span>
          <span className="rounded bg-[#2B4570]/10 px-2 py-0.5 text-[11px] font-semibold text-[#2B4570]">
            {chart.fiveElementsClass} · {chart.yinYangGender}
          </span>
        </div>
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[#5A606D]">
          <span>양력 {chart.solarDateStr}</span>
          <span>음력 {chart.lunarDateStr}{chart.isLeapLunar ? '(윤)' : ''}</span>
          <span>{chart.currentAge}세 (대한 {chart.decadalInfo.range[0]}~{chart.decadalInfo.range[1]})</span>
        </div>
        <div className="flex gap-1 overflow-x-auto no-scrollbar pb-0.5">
          {(
            [
              { id: 'all', label: '전체 겹침' },
              { id: 'origin', label: '원국' },
              { id: 'decadal', label: '대한' },
              { id: 'yearly', label: '유년' },
              { id: 'monthly', label: '유월' },
              { id: 'daily', label: '유일' },
            ] as { id: ActiveLayer; label: string }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeLayer(item.id)}
              className={`shrink-0 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                activeLayer === item.id
                  ? 'bg-[#2B4570] text-white'
                  : 'bg-[#F7F5F0] border border-[#E2DDD2] text-[#5A606D]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-[#E2DDD2] bg-white p-1.5 sm:p-2.5 shadow-sm">
        <div className="grid grid-cols-4 grid-rows-4 gap-1 sm:gap-1.5 min-h-[430px] sm:min-h-[660px]">
          {chart.palaces.map((palace) => {
            const pos = GRID_POSITIONS[palace.index];
            const isSelected = palace.index === selectedIndex;
            const isOpposite = palace.index === sanfang.opposite;
            const isTrine = sanfang.trines.includes(palace.index);

            return (
              <PalaceCell
                key={palace.index}
                palace={palace}
                col={pos.col}
                row={pos.row}
                isSelected={isSelected}
                isOpposite={isOpposite}
                isTrine={isTrine}
                activeLayer={activeLayer}
                settings={settings}
                onClick={() => onSelectPalace(palace.index)}
              />
            );
          })}

          {/* Mobile Center 2x2 Compact Box */}
          <div
            style={{ gridColumn: '2 / 4', gridRow: '2 / 4' }}
            className="flex sm:hidden flex-col items-center justify-center rounded-lg border border-[#E2DDD2] bg-[#F7F5F0]/70 p-2 text-center gap-1.5"
          >
            <div className="font-serif-kr text-xs font-bold text-[#2B4570]">
              {selectedPalace.originName} ({selectedPalace.branch})
            </div>
            <div className="text-[10px] text-[#5A606D] leading-tight">
              대궁 <span className="font-semibold text-[#B83A2D]">{chart.palaces[sanfang.opposite].originName}</span>
              <br />
              <TermLink term="삼방사정" onOpenGlossary={onOpenGlossary} className="text-[10px]" />
            </div>
            <div className="text-[11px] font-bold tabular-nums">
              <span className={selectedPalace.monthlyScore >= 0 ? 'text-[#246A56]' : 'text-[#B83A2D]'}>
                이달 {selectedPalace.monthlyScore >= 0 ? `+${selectedPalace.monthlyScore}` : selectedPalace.monthlyScore}점
              </span>
            </div>
            <a
              href="#detail-panel"
              className="mt-0.5 rounded-md bg-[#2B4570] px-2.5 py-1 text-[10px] font-semibold text-white"
            >
              상세 해설 ↓
            </a>
          </div>

          {/* Desktop Center 2x2 Summary Box */}
          <div
            style={{ gridColumn: '2 / 4', gridRow: '2 / 4' }}
            className="hidden sm:flex flex-col justify-between rounded-lg border border-[#E2DDD2] bg-[#F7F5F0]/70 p-3.5"
          >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-serif-kr text-base font-bold text-[#1A1D24]">
                자미두수 명반
              </span>
              <span className="rounded bg-[#2B4570]/10 px-2 py-0.5 text-[11px] font-semibold text-[#2B4570]">
                {chart.fiveElementsClass} · {chart.yinYangGender}
              </span>
            </div>

            <div className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-1 text-xs text-[#5A606D]">
              <div>
                양력: <span className="font-medium text-[#1A1D24] tabular-nums">{chart.solarDateStr}</span>
              </div>
              <div>
                음력: <span className="font-medium text-[#1A1D24] tabular-nums">{chart.lunarDateStr}{chart.isLeapLunar ? '(윤)' : ''}</span>
              </div>
              <div>
                명주: <span className="font-medium text-[#1A1D24]">{chart.soulStar}</span>
              </div>
              <div>
                신주: <span className="font-medium text-[#1A1D24]">{chart.bodyStar}</span>
              </div>
              <div>
                현재 나이: <span className="font-medium text-[#1A1D24] tabular-nums">{chart.currentAge}세</span>
              </div>
              <div>
                대한: <span className="font-medium text-[#1A1D24] tabular-nums">{chart.decadalInfo.range[0]}~{chart.decadalInfo.range[1]}세</span>
              </div>
            </div>

            <div className="mt-3 rounded-md border border-[#E2DDD2] bg-white px-2.5 py-2 text-[11px] text-[#5A606D]">
              <div className="font-semibold text-[#1A1D24] mb-1">
                조회 일시: {targetYear}년 {targetMonth}월 {targetDay}일
              </div>
              <div className="flex flex-wrap gap-1.5">
                <span>대한 {chart.decadalInfo.stem}{chart.decadalInfo.branch}</span>
                <span>·</span>
                <span>유년 {chart.yearlyInfo.stem}{chart.yearlyInfo.branch}</span>
                <span>·</span>
                <span>유월 {chart.monthlyInfo.stem}{chart.monthlyInfo.branch}</span>
                <span>·</span>
                <span>유일 {chart.dailyInfo.stem}{chart.dailyInfo.branch}</span>
              </div>
            </div>
          </div>

          <div className="mt-3 space-y-2">
            <div className="text-[11px] font-medium text-[#5A606D]">
              선택 궁위:{' '}
              <TermLink
                term={selectedPalace.originName}
                label={`${selectedPalace.originName}(${selectedPalace.branch})`}
                onOpenGlossary={onOpenGlossary}
                className="font-bold text-[#2B4570]"
              />
              <span className="ml-1.5 text-[#B83A2D]">
                · 대궁{' '}
                <TermLink
                  term={chart.palaces[sanfang.opposite].originName}
                  onOpenGlossary={onOpenGlossary}
                  className="text-[#B83A2D]"
                />
              </span>
              <span className="ml-1.5">
                (<TermLink term="삼방사정" onOpenGlossary={onOpenGlossary} />)
              </span>
            </div>

            <div className="flex flex-wrap gap-1">
              {(
                [
                  { id: 'all', label: '전체 겹침' },
                  { id: 'origin', label: '원국' },
                  { id: 'decadal', label: '대한' },
                  { id: 'yearly', label: '유년' },
                  { id: 'monthly', label: '유월' },
                  { id: 'daily', label: '유일' },
                ] as { id: ActiveLayer; label: string }[]
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChangeLayer(item.id)}
                  className={`rounded px-2 py-1 text-[11px] font-medium transition-colors ${
                    activeLayer === item.id
                      ? 'bg-[#2B4570] text-white'
                      : 'bg-white border border-[#E2DDD2] text-[#5A606D] hover:bg-[#F7F5F0]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};

interface PalaceCellProps {
  palace: PalaceAnalysis;
  col: number;
  row: number;
  isSelected: boolean;
  isOpposite: boolean;
  isTrine: boolean;
  activeLayer: ActiveLayer;
  settings: DosaphoneSettings;
  onClick: () => void;
}

const PalaceCell: React.FC<PalaceCellProps> = ({
  palace,
  col,
  row,
  isSelected,
  isOpposite,
  isTrine,
  activeLayer,
  settings,
  onClick,
}) => {
  const majorStars = palace.stars.filter((s) => s.type === 'major');
  const minorStars = palace.stars.filter((s) => s.type === 'minor');
  const adjStars = palace.stars.filter((s) => s.type === 'adjective');

  let borderClass = 'border-[#E2DDD2] hover:border-[#2B4570]/50';
  if (isSelected) {
    borderClass = 'border-[#2B4570] ring-2 ring-[#2B4570]/25 bg-[#2B4570]/[0.03]';
  } else if (isOpposite) {
    borderClass = 'border-[#B83A2D]/70 bg-[#B83A2D]/[0.025]';
  } else if (isTrine) {
    borderClass = 'border-[#2B4570]/45 bg-[#2B4570]/[0.015]';
  }

  const innerOuterBg =
    settings.highlightInnerOuterPalace && !isSelected && !isOpposite && !isTrine
      ? palace.isInnerPalace
        ? 'bg-[#2B4570]/[0.06]'
        : 'bg-white'
      : '';

  return (
    <button
      type="button"
      onClick={onClick}
      style={{ gridColumn: col, gridRow: row }}
      className={`flex flex-col justify-between rounded-lg border p-1.5 sm:p-2 text-left transition-colors ${borderClass} ${innerOuterBg}`}
    >
      {/* Top: Major & Minor Stars */}
      <div className="w-full space-y-1">
        <div className="flex flex-wrap gap-x-1.5 gap-y-0.5 leading-tight">
          {majorStars.map((st) => {
            const b = formatBrightness(st.brightness, settings.brightnessAsText);
            return (
              <span key={st.name} className="inline-flex items-center gap-0.5 text-[12px] font-bold text-[#1A1D24]">
                <span className="font-serif-kr">{st.name}</span>
                {b && <span className="text-[10px] font-normal text-[#5A606D]">{b}</span>}
                {st.originMutagen && (
                  <span className={`rounded px-0.5 text-[9px] font-bold ${MUTAGEN_COLOR[st.originMutagen] || 'bg-gray-600 text-white'}`}>
                    {st.originMutagen}
                  </span>
                )}
                {(activeLayer === 'all' || activeLayer === 'daily') && st.dailyMutagen && (
                  <span className="rounded border border-[#246A56] px-0.5 text-[9px] font-bold text-[#246A56]">
                    일{st.dailyMutagen}
                  </span>
                )}
                {(activeLayer === 'all' || activeLayer === 'monthly') && st.monthlyMutagen && (
                  <span className="rounded border border-[#B83A2D] px-0.5 text-[9px] font-bold text-[#B83A2D]">
                    월{st.monthlyMutagen}
                  </span>
                )}
                {(activeLayer === 'all' || activeLayer === 'yearly') && st.yearlyMutagen && (
                  <span className="rounded border border-[#A66E1E] px-0.5 text-[9px] font-bold text-[#A66E1E]">
                    년{st.yearlyMutagen}
                  </span>
                )}
                {(activeLayer === 'all' || activeLayer === 'decadal') && st.decadalMutagen && (
                  <span className="rounded border border-[#2B4570] px-0.5 text-[9px] font-bold text-[#2B4570]">
                    대{st.decadalMutagen}
                  </span>
                )}
              </span>
            );
          })}
          {majorStars.length === 0 && (
            <span className="text-[10px] text-[#5A606D]/80 italic">
              {palace.borrowedMajorStars.length > 0
                ? `공궁(차:${palace.borrowedMajorStars.map((b) => b.name).join('·')})`
                : '공궁'}
            </span>
          )}
        </div>

        {/* Minor Stars */}
        {minorStars.length > 0 && (
          <div className="flex flex-wrap gap-x-1 gap-y-0.5 text-[10px] leading-tight text-[#2B4570]">
            {minorStars.map((st) => {
              const b = formatBrightness(st.brightness, settings.brightnessAsText);
              const isMalefic = ['화성', '령성', '영성', '경양', '타라', '지공', '지겁'].includes(st.name);
              return (
                <span
                  key={st.name}
                  className={isMalefic ? 'text-[#B83A2D]' : 'text-[#246A56]'}
                >
                  {st.name}
                  {b && <span className="opacity-75 text-[9px]">{b}</span>}
                </span>
              );
            })}
          </div>
        )}

        {/* Adjective Stars (compact, desktop only to keep mobile 4x4 legible) */}
        {adjStars.length > 0 && (
          <div className="hidden sm:flex flex-wrap gap-x-1 text-[9.5px] leading-tight text-[#5A606D]">
            {adjStars.slice(0, 4).map((st) => (
              <span key={st.name}>{st.name}</span>
            ))}
            {adjStars.length > 4 && <span>+{adjStars.length - 4}</span>}
          </div>
        )}
      </div>

      {/* Bottom: Palace Names (원국 / 대한 / 유년 / 유월) & Stem/Branch */}
      <div className="mt-1.5 w-full border-t border-[#E2DDD2]/70 pt-1">
        <div className="flex flex-wrap items-center gap-1 text-[10px]">
          {(activeLayer === 'all' || activeLayer === 'daily') && (
            <span className="rounded bg-[#246A56]/10 px-1 py-0.2 font-semibold text-[#246A56]">
              일·{palace.dailyName.replace('궁', '')}
            </span>
          )}
          {(activeLayer === 'all' || activeLayer === 'monthly') && (
            <span className="rounded bg-[#B83A2D]/10 px-1 py-0.2 font-semibold text-[#B83A2D]">
              월·{palace.monthlyName.replace('궁', '')}
            </span>
          )}
          {(activeLayer === 'all' || activeLayer === 'yearly') && (
            <span className="rounded bg-[#A66E1E]/10 px-1 py-0.2 font-medium text-[#A66E1E]">
              년·{palace.yearlyName.replace('궁', '')}
            </span>
          )}
          {(activeLayer === 'all' || activeLayer === 'decadal') && (
            <span className="rounded bg-[#2B4570]/10 px-1 py-0.2 font-medium text-[#2B4570]">
              대·{palace.decadalName.replace('궁', '')}
            </span>
          )}
        </div>

        <div className="mt-1 flex items-center justify-between">
          <div className="flex items-center gap-1">
            <span className="text-[11px] font-bold text-[#1A1D24]">
              {palace.originName}
            </span>
            {settings.highlightInnerOuterPalace && (
              <span
                className={`rounded px-1 text-[9px] font-semibold ${
                  palace.isInnerPalace
                    ? 'bg-[#2B4570]/15 text-[#2B4570]'
                    : 'bg-[#E2DDD2]/60 text-[#5A606D]'
                }`}
              >
                {palace.isInnerPalace ? '내' : '외'}
              </span>
            )}
            {palace.isBodyPalace && (
              <span className="rounded bg-[#1A1D24] px-1 text-[9px] font-bold text-white">신</span>
            )}
          </div>
          <div className="flex items-center gap-1.5 text-[10px] tabular-nums">
            <span className={palace.monthlyScore >= 0 ? 'font-semibold text-[#246A56]' : 'font-semibold text-[#B83A2D]'}>
              {palace.monthlyScore >= 0 ? `+${palace.monthlyScore}` : palace.monthlyScore}
            </span>
            <span className="font-medium text-[#5A606D]">
              {palace.heavenlyStem}{palace.branch}
            </span>
          </div>
        </div>
      </div>
    </button>
  );
};
