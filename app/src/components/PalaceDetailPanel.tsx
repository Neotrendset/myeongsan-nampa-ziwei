import React, { useEffect, useRef, useState } from 'react';
import {
  AUX_STAR_INFO,
  BODY_PALACE_MEANING,
  BRANCH_MERIDIANS,
  DIVINATION_TOPICS,
  DosaphoneSettings,
  MAJOR_STAR_INFO,
  PALACES_73,
  PRACTICE_POINTS,
  PRAYER_GUARDIANS,
  PRAYER_METHOD_STEPS,
  PRAYER_TEXTS,
  PrayerRankKey,
  PURPOSE_SEATS,
  STAR_ACUPUNCTURE,
  STAR_QI_NATURE,
  formatBrightness,
  getGuardianPrayerRank,
} from '../data/nampaData';
import { GlossaryEntry } from '../data/glossaryData';
import { ChartInput, PalaceAnalysis, ZiWeiChartResult } from '../engine/ziweiEngine';
import { SavedProfile } from '../types/profile';
import { CompatibilityView } from './CompatibilityView';
import { GlossaryView, TermLink } from './GlossaryView';
import { Sparkles, Layers, Grid3X3, Compass, Clock, HeartHandshake, BookOpen, Users } from 'lucide-react';

export type DetailTab = 'timeline' | 'monthly_all' | 'palace73' | 'divination' | 'remedy' | 'compatibility' | 'glossary';

export const DETAIL_TAB_LABELS: Record<DetailTab, string> = {
  timeline: '원국·대운·유년·유월',
  monthly_all: '12궁 이달의 요약',
  palace73: '73궁 교차표',
  divination: '점복 모드',
  remedy: '개운·침구',
  compatibility: '궁합·비교',
  glossary: '용어사전',
};

interface PalaceDetailPanelProps {
  chart: ZiWeiChartResult;
  inputA: ChartInput;
  savedProfiles: SavedProfile[];
  selectedIndex: number;
  onSelectPalace: (index: number) => void;
  settings: DosaphoneSettings;
  targetYear: number;
  targetMonth: number;
  targetDay: number;
  onCastNowForDivination: () => void;
  activeTab: DetailTab;
  onChangeTab: (tab: DetailTab) => void;
  previousTab: DetailTab | null;
  focusedTerm: GlossaryEntry | null;
  onOpenGlossary: (term: string) => void;
  onGoBackFromGlossary: () => void;
  onClearGlossaryFocus: () => void;
}

export const PalaceDetailPanel: React.FC<PalaceDetailPanelProps> = ({
  chart,
  inputA,
  savedProfiles,
  selectedIndex,
  onSelectPalace,
  settings,
  targetYear,
  targetMonth,
  targetDay,
  onCastNowForDivination,
  activeTab,
  onChangeTab,
  previousTab,
  focusedTerm,
  onOpenGlossary,
  onGoBackFromGlossary,
  onClearGlossaryFocus,
}) => {
  const [divTopicId, setDivTopicId] = useState<string>(DIVINATION_TOPICS[0].id);

  const palace = chart.palaces[selectedIndex];
  const divTopic = DIVINATION_TOPICS.find((t) => t.id === divTopicId) || DIVINATION_TOPICS[0];

  return (
    <div id="detail-panel" className="flex flex-col rounded-xl border border-[#E2DDD2] bg-white shadow-sm overflow-hidden scroll-mt-3">
      {/* Tab Header */}
      <div className="flex flex-nowrap sm:flex-wrap overflow-x-auto no-scrollbar border-b border-[#E2DDD2] bg-[#F7F5F0]/50 px-2 pt-2 gap-1">
        <TabButton
          active={activeTab === 'timeline'}
          onClick={() => onChangeTab('timeline')}
          icon={<Layers className="h-3.5 w-3.5" />}
          label="원국·대운·유년·유월"
        />
        <TabButton
          active={activeTab === 'monthly_all'}
          onClick={() => onChangeTab('monthly_all')}
          icon={<Sparkles className="h-3.5 w-3.5" />}
          label="12궁 이달의 요약"
        />
        <TabButton
          active={activeTab === 'palace73'}
          onClick={() => onChangeTab('palace73')}
          icon={<Grid3X3 className="h-3.5 w-3.5" />}
          label="73궁 교차표"
        />
        <TabButton
          active={activeTab === 'divination'}
          onClick={() => onChangeTab('divination')}
          icon={<Compass className="h-3.5 w-3.5" />}
          label="점복 모드"
        />
        <TabButton
          active={activeTab === 'remedy'}
          onClick={() => onChangeTab('remedy')}
          icon={<HeartHandshake className="h-3.5 w-3.5" />}
          label="개운·침구"
        />
        <TabButton
          active={activeTab === 'compatibility'}
          onClick={() => onChangeTab('compatibility')}
          icon={<Users className="h-3.5 w-3.5" />}
          label="궁합·비교"
        />
        <TabButton
          active={activeTab === 'glossary'}
          onClick={() => onChangeTab('glossary')}
          icon={<BookOpen className="h-3.5 w-3.5" />}
          label="용어사전"
        />
      </div>

      {/* Tab Body */}
      <div className="p-3.5 sm:p-5 sm:overflow-y-auto sm:max-h-[720px]">
        {activeTab === 'timeline' && (
          <TimelineView
            palace={palace}
            settings={settings}
            targetYear={targetYear}
            targetMonth={targetMonth}
            targetDay={targetDay}
            onOpenGlossary={onOpenGlossary}
          />
        )}

        {activeTab === 'monthly_all' && (
          <MonthlySummaryView
            chart={chart}
            selectedIndex={selectedIndex}
            onSelectPalace={(idx) => {
              onSelectPalace(idx);
              onChangeTab('timeline');
            }}
            targetYear={targetYear}
            targetMonth={targetMonth}
          />
        )}

        {activeTab === 'palace73' && <Palace73View palace={palace} onOpenGlossary={onOpenGlossary} />}

        {activeTab === 'divination' && (
          <DivinationView
            chart={chart}
            topic={divTopic}
            onChangeTopic={setDivTopicId}
            onCastNow={onCastNowForDivination}
            onSelectPalace={onSelectPalace}
          />
        )}

        {activeTab === 'remedy' && <RemedyView palace={palace} chart={chart} />}

        {activeTab === 'compatibility' && (
          <CompatibilityView
            chartA={chart}
            inputA={inputA}
            settings={settings}
            savedProfiles={savedProfiles}
          />
        )}

        {activeTab === 'glossary' && (
          <GlossaryView
            focusedTerm={focusedTerm}
            canGoBack={previousTab !== null && previousTab !== 'glossary'}
            previousTabLabel={previousTab ? DETAIL_TAB_LABELS[previousTab] : undefined}
            onGoBack={onGoBackFromGlossary}
            onClearFocus={onClearGlossaryFocus}
          />
        )}
      </div>
    </div>
  );
};




const TabButton: React.FC<{
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}> = ({ active, onClick, icon, label }) => {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (active && ref.current) {
      ref.current.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
    }
  }, [active]);

  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-t-lg px-2.5 py-2 text-xs font-semibold transition-colors ${
        active
          ? 'border border-b-0 border-[#E2DDD2] bg-white text-[#2B4570]'
          : 'text-[#5A606D] hover:text-[#1A1D24]'
      }`}
    >
      {icon}
      {label}
    </button>
  );
};

const TimelineView: React.FC<{
  palace: PalaceAnalysis;
  settings: DosaphoneSettings;
  targetYear: number;
  targetMonth: number;
  targetDay: number;
  onOpenGlossary: (term: string) => void;
}> = ({ palace, settings, targetYear, targetMonth, targetDay, onOpenGlossary }) => {
  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2DDD2] pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-serif-kr text-lg font-bold text-[#1A1D24]">
              <TermLink term={palace.originName} onOpenGlossary={onOpenGlossary} /> ({palace.heavenlyStem}{palace.branch})
            </h3>
            {palace.isBodyPalace && (
              <button
                type="button"
                onClick={() => onOpenGlossary('신궁')}
                className="rounded bg-[#1A1D24] px-1.5 py-0.5 text-[10px] font-bold text-white hover:bg-[#2B4570]"
                title="신궁 용어사전 보기"
              >
                {BODY_PALACE_MEANING}
              </button>
            )}
          </div>
          <p className="mt-0.5 text-xs text-[#5A606D]">
            <TermLink term="대한" onOpenGlossary={onOpenGlossary} />{' '}
            <TermLink term={palace.decadalName} onOpenGlossary={onOpenGlossary} className="font-semibold text-[#2B4570]" /> ·{' '}
            <TermLink term="유년" onOpenGlossary={onOpenGlossary} />{' '}
            <TermLink term={palace.yearlyName} onOpenGlossary={onOpenGlossary} className="font-semibold text-[#A66E1E]" /> ·{' '}
            <TermLink term="유월" onOpenGlossary={onOpenGlossary} />{' '}
            <TermLink term={palace.monthlyName} onOpenGlossary={onOpenGlossary} className="font-semibold text-[#B83A2D]" /> ·{' '}
            <TermLink term="세전12신" label="세전12신" onOpenGlossary={onOpenGlossary} />{' '}
            <span className="font-medium text-[#1A1D24]">{palace.suiqianName}</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="rounded-lg border border-[#E2DDD2] bg-[#F7F5F0]/70 px-2.5 py-1 text-right">
            <div className="text-[10px] text-[#5A606D]">원국 / 이달 / 삼방사정</div>
            <div className="text-xs font-bold tabular-nums">
              <span className={palace.originScore >= 0 ? 'text-[#246A56]' : 'text-[#B83A2D]'}>
                {palace.originScore >= 0 ? `+${palace.originScore}` : palace.originScore}
              </span>
              <span className="mx-1 text-[#5A606D]">→</span>
              <span className={palace.monthlyScore >= 0 ? 'text-[#246A56]' : 'text-[#B83A2D]'}>
                {palace.monthlyScore >= 0 ? `+${palace.monthlyScore}` : palace.monthlyScore}
              </span>
              <span className="mx-1 text-[#5A606D]">·</span>
              <span className={palace.sanFangScore >= 0 ? 'text-[#2B4570]' : 'text-[#B83A2D]'}>
                삼방 {palace.sanFangScore >= 0 ? `+${palace.sanFangScore}` : palace.sanFangScore}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 5-Layer Chronological Cards */}
      <div className="space-y-2.5">
        <LayerCard
          badge="유일 · 오늘 일진"
          badgeColor="bg-[#246A56] text-white"
          title={`${targetYear}년 ${targetMonth}월 ${targetDay}일 — 유일 ${palace.dailyName} 작용`}
          bullets={palace.layerSummary.daily}
        />
        <LayerCard
          badge="유월 · 이달의 일"
          badgeColor="bg-[#B83A2D] text-white"
          title={`${targetYear}년 ${targetMonth}월 — 유월 ${palace.monthlyName} 작용`}
          bullets={palace.layerSummary.monthly}
        />
        <LayerCard
          badge="유년 · 올해 흐름"
          badgeColor="bg-[#A66E1E] text-white"
          title={`${targetYear}년 — 유년 ${palace.yearlyName} 작용`}
          bullets={palace.layerSummary.yearly}
        />
        <LayerCard
          badge="대운 · 대한 10년"
          badgeColor="bg-[#2B4570] text-white"
          title={`대한 ${palace.decadalName} (${palace.decadalRange[0]}~${palace.decadalRange[1]}세 구간)`}
          bullets={palace.layerSummary.decadal}
        />
        <LayerCard
          badge="원국 · 선천 기반"
          badgeColor="bg-[#1A1D24] text-white"
          title={`원국 ${palace.originName} 기본 성정 및 성요`}
          bullets={palace.layerSummary.origin}
        />
      </div>

      {/* Companion Star Alerts */}
      {palace.companionAlerts.length > 0 && (
        <div className="rounded-lg border border-[#A66E1E]/30 bg-[#A66E1E]/5 p-3">
          <div className="text-xs font-bold text-[#A66E1E] mb-1">잡성 · 부하 성요 연동</div>
          <ul className="space-y-1 text-xs text-[#1A1D24]">
            {palace.companionAlerts.map((msg, i) => (
              <li key={i}>• {msg}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Detailed Stars in Palace */}
      <div>
        <h4 className="text-xs font-bold text-[#5A606D] mb-2">궁내 성요 상세 ({palace.stars.length}성)</h4>
        <div className="space-y-1.5">
          {palace.stars.map((st) => {
            const b = formatBrightness(st.brightness, settings.brightnessAsText);
            const majorInfo = MAJOR_STAR_INFO[st.name];
            const auxInfo = AUX_STAR_INFO[st.name === '천월(질병)' ? '천월_질병' : st.name];
            const desc = majorInfo?.image || auxInfo?.meaning || '보조 잡성';
            return (
              <div
                key={`${st.name}-${st.type}`}
                className="rounded-md border border-[#E2DDD2] bg-[#F7F5F0]/40 px-3 py-2 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <div className="flex items-center gap-1.5">
                    <TermLink term={st.name} onOpenGlossary={onOpenGlossary} className="font-bold text-[#1A1D24]" />
                    {b && (
                      <button
                        type="button"
                        onClick={() => onOpenGlossary('묘왕지평한함')}
                        title="묘왕지평한함 용어사전 보기"
                        className="rounded bg-white border border-[#E2DDD2] px-1.5 py-0.2 text-[10px] font-medium text-[#5A606D] hover:border-[#2B4570] hover:text-[#2B4570]"
                      >
                        {b}
                      </button>
                    )}
                    {auxInfo?.polarity && (
                      <span className="text-[10px] text-[#2B4570]">{auxInfo.polarity}</span>
                    )}
                    {st.originMutagen && (
                      <span className="rounded bg-[#246A56] px-1 text-[10px] text-white">원국 {st.originMutagen}</span>
                    )}
                    {st.decadalMutagen && (
                      <span className="rounded bg-[#2B4570] px-1 text-[10px] text-white">대한 {st.decadalMutagen}</span>
                    )}
                    {st.yearlyMutagen && (
                      <span className="rounded bg-[#A66E1E] px-1 text-[10px] text-white">유년 {st.yearlyMutagen}</span>
                    )}
                    {st.monthlyMutagen && (
                      <span className="rounded bg-[#B83A2D] px-1 text-[10px] text-white">유월 {st.monthlyMutagen}</span>
                    )}
                  </div>
                  <span className="text-[10px] tabular-nums text-[#5A606D]">
                    점수 {st.score >= 0 ? `+${st.score}` : st.score}
                  </span>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-[#5A606D]">{desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};




const LayerCard: React.FC<{
  badge: string;
  badgeColor: string;
  title: string;
  bullets: string[];
}> = ({ badge, badgeColor, title, bullets }) => (
  <div className="rounded-lg border border-[#E2DDD2] p-3">
    <div className="flex items-center gap-2 mb-1.5">
      <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${badgeColor}`}>{badge}</span>
      <span className="text-xs font-bold text-[#1A1D24]">{title}</span>
    </div>
    <ul className="space-y-1 text-xs leading-relaxed text-[#5A606D]">
      {bullets.map((b, i) => (
        <li key={i}>• {b}</li>
      ))}
    </ul>
  </div>
);

const MUTAGEN_PLAIN_SHORT: Record<string, string> = {
  록: '좋은 기회·수입 증가·순조로운 풀림',
  권: '주도권·책임감·강한 추진력',
  과: '인정·명예·문서/귀인 도움',
  기: '신경 쓰임·지연·변수 주의',
};

const getMonthlyLuckGrade = (score: number): { symbol: string; hanja: string; badgeClass: string; advice: string } => {
  if (score >= 4) {
    return {
      symbol: '◎',
      hanja: '大吉',
      badgeClass: 'border-[#246A56]/40 bg-[#246A56]/10 text-[#246A56]',
      advice: '길한 기운이 강하게 열려 있어 적극적인 실행과 성과를 기대하기 좋은 달입니다.',
    };
  }
  if (score >= 1) {
    return {
      symbol: '○',
      hanja: '吉',
      badgeClass: 'border-[#2B4570]/40 bg-[#2B4570]/10 text-[#2B4570]',
      advice: '전반적으로 순조롭고 우호적인 흐름이니 계획대로 차분히 추진하기 좋습니다.',
    };
  }
  if (score >= -1) {
    return {
      symbol: '△',
      hanja: '平',
      badgeClass: 'border-[#A66E1E]/40 bg-[#A66E1E]/10 text-[#A66E1E]',
      advice: '큰 기복 없이 무난한 상태이므로 무리하기보다 기본을 다지는 것이 좋습니다.',
    };
  }
  return {
    symbol: 'X',
    hanja: '凶',
    badgeClass: 'border-[#B83A2D]/40 bg-[#B83A2D]/10 text-[#B83A2D]',
    advice: '살성·화기 등 변수가 겹치기 쉬우니 성급한 결정이나 감정적 충돌을 피하세요.',
  };
};

const MonthlySummaryView: React.FC<{
  chart: ZiWeiChartResult;
  selectedIndex: number;
  onSelectPalace: (idx: number) => void;
  targetYear: number;
  targetMonth: number;
}> = ({ chart, selectedIndex, onSelectPalace, targetYear, targetMonth }) => {
  // Sort palaces by monthly activity (mutagen events + absolute score)
  const sorted = [...chart.palaces].sort((a, b) => {
    const aActivity = a.mutagenEvents.filter((m) => m.scope === '유월' || m.scope === '유년').length * 10 + Math.abs(a.monthlyScore);
    const bActivity = b.mutagenEvents.filter((m) => m.scope === '유월' || m.scope === '유년').length * 10 + Math.abs(b.monthlyScore);
    return bActivity - aActivity;
  });

  return (
    <div className="space-y-3">
      <div className="border-b border-[#E2DDD2] pb-2.5">
        <h3 className="font-serif-kr text-base font-bold text-[#1A1D24]">
          {targetYear}년 {targetMonth}월 — 12궁별 이달의 일 요약
        </h3>
        <p className="text-xs text-[#5A606D] mt-0.5">
          유월·유년 사화 발동과 점수 변동이 큰 궁부터 정렬했습니다. 카드를 클릭하면 해당 궁의 상세 타임라인으로 이동합니다.
        </p>
        <div className="mt-1.5 flex flex-wrap gap-2 text-[11px] text-[#5A606D]">
          <span><strong className="text-[#246A56]">◎ 大吉</strong> (+4↑)</span>
          <span><strong className="text-[#2B4570]">○ 吉</strong> (+1~+3)</span>
          <span><strong className="text-[#A66E1E]">△ 平</strong> (-1~0)</span>
          <span><strong className="text-[#B83A2D]">X 凶</strong> (-2↓)</span>
        </div>
      </div>

      <div className="space-y-2">
        {sorted.map((p) => {
          const isSelected = p.index === selectedIndex;
          const monthlyCross = p.palace73CrossMeanings.find((c) => c.source.includes('유월'));
          const monthlyMutagens = p.mutagenEvents.filter((m) => m.scope === '유월' || m.scope === '유년');
          const grade = getMonthlyLuckGrade(p.monthlyScore);
          return (
            <button
              key={p.index}
              type="button"
              onClick={() => onSelectPalace(p.index)}
              className={`w-full rounded-lg border p-3 text-left transition-colors ${
                isSelected
                  ? 'border-[#2B4570] bg-[#2B4570]/[0.04]'
                  : 'border-[#E2DDD2] hover:border-[#2B4570]/50'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-bold text-sm text-[#1A1D24]">{p.originName}</span>
                  <span className="text-[11px] text-[#5A606D]">({p.branch})</span>
                  <span className="rounded bg-[#B83A2D]/10 px-1.5 py-0.5 text-[10px] font-semibold text-[#B83A2D]">
                    유월 {p.monthlyName}
                  </span>
                  <span className="rounded bg-[#A66E1E]/10 px-1.5 py-0.5 text-[10px] font-medium text-[#A66E1E]">
                    유년 {p.yearlyName}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span
                    className={`rounded border px-1.5 py-0.5 text-[11px] font-bold ${grade.badgeClass}`}
                  >
                    {grade.symbol} {grade.hanja}
                  </span>
                  <span
                    className={`text-xs font-bold tabular-nums ${
                      p.monthlyScore >= 0 ? 'text-[#246A56]' : 'text-[#B83A2D]'
                    }`}
                  >
                    {p.monthlyScore >= 0 ? `+${p.monthlyScore}` : p.monthlyScore}점
                  </span>
                </div>
              </div>

              <div className="mt-2 text-xs text-[#5A606D] space-y-1.5 border-t border-[#E2DDD2]/60 pt-2">
                <div className="text-[#1A1D24] leading-relaxed">
                  • {p.layerSummary.monthly[0]}
                </div>
                <div className="text-[11px]">
                  • 주요 성요:{' '}
                  <span className="font-medium text-[#1A1D24]">
                    {p.stars.filter((s) => s.type === 'major').length > 0
                      ? p.stars
                          .filter((s) => s.type === 'major')
                          .map((s) => `${s.name}${s.brightness ? `(${s.brightness})` : ''}`)
                          .join(' · ')
                      : p.borrowedMajorStars.length > 0
                        ? `공궁(차성: ${p.borrowedMajorStars.map((b) => b.name).join('·')})`
                        : '공궁'}
                  </span>
                  <span className="ml-2 text-[#2B4570] font-medium tabular-nums">
                    (삼방사정 {p.sanFangScore >= 0 ? `+${p.sanFangScore}` : p.sanFangScore}점)
                  </span>
                </div>
                {monthlyCross && (
                  <div className="text-[#1A1D24] font-medium">
                    • 73궁 핵심: {monthlyCross.source} → {monthlyCross.meaning}
                  </div>
                )}
                {monthlyMutagens.length > 0 && (
                  <div className="space-y-1 pt-0.5">
                    {monthlyMutagens.map((m, i) => (
                      <div key={i} className="flex flex-wrap items-center gap-1.5 text-[11px]">
                        <span className="rounded border border-[#B83A2D]/40 bg-[#B83A2D]/5 px-1.5 py-0.2 font-semibold text-[#B83A2D]">
                          {m.scope} {m.mutagen}화 ({m.star})
                        </span>
                        <span className="text-[#5A606D]">
                          → {MUTAGEN_PLAIN_SHORT[m.mutagen] ?? ''}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
                <div className="rounded bg-[#F7F5F0]/80 px-2 py-1 text-[11px] text-[#1A1D24]">
                  <strong>이달 조언:</strong> {grade.advice}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};




const Palace73View: React.FC<{ palace: PalaceAnalysis; onOpenGlossary: (term: string) => void }> = ({
  palace,
  onOpenGlossary,
}) => {
  const rows = PALACES_73[palace.originName] || [];
  return (
    <div className="space-y-4">
      <div className="border-b border-[#E2DDD2] pb-2.5">
        <h3 className="font-serif-kr text-base font-bold text-[#1A1D24]">
          <TermLink term="73궁" label="남파 자미 73궁" onOpenGlossary={onOpenGlossary} /> —{' '}
          <TermLink term={palace.originName} onOpenGlossary={onOpenGlossary} /> 세부 표
        </h3>
        <p className="text-xs text-[#5A606D] mt-0.5">
          {palace.originName} 안에서 대한({palace.decadalName})·유년({palace.yearlyName})·유월({palace.monthlyName}) 궁이 겹칠 때 어떤 세부 영역으로 발현되는지 확인합니다.
        </p>
      </div>

      <div className="overflow-hidden rounded-lg border border-[#E2DDD2]">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#F7F5F0] text-[#5A606D]">
            <tr>
              <th className="px-3 py-2 font-semibold">세부 궁위</th>
              <th className="px-3 py-2 font-semibold">남파 73궁 해석</th>
              <th className="px-3 py-2 font-semibold">현재 시운 겹침</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2DDD2]">
            {rows.map((row) => {
              const hits: string[] = [];
              if (palace.decadalName === row.subPalace) hits.push('대한');
              if (palace.yearlyName === row.subPalace) hits.push('유년');
              if (palace.monthlyName === row.subPalace) hits.push('유월');
              return (
                <tr key={row.subPalace} className={hits.length > 0 ? 'bg-[#2B4570]/[0.04]' : 'bg-white'}>
                  <td className="px-3 py-2.5 font-semibold text-[#1A1D24]">{row.subPalace}</td>
                  <td className="px-3 py-2.5 text-[#5A606D]">{row.meaning}</td>
                  <td className="px-3 py-2.5">
                    {hits.length > 0 ? (
                      <div className="flex gap-1">
                        {hits.map((h) => (
                          <span
                            key={h}
                            className="rounded bg-[#2B4570] px-1.5 py-0.5 text-[10px] font-bold text-white"
                          >
                            {h}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-[#5A606D]/50">-</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {palace.isBodyPalace && (
        <div className="rounded-lg border border-[#1A1D24]/20 bg-[#F7F5F0] p-3 text-xs text-[#1A1D24]">
          <span className="font-bold">신궁(身宮) 동궁:</span> {BODY_PALACE_MEANING} — 73번째 궁으로서 본인이 평생 추구하는 업과 방향성이 이 궁에 실립니다.
        </div>
      )}
    </div>
  );
};

const DivinationView: React.FC<{
  chart: ZiWeiChartResult;
  topic: (typeof DIVINATION_TOPICS)[number];
  onChangeTopic: (id: string) => void;
  onCastNow: () => void;
  onSelectPalace: (idx: number) => void;
}> = ({ chart, topic, onChangeTopic, onCastNow, onSelectPalace }) => {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2DDD2] pb-3">
        <div>
          <h3 className="font-serif-kr text-base font-bold text-[#1A1D24]">남파 자미 점복 모드</h3>
          <p className="text-xs text-[#5A606D] mt-0.5">
            점복은 태어난 시간이 아닌 문점 시간으로 포국하여 주제별 12궁 의미를 읽습니다.
          </p>
        </div>
        <button
          type="button"
          onClick={onCastNow}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#2B4570] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#223759]"
        >
          <Clock className="h-3.5 w-3.5" />
          현재 문점 시간으로 포국
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {DIVINATION_TOPICS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => onChangeTopic(t.id)}
            className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
              t.id === topic.id
                ? 'border-[#2B4570] bg-[#2B4570] text-white'
                : 'border-[#E2DDD2] bg-white text-[#5A606D] hover:bg-[#F7F5F0]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {topic.note && (
        <div className="rounded-lg border border-[#2B4570]/20 bg-[#2B4570]/[0.04] px-3 py-2 text-xs text-[#2B4570]">
          {topic.note}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {chart.palaces.map((p) => {
          const isKey = topic.keyPalaces.includes(p.originName);
          const meaning = topic.palaceMeanings[p.originName];
          const majorNames = p.stars
            .filter((s) => s.type === 'major')
            .map((s) => `${s.name}${s.brightness ? `(${s.brightness})` : ''}`)
            .join(', ');
          return (
            <button
              key={p.index}
              type="button"
              onClick={() => onSelectPalace(p.index)}
              className={`rounded-lg border p-2.5 text-left transition-colors ${
                isKey
                  ? 'border-[#B83A2D]/60 bg-[#B83A2D]/[0.03]'
                  : 'border-[#E2DDD2] bg-white hover:bg-[#F7F5F0]/60'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#1A1D24]">
                  {p.originName} ({p.branch})
                </span>
                <span
                  className={`text-[11px] font-bold tabular-nums ${
                    p.originScore >= 0 ? 'text-[#246A56]' : 'text-[#B83A2D]'
                  }`}
                >
                  {p.originScore >= 0 ? `+${p.originScore}` : p.originScore}점
                </span>
              </div>
              <div className="mt-1 text-xs font-semibold text-[#2B4570]">{meaning}</div>
              <div className="mt-0.5 text-[11px] text-[#5A606D]">
                {majorNames || '공궁 (대궁 참조)'}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};




const ACUPUNCTURE_CHARTS = [
  { id: 'zi_wu', label: '자미 재자·오', branches: ['자', '오'], src: '/acupuncture/figure-09.webp' },
  { id: 'chou_wei', label: '자미 재축·미', branches: ['축', '미'], src: '/acupuncture/figure-10.webp' },
  { id: 'yin_shen', label: '자미 재인·신', branches: ['인', '신'], src: '/acupuncture/figure-11.webp' },
  { id: 'mao_you', label: '자미 재묘·유', branches: ['묘', '유'], src: '/acupuncture/figure-12.webp' },
  { id: 'chen_xu', label: '자미 재진·술', branches: ['진', '술'], src: '/acupuncture/figure-13.webp' },
  { id: 'si_hai', label: '자미 재사·해', branches: ['사', '해'], src: '/acupuncture/figure-14.webp' },
  { id: 'zang_fu', label: '장과 부', branches: [], src: '/acupuncture/figure-15.webp' },
];

const RemedyView: React.FC<{ palace: PalaceAnalysis; chart: ZiWeiChartResult }> = ({
  palace,
  chart,
}) => {
  const purpose = PURPOSE_SEATS[palace.originName];
  const majorStars = palace.stars.filter((s) => s.type === 'major');
  const guardianKeys = majorStars.length > 0 ? majorStars.map((s) => s.name) : ['공궁'];
  const meridian = BRANCH_MERIDIANS[palace.branch];

  const ziweiPalace = chart.palaces.find((p) => p.stars.some((s) => s.name === '자미'));
  const defaultChartId =
    ACUPUNCTURE_CHARTS.find((c) => ziweiPalace && c.branches.includes(ziweiPalace.branch))?.id ??
    'zi_wu';
  const [selectedChartId, setSelectedChartId] = useState<string>(defaultChartId);
  const currentChart =
    ACUPUNCTURE_CHARTS.find((c) => c.id === selectedChartId) ?? ACUPUNCTURE_CHARTS[0];

  // 기도존 우선순위: 자미계 -> 천부계 -> 보좌살 -> 공궁
  const primaryGuardian =
    guardianKeys
      .map((k) => PRAYER_GUARDIANS[k])
      .find((g) => g?.group === '자미계') ||
    guardianKeys
      .map((k) => PRAYER_GUARDIANS[k])
      .find((g) => g?.group === '천부계') ||
    PRAYER_GUARDIANS[guardianKeys[0]] ||
    PRAYER_GUARDIANS['공궁'];
  const defaultPrayerRank = getGuardianPrayerRank(primaryGuardian.guardian);
  const [selectedPrayerRank, setSelectedPrayerRank] = useState<PrayerRankKey>(defaultPrayerRank);

  useEffect(() => {
    setSelectedChartId(defaultChartId);
  }, [defaultChartId]);

  useEffect(() => {
    setSelectedPrayerRank(defaultPrayerRank);
  }, [defaultPrayerRank]);

  const currentPrayer = PRAYER_TEXTS[selectedPrayerRank];

  return (
    <div className="space-y-4">
      <div className="border-b border-[#E2DDD2] pb-2.5">
        <h3 className="font-serif-kr text-base font-bold text-[#1A1D24]">
          개운 방위술 · 기도존 &amp; 침구법 참고 — {palace.originName} ({palace.branch})
        </h3>
        <p className="text-xs text-[#5A606D] mt-0.5">
          목적사별 좌명, 수호존·공양물, 지지 경락 매핑을 선택한 궁 기준으로 표시합니다.
        </p>
      </div>

      {/* 목적사별 좌명 */}
      <div className="rounded-lg border border-[#E2DDD2] bg-[#F7F5F0]/50 p-3.5">
        <div className="text-xs font-bold text-[#2B4570]">목적사 좌명: {purpose.seat}</div>
        <div className="mt-1 text-xs text-[#1A1D24]">• {purpose.usage}</div>
      </div>

      {/* 수호존 및 공양물 */}
      <div className="space-y-2">
        <div className="text-xs font-bold text-[#1A1D24]">수호존 · 공양물 매핑</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {guardianKeys.map((key) => {
            const g = PRAYER_GUARDIANS[key];
            if (!g) return null;
            return (
              <div key={key} className="rounded-lg border border-[#E2DDD2] bg-white p-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#1A1D24]">{key} → {g.guardian}</span>
                  <span className="rounded bg-[#2B4570]/10 px-1.5 py-0.5 text-[10px] font-medium text-[#2B4570]">
                    {g.group}
                  </span>
                </div>
                <div className="mt-1.5 text-[#5A606D]">
                  색상 <span className="font-medium text-[#1A1D24]">{g.color}</span> · 도형{' '}
                  <span className="font-medium text-[#1A1D24]">{g.shape}</span> · 공양물{' '}
                  <span className="font-medium text-[#1A1D24]">{g.offering}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 기도법 5단계 & 기도존별 기도문 */}
      <div className="space-y-2.5">
        <div className="text-xs font-bold text-[#1A1D24]">기도법 절차 &amp; 기도문</div>
        <div className="rounded-lg border border-[#E2DDD2] bg-[#F7F5F0]/50 p-3 text-xs space-y-1 text-[#5A606D]">
          <div className="font-semibold text-[#1A1D24] mb-1">
            개운 방위술 기본 요소: 궁(사안·방위) · 성(길흉·상의) · 법(단법·복법)
          </div>
          {PRAYER_METHOD_STEPS.map((step) => (
            <div key={step}>{step}</div>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(PRAYER_TEXTS) as PrayerRankKey[]).map((rank) => {
            const isRecommended = rank === defaultPrayerRank;
            return (
              <button
                key={rank}
                type="button"
                onClick={() => setSelectedPrayerRank(rank)}
                className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  selectedPrayerRank === rank
                    ? 'border-[#2B4570] bg-[#2B4570] text-white'
                    : isRecommended
                      ? 'border-[#246A56]/50 bg-[#246A56]/10 text-[#246A56]'
                      : 'border-[#E2DDD2] bg-white text-[#5A606D] hover:bg-[#F7F5F0]'
                }`}
              >
                {rank}
                {isRecommended ? ' ★' : ''}
              </button>
            );
          })}
        </div>

        <div className="rounded-lg border border-[#E2DDD2] bg-white p-3 text-xs space-y-2">
          <div>
            <div className="font-bold text-[#1A1D24]">{currentPrayer.title}</div>
            <div className="text-[11px] text-[#5A606D] mt-0.5">{currentPrayer.deities}</div>
          </div>
          <div className="divide-y divide-[#E2DDD2]/60 border-t border-[#E2DDD2] pt-1">
            {currentPrayer.lines.map((line) => (
              <div key={line.hanja} className="py-1.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5">
                <div className="font-semibold text-[#1A1D24]">
                  {line.hanja} <span className="text-[#2B4570]">({line.reading})</span>
                </div>
                <div className="text-[11px] text-[#5A606D]">{line.meaning}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 침구법 경락 및 오행혈 */}
      <div className="space-y-2">
        <div className="text-xs font-bold text-[#1A1D24]">침구법 경락 및 성요 대응</div>
        <div className="rounded-lg border border-[#E2DDD2] bg-white p-3 text-xs space-y-1.5">
          <div>
            지지 경락 ({palace.branch}): <span className="font-bold text-[#246A56]">{meridian}</span>
          </div>
          {majorStars.map((st) => {
            const acu = STAR_ACUPUNCTURE[st.name];
            if (!acu) return null;
            return (
              <div key={st.name} className="text-[#5A606D]">
                • <span className="font-semibold text-[#1A1D24]">{st.name}</span>: {acu}
              </div>
            );
          })}
          {majorStars.length === 0 && (
            <div className="text-[#5A606D]">• 공궁이므로 대궁 주성의 경락·오행혈을 함께 참고합니다.</div>
          )}
        </div>
      </div>

      {/* 침구법 도표 이미지 */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-bold text-[#1A1D24]">침구법 도표</div>
          {ziweiPalace && (
            <span className="text-[11px] text-[#2B4570] font-medium">
              현재 명반 자미 위치: {ziweiPalace.branch}궁
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {ACUPUNCTURE_CHARTS.map((item) => {
            const isMatched = ziweiPalace && item.branches.includes(ziweiPalace.branch);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedChartId(item.id)}
                className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
                  selectedChartId === item.id
                    ? 'border-[#2B4570] bg-[#2B4570] text-white'
                    : isMatched
                      ? 'border-[#246A56]/50 bg-[#246A56]/10 text-[#246A56]'
                      : 'border-[#E2DDD2] bg-white text-[#5A606D] hover:bg-[#F7F5F0]'
                }`}
              >
                {item.label}
                {isMatched ? ' ★' : ''}
              </button>
            );
          })}
        </div>
        <div className="overflow-hidden rounded-lg border border-[#E2DDD2] bg-white p-2">
          <img
            src={currentChart.src}
            alt={currentChart.label}
            className="w-full h-auto rounded object-contain"
          />
        </div>
      </div>

      {/* 수행 편차 조절 */}
      <div className="space-y-2.5">
        <div className="text-xs font-bold text-[#1A1D24]">수행 편차 조절 (혈자리 · 기운 성질)</div>
        <div className="rounded-lg border border-[#E2DDD2] bg-[#F7F5F0]/50 p-3 text-xs space-y-1.5">
          <div>
            선택 궁 지지 ({palace.branch}시위):{' '}
            <span className="font-bold text-[#2B4570]">
              {PRACTICE_POINTS[palace.branch].point} ({PRACTICE_POINTS[palace.branch].code})
            </span>
          </div>
          {majorStars.length > 0 ? (
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {majorStars.map((st) => (
                <span
                  key={st.name}
                  className="rounded border border-[#E2DDD2] bg-white px-2 py-0.5 text-[11px] font-medium text-[#1A1D24]"
                >
                  {st.name}: <span className="font-bold text-[#B83A2D]">{STAR_QI_NATURE[st.name] ?? '-'}</span>
                </span>
              ))}
            </div>
          ) : (
            <div className="text-[11px] text-[#5A606D]">공궁이므로 대궁 주성의 기운 성질을 함께 참고합니다.</div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div className="overflow-hidden rounded-lg border border-[#E2DDD2] bg-white p-2 text-center">
            <img
              src="/acupuncture/figure-16.webp"
              alt="수행 편차 조절 인체 위치 도식"
              className="mx-auto max-h-56 w-auto object-contain rounded"
            />
            <div className="mt-1.5 text-[11px] text-[#5A606D]">인체 임독맥 위치 (1~7, A/B)</div>
          </div>
          <div className="overflow-hidden rounded-lg border border-[#E2DDD2] bg-white p-2 text-center">
            <img
              src="/acupuncture/figure-17.webp"
              alt="자미재유 수행 편차 조절 예시"
              className="mx-auto max-h-56 w-auto object-contain rounded"
            />
            <div className="mt-1.5 text-[11px] text-[#5A606D]">예시 · 자미재유(紫微在酉)</div>
          </div>
        </div>
      </div>
    </div>
  );
};
