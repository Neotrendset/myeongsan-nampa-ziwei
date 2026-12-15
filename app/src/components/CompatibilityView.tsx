import React, { useMemo, useState } from 'react';
import { BRANCHES, Branch, DosaphoneSettings, MUTAGEN_BY_STEM, PalaceName } from '../data/nampaData';
import { ChartInput, ZiWeiChartResult, computeZiWeiChart } from '../engine/ziweiEngine';
import { SavedProfile } from '../types/profile';

const SIX_HARMONIES: Record<Branch, Branch> = {
  자: '축', 축: '자', 인: '해', 해: '인', 묘: '술', 술: '묘',
  진: '유', 유: '진', 사: '신', 신: '사', 오: '미', 미: '오',
};

function describeBranchRelation(b1: Branch, b2: Branch): string {
  if (b1 === b2) return '동궁 (같은 지지 · 가치관/성향이 강하게 닮음)';
  const i1 = BRANCHES.indexOf(b1);
  const i2 = BRANCHES.indexOf(b2);
  const diff = Math.abs(i1 - i2);
  if (diff === 6) return '대궁·상충 (서로 반대 성향 · 강한 끌림과 부딪힘 공존)';
  if (diff === 4 || diff === 8) return '삼합 (가치관과 목표 방향이 자연스럽게 조화)';
  if (SIX_HARMONIES[b1] === b2) return '육합 (보이지 않는 인연과 정서적 결합력)';
  return '일반 관계 (서로의 차이를 맞춰가는 관계)';
}

interface CompatibilityViewProps {
  chartA: ZiWeiChartResult;
  inputA: ChartInput;
  settings: DosaphoneSettings;
  savedProfiles: SavedProfile[];
}

const COMPARE_PALACES: PalaceName[] = ['명궁', '부처궁', '재백궁', '복덕궁'];
const MUTAGEN_LABELS = ['록', '권', '과', '기'] as const;

export const CompatibilityView: React.FC<CompatibilityViewProps> = ({
  chartA,
  inputA,
  settings,
  savedProfiles,
}) => {
  const [partnerInput, setPartnerInput] = useState<ChartInput>({
    ...inputA,
    year: 1992,
    month: 8,
    day: 20,
    hour: 14,
    gender: inputA.gender === 'male' ? 'female' : 'male',
  });

  const { chartB, error } = useMemo(() => {
    try {
      return { chartB: computeZiWeiChart(partnerInput, settings), error: null };
    } catch (e) {
      return {
        chartB: null,
        error: e instanceof Error ? e.message : '상대방 명반을 계산할 수 없습니다.',
      };
    }
  }, [partnerInput, settings]);

  // Helper: find which palace in targetChart contains the mutagen stars emitted by sourceChart's 명궁 stem
  const getCrossMutagens = (source: ZiWeiChartResult, target: ZiWeiChartResult) => {
    const sourceMing = source.palaces[source.mingPalaceIndex];
    const stem = sourceMing.heavenlyStem;
    const stars = MUTAGEN_BY_STEM[stem] || [];
    return stars.map((starName, idx) => {
      const hitPalace = target.palaces.find((p) => p.stars.some((s) => s.name === starName));
      return {
        mutagen: MUTAGEN_LABELS[idx],
        star: starName,
        targetPalace: hitPalace ? `${hitPalace.originName}(${hitPalace.branch})` : '미확인',
      };
    });
  };

  return (
    <div className="space-y-4">
      <div className="border-b border-[#E2DDD2] pb-2.5">
        <h3 className="font-serif-kr text-base font-bold text-[#1A1D24]">두 명반 비교 · 궁합 분석</h3>
        <p className="text-xs text-[#5A606D] mt-0.5">
          현재 명반(A)과 상대방 명반(B)의 핵심 궁·사주·명궁 사화 교차를 비교합니다.
        </p>
      </div>

      {/* Partner Input */}
      <div className="rounded-lg border border-[#E2DDD2] bg-[#F7F5F0]/60 p-3 space-y-2.5 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-bold text-[#1A1D24]">상대방(B) 생년월일시</span>
          {savedProfiles.length > 0 && (
            <select
              defaultValue=""
              onChange={(e) => {
                const found = savedProfiles.find((p) => p.id === e.target.value);
                if (found) {
                  setPartnerInput({
                    ...found.input,
                    targetYear: inputA.targetYear,
                    targetMonth: inputA.targetMonth,
                    targetDay: inputA.targetDay,
                  });
                }
                e.target.value = '';
              }}
              className="rounded-md border border-[#E2DDD2] bg-white px-2 py-1 text-xs"
            >
              <option value="" disabled>
                저장된 내담자에서 선택...
              </option>
              {savedProfiles.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="flex flex-wrap items-end gap-2">
          <div className="flex rounded-md border border-[#E2DDD2] bg-white p-0.5">
            <button
              type="button"
              onClick={() => setPartnerInput((p) => ({ ...p, calendarType: 'solar', isLeapMonth: false }))}
              className={`rounded px-2 py-1 ${partnerInput.calendarType === 'solar' ? 'bg-[#2B4570] text-white' : 'text-[#5A606D]'}`}
            >
              양력
            </button>
            <button
              type="button"
              onClick={() => setPartnerInput((p) => ({ ...p, calendarType: 'lunar' }))}
              className={`rounded px-2 py-1 ${partnerInput.calendarType === 'lunar' ? 'bg-[#2B4570] text-white' : 'text-[#5A606D]'}`}
            >
              음력
            </button>
          </div>
          {partnerInput.calendarType === 'lunar' && (
            <label className="flex items-center gap-1 text-[11px] font-medium text-[#1A1D24] cursor-pointer">
              <input
                type="checkbox"
                checked={partnerInput.isLeapMonth}
                onChange={(e) => setPartnerInput((p) => ({ ...p, isLeapMonth: e.target.checked }))}
                className="rounded border-[#E2DDD2]"
              />
              윤달
            </label>
          )}
          <input
            type="number"
            value={partnerInput.year}
            onChange={(e) => setPartnerInput((p) => ({ ...p, year: Number(e.target.value) || 1992 }))}
            className="w-18 rounded-md border border-[#E2DDD2] bg-white px-2 py-1 tabular-nums"
          />
          <input
            type="number"
            min={1}
            max={12}
            value={partnerInput.month}
            onChange={(e) => setPartnerInput((p) => ({ ...p, month: Math.min(12, Math.max(1, Number(e.target.value) || 1)) }))}
            className="w-12 rounded-md border border-[#E2DDD2] bg-white px-2 py-1 tabular-nums"
          />
          <input
            type="number"
            min={1}
            max={31}
            value={partnerInput.day}
            onChange={(e) => setPartnerInput((p) => ({ ...p, day: Math.min(31, Math.max(1, Number(e.target.value) || 1)) }))}
            className="w-12 rounded-md border border-[#E2DDD2] bg-white px-2 py-1 tabular-nums"
          />
          <input
            type="number"
            min={0}
            max={23}
            value={partnerInput.hour}
            onChange={(e) => setPartnerInput((p) => ({ ...p, hour: Math.min(23, Math.max(0, Number(e.target.value) || 0)) }))}
            className="w-12 rounded-md border border-[#E2DDD2] bg-white px-2 py-1 tabular-nums"
          />
          <span>시</span>
          <div className="flex rounded-md border border-[#E2DDD2] bg-white p-0.5">
            <button
              type="button"
              onClick={() => setPartnerInput((p) => ({ ...p, gender: 'male' }))}
              className={`rounded px-2 py-1 ${partnerInput.gender === 'male' ? 'bg-[#2B4570] text-white' : 'text-[#5A606D]'}`}
            >
              남
            </button>
            <button
              type="button"
              onClick={() => setPartnerInput((p) => ({ ...p, gender: 'female' }))}
              className={`rounded px-2 py-1 ${partnerInput.gender === 'female' ? 'bg-[#2B4570] text-white' : 'text-[#5A606D]'}`}
            >
              여
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-[#B83A2D]/40 bg-[#B83A2D]/10 p-3 text-xs text-[#B83A2D]">
          {error}
        </div>
      )}

      {chartB && (
        <div className="space-y-4">
          {/* Basic Comparison */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-lg border border-[#E2DDD2] bg-white p-3">
              <div className="font-bold text-[#2B4570]">본인 (A)</div>
              <div className="mt-1 text-[#5A606D]">
                {chartA.solarDateStr} · {chartA.fiveElementsClass} · {chartA.yinYangGender}
              </div>
              <div className="mt-0.5 text-[11px] text-[#1A1D24]">
                사주: {chartA.saju.map((s) => s.ganZhi).join(' ')}
              </div>
            </div>
            <div className="rounded-lg border border-[#E2DDD2] bg-white p-3">
              <div className="font-bold text-[#B83A2D]">상대방 (B)</div>
              <div className="mt-1 text-[#5A606D]">
                {chartB.solarDateStr} · {chartB.fiveElementsClass} · {chartB.yinYangGender}
              </div>
              <div className="mt-0.5 text-[11px] text-[#1A1D24]">
                사주: {chartB.saju.map((s) => s.ganZhi).join(' ')}
              </div>
            </div>
          </div>

          {/* Key Palaces Side by Side */}
          <div className="overflow-hidden rounded-lg border border-[#E2DDD2]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F7F5F0] text-[#5A606D]">
                <tr>
                  <th className="px-2.5 py-2 font-semibold">궁위</th>
                  <th className="px-2.5 py-2 font-semibold">본인 (A)</th>
                  <th className="px-2.5 py-2 font-semibold">상대방 (B)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2DDD2] bg-white">
                {COMPARE_PALACES.map((pName) => {
                  const pA = chartA.palaces.find((p) => p.originName === pName);
                  const pB = chartB.palaces.find((p) => p.originName === pName);
                  const starsA = pA?.stars.filter((s) => s.type === 'major').map((s) => s.name).join('·') || '공궁';
                  const starsB = pB?.stars.filter((s) => s.type === 'major').map((s) => s.name).join('·') || '공궁';
                  return (
                    <tr key={pName}>
                      <td className="px-2.5 py-2 font-bold text-[#1A1D24]">{pName}</td>
                      <td className="px-2.5 py-2">
                        <span className="font-medium text-[#2B4570]">{starsA}</span>{' '}
                        <span className="text-[10px] text-[#5A606D]">({pA?.branch} · {pA && pA.originScore >= 0 ? `+${pA.originScore}` : pA?.originScore})</span>
                      </td>
                      <td className="px-2.5 py-2">
                        <span className="font-medium text-[#B83A2D]">{starsB}</span>{' '}
                        <span className="text-[10px] text-[#5A606D]">({pB?.branch} · {pB && pB.originScore >= 0 ? `+${pB.originScore}` : pB?.originScore})</span>
                      </td>
                    </tr>
                  );
                })}
                <tr>
                  <td className="px-2.5 py-2 font-bold text-[#1A1D24]">신궁(身宮)</td>
                  <td className="px-2.5 py-2 text-[#2B4570]">
                    {chartA.palaces[chartA.bodyPalaceIndex].originName} ({chartA.palaces[chartA.bodyPalaceIndex].branch})
                  </td>
                  <td className="px-2.5 py-2 text-[#B83A2D]">
                    {chartB.palaces[chartB.bodyPalaceIndex].originName} ({chartB.palaces[chartB.bodyPalaceIndex].branch})
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Branch Relationship Summary */}
          <div className="rounded-lg border border-[#2B4570]/25 bg-[#2B4570]/[0.03] p-3 text-xs space-y-1">
            <div className="font-bold text-[#2B4570]">명궁 · 부처궁 지지 관계 요약</div>
            <div>
              • 본인 명궁({chartA.palaces[chartA.mingPalaceIndex].branch}) ↔ 상대 명궁({chartB.palaces[chartB.mingPalaceIndex].branch}):{' '}
              <strong>
                {describeBranchRelation(
                  chartA.palaces[chartA.mingPalaceIndex].branch,
                  chartB.palaces[chartB.mingPalaceIndex].branch
                )}
              </strong>
            </div>
            <div>
              • 본인 부처궁({chartA.palaces.find((p) => p.originName === '부처궁')?.branch}) ↔ 상대 명궁({chartB.palaces[chartB.mingPalaceIndex].branch}):{' '}
              <strong>
                {describeBranchRelation(
                  chartA.palaces.find((p) => p.originName === '부처궁')!.branch,
                  chartB.palaces[chartB.mingPalaceIndex].branch
                )}
              </strong>
            </div>
          </div>

          {/* Cross Mutagens */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <div className="rounded-lg border border-[#E2DDD2] bg-white p-3 space-y-1.5">
              <div className="font-bold text-[#2B4570]">A 명궁 사화 → B 명반 유입</div>
              {getCrossMutagens(chartA, chartB).map((m) => (
                <div key={m.mutagen} className="flex justify-between">
                  <span>{m.mutagen}화 ({m.star})</span>
                  <span className="font-semibold text-[#1A1D24]">→ B의 {m.targetPalace}</span>
                </div>
              ))}
            </div>
            <div className="rounded-lg border border-[#E2DDD2] bg-white p-3 space-y-1.5">
              <div className="font-bold text-[#B83A2D]">B 명궁 사화 → A 명반 유입</div>
              {getCrossMutagens(chartB, chartA).map((m) => (
                <div key={m.mutagen} className="flex justify-between">
                  <span>{m.mutagen}화 ({m.star})</span>
                  <span className="font-semibold text-[#1A1D24]">→ A의 {m.targetPalace}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
