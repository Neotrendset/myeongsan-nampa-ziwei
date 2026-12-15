import { useEffect, useMemo, useState } from 'react';
import {
  SlidersHorizontal,
  BookmarkPlus,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  FolderOpen,
  FileText,
} from 'lucide-react';
import { DEFAULT_DOSAPHONE_SETTINGS, DosaphoneSettings } from './data/nampaData';
import { GlossaryEntry, findGlossaryEntry } from './data/glossaryData';
import { ChartInput, computeZiWeiChart } from './engine/ziweiEngine';
import { SavedProfile } from './types/profile';
import { ActiveLayer, PalaceGrid } from './components/PalaceGrid';
import { DetailTab, PalaceDetailPanel } from './components/PalaceDetailPanel';
import { DosaphoneModal } from './components/DosaphoneModal';
import { ProfileManagerModal } from './components/ProfileManagerModal';
import { ReportModal } from './components/ReportModal';
import { TermLink } from './components/GlossaryView';

const STORAGE_PROFILES_KEY = 'nampa_ziwei_profiles_v1';
const STORAGE_SETTINGS_KEY = 'nampa_ziwei_settings_v1';

const ELEMENT_COLOR: Record<string, string> = {
  목: 'text-[#246A56] bg-[#246A56]/10 border-[#246A56]/30',
  화: 'text-[#B83A2D] bg-[#B83A2D]/10 border-[#B83A2D]/30',
  토: 'text-[#A66E1E] bg-[#A66E1E]/10 border-[#A66E1E]/30',
  금: 'text-[#4B5563] bg-[#4B5563]/10 border-[#4B5563]/30',
  수: 'text-[#2B4570] bg-[#2B4570]/10 border-[#2B4570]/30',
};

const INITIAL_INPUT: ChartInput = {
  calendarType: 'solar',
  year: 1990,
  month: 5,
  day: 15,
  hour: 12,
  minute: 0,
  isLeapMonth: false,
  gender: 'male',
  targetYear: new Date().getFullYear(),
  targetMonth: new Date().getMonth() + 1,
  targetDay: 15,
};

const HOUR_BRANCH_LABEL: string[] = [
  '조자시', '축시', '축시', '인시', '인시', '묘시', '묘시', '진시',
  '진시', '사시', '사시', '오시', '오시', '미시', '미시', '신시',
  '신시', '유시', '유시', '술시', '술시', '해시', '해시', '야자시',
];

const SHICHEN_PRESETS: { label: string; hour: number; minute: number }[] = [
  { label: '조자시 (00:00~00:59)', hour: 0, minute: 30 },
  { label: '축시 (01:00~02:59)', hour: 2, minute: 0 },
  { label: '인시 (03:00~04:59)', hour: 4, minute: 0 },
  { label: '묘시 (05:00~06:59)', hour: 6, minute: 0 },
  { label: '진시 (07:00~08:59)', hour: 8, minute: 0 },
  { label: '사시 (09:00~10:59)', hour: 10, minute: 0 },
  { label: '오시 (11:00~12:59)', hour: 12, minute: 0 },
  { label: '미시 (13:00~14:59)', hour: 14, minute: 0 },
  { label: '신시 (15:00~16:59)', hour: 16, minute: 0 },
  { label: '유시 (17:00~18:59)', hour: 18, minute: 0 },
  { label: '술시 (19:00~20:59)', hour: 20, minute: 0 },
  { label: '해시 (21:00~22:59)', hour: 22, minute: 0 },
  { label: '야자시 (23:00~23:59)', hour: 23, minute: 30 },
];

const BIRTH_YEARS = Array.from({ length: 111 }, (_, i) => 1925 + i);

export function App() {
  const [input, setInput] = useState<ChartInput>(INITIAL_INPUT);
  const [settings, setSettings] = useState<DosaphoneSettings>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_SETTINGS_KEY);
      return raw ? { ...DEFAULT_DOSAPHONE_SETTINGS, ...JSON.parse(raw) } : DEFAULT_DOSAPHONE_SETTINGS;
    } catch {
      return DEFAULT_DOSAPHONE_SETTINGS;
    }
  });
  const [savedProfiles, setSavedProfiles] = useState<SavedProfile[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_PROFILES_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [activeLayer, setActiveLayer] = useState<ActiveLayer>('all');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [profileManagerOpen, setProfileManagerOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [activeProfileId, setActiveProfileId] = useState<string | null>(null);
  const [mobileInputOpen, setMobileInputOpen] = useState(false);
  const [quickBirthText, setQuickBirthText] = useState('');
  const [detailTab, setDetailTab] = useState<DetailTab>('timeline');
  const [previousTab, setPreviousTab] = useState<DetailTab | null>(null);
  const [focusedTerm, setFocusedTerm] = useState<GlossaryEntry | null>(null);

  const handleOpenGlossary = (term: string) => {
    const entry = findGlossaryEntry(term);
    if (detailTab !== 'glossary') {
      setPreviousTab(detailTab);
    }
    setFocusedTerm(entry ?? null);
    setDetailTab('glossary');
  };

  const handleChangeTab = (tab: DetailTab) => {
    if (tab !== 'glossary') {
      setPreviousTab(null);
    }
    setDetailTab(tab);
  };

  const handleGoBackFromGlossary = () => {
    const target = previousTab && previousTab !== 'glossary' ? previousTab : 'timeline';
    setDetailTab(target);
    setPreviousTab(null);
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // ignore storage errors
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PROFILES_KEY, JSON.stringify(savedProfiles));
    } catch {
      // ignore storage errors
    }
  }, [savedProfiles]);

  const { chart, error } = useMemo(() => {
    try {
      const result = computeZiWeiChart(input, settings);
      return { chart: result, error: null };
    } catch (err) {
      return {
        chart: null,
        error: err instanceof Error ? err.message : '입력하신 날짜·시간으로 명반을 계산할 수 없습니다.',
      };
    }
  }, [input, settings]);

  // Select 명궁 automatically when chart first loads or mingPalaceIndex shifts
  useEffect(() => {
    if (chart) {
      setSelectedIndex(chart.mingPalaceIndex);
    }
  }, [chart?.mingPalaceIndex]);

  const shiftTargetMonth = (delta: number) => {
    let m = input.targetMonth + delta;
    let y = input.targetYear;
    if (m > 12) {
      m = 1;
      y += 1;
    } else if (m < 1) {
      m = 12;
      y -= 1;
    }
    setInput((prev) => ({ ...prev, targetYear: y, targetMonth: m }));
  };

  const activeProfile = savedProfiles.find((p) => p.id === activeProfileId) ?? null;

  const handleSaveProfile = () => {
    const name = window.prompt('저장할 명반 이름을 입력하세요', `${input.year}.${input.month}.${input.day} (${input.gender === 'male' ? '남' : '여'})`);
    if (!name) return;
    const id = `${Date.now()}`;
    const item: SavedProfile = {
      id,
      label: name.trim(),
      input: { ...input },
      updatedAt: new Date().toISOString(),
    };
    setSavedProfiles((prev) => [item, ...prev]);
    setActiveProfileId(id);
  };

  const handleCastNowForDivination = () => {
    const now = new Date();
    setInput((prev) => ({
      ...prev,
      calendarType: 'solar',
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      day: now.getDate(),
      hour: now.getHours(),
      minute: now.getMinutes(),
      isLeapMonth: false,
      targetYear: now.getFullYear(),
      targetMonth: now.getMonth() + 1,
      targetDay: now.getDate(),
    }));
  };

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#1A1D24]">
      {/* Top Header & Input Bar */}
      <header className="border-b border-[#E2DDD2] bg-white print:hidden">
        <div className="mx-auto max-w-[1440px] px-4 py-3.5 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <img
                src="/logo.png"
                alt="명산 남파자미 컨설팅 로고"
                className="h-9 w-auto object-contain"
              />
              <div>
                <h1 className="font-serif-kr text-xl font-bold tracking-tight text-[#1A1D24]">
                  명산 남파자미 컨설팅
                </h1>
                <p className="text-xs text-[#5A606D]">
                  사주명반 자동 변환 · 자미두수설정 · 원국/대운/유년/유월 73궁 정리
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => setProfileManagerOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2DDD2] bg-white px-2.5 sm:px-3 py-1.5 text-xs font-medium text-[#1A1D24] hover:bg-[#F7F5F0]"
              >
                <FolderOpen className="h-3.5 w-3.5 text-[#2B4570]" />
                내담자 ({savedProfiles.length})
              </button>

              <button
                type="button"
                onClick={handleSaveProfile}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2DDD2] bg-white px-2.5 sm:px-3 py-1.5 text-xs font-medium text-[#1A1D24] hover:bg-[#F7F5F0]"
              >
                <BookmarkPlus className="h-3.5 w-3.5 text-[#2B4570]" />
                명반 저장
              </button>

              {chart && (
                <button
                  type="button"
                  onClick={() => setReportOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#246A56]/30 bg-[#246A56]/5 px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-[#246A56] hover:bg-[#246A56]/10"
                >
                  <FileText className="h-3.5 w-3.5" />
                  리포트
                </button>
              )}

              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#2B4570]/30 bg-[#2B4570]/5 px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-[#2B4570] hover:bg-[#2B4570]/10"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                설정
              </button>
            </div>
          </div>

          {/* Mobile Compact Summary Bar */}
          <div className="mt-3 flex sm:hidden items-center justify-between gap-2 rounded-xl border border-[#E2DDD2] bg-[#F7F5F0]/70 px-3 py-2">
            <button
              type="button"
              onClick={() => setMobileInputOpen((v) => !v)}
              className="flex items-center gap-1.5 text-left text-xs font-semibold text-[#1A1D24]"
            >
              <span className="tabular-nums">
                {input.year}.{String(input.month).padStart(2, '0')}.{String(input.day).padStart(2, '0')}{' '}
                {String(input.hour).padStart(2, '0')}:{String(input.minute).padStart(2, '0')}
              </span>
              <span className="text-[11px] font-normal text-[#5A606D]">
                ({input.calendarType === 'solar' ? '양' : '음'}·{input.gender === 'male' ? '남' : '여'})
              </span>
              {mobileInputOpen ? <ChevronUp className="h-3.5 w-3.5 text-[#2B4570]" /> : <ChevronDown className="h-3.5 w-3.5 text-[#2B4570]" />}
            </button>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => shiftTargetMonth(-1)}
                className="rounded-md border border-[#E2DDD2] bg-white p-1 text-[#5A606D]"
                aria-label="이전 달"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <span className="px-1 text-xs font-bold text-[#B83A2D] tabular-nums">
                {input.targetYear}.{String(input.targetMonth).padStart(2, '0')}.{String(input.targetDay).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={() => shiftTargetMonth(1)}
                className="rounded-md border border-[#E2DDD2] bg-white p-1 text-[#5A606D]"
                aria-label="다음 달"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Input Controls */}
          <div
            className={`mt-2.5 sm:mt-3.5 ${
              mobileInputOpen ? 'flex' : 'hidden sm:flex'
            } flex-wrap items-end gap-2.5 rounded-xl border border-[#E2DDD2] bg-[#F7F5F0]/60 p-3`}
          >
            {/* Calendar Type */}
            <div>
              <label className="block text-[11px] font-medium text-[#5A606D] mb-1">달력</label>
              <div className="flex rounded-lg border border-[#E2DDD2] bg-white p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setInput((p) => ({ ...p, calendarType: 'solar', isLeapMonth: false }))}
                  className={`rounded-md px-2.5 py-1 font-medium ${
                    input.calendarType === 'solar' ? 'bg-[#2B4570] text-white' : 'text-[#5A606D]'
                  }`}
                >
                  양력
                </button>
                <button
                  type="button"
                  onClick={() => setInput((p) => ({ ...p, calendarType: 'lunar' }))}
                  className={`rounded-md px-2.5 py-1 font-medium ${
                    input.calendarType === 'lunar' ? 'bg-[#2B4570] text-white' : 'text-[#5A606D]'
                  }`}
                >
                  음력
                </button>
              </div>
            </div>

            {/* Leap Month checkbox when lunar */}
            {input.calendarType === 'lunar' && (
              <label className="flex items-center gap-1.5 pb-1.5 text-xs font-medium text-[#1A1D24] cursor-pointer">
                <input
                  type="checkbox"
                  checked={input.isLeapMonth}
                  onChange={(e) => setInput((p) => ({ ...p, isLeapMonth: e.target.checked }))}
                  className="rounded border-[#E2DDD2]"
                />
                윤달
              </label>
            )}

            {/* Quick 8-digit birth input + Year / Month / Day Selects */}
            <div className="flex flex-wrap items-end gap-1.5">
              <div>
                <label className="block text-[11px] font-medium text-[#5A606D] mb-1">
                  빠른입력 <span className="text-[10px] opacity-75">(8자리)</span>
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={10}
                  value={quickBirthText}
                  placeholder="19900515"
                  onChange={(e) => {
                    const raw = e.target.value;
                    setQuickBirthText(raw);
                    const digits = raw.replace(/\D/g, '');
                    if (digits.length === 8) {
                      const y = Number(digits.slice(0, 4));
                      const m = Number(digits.slice(4, 6));
                      const d = Number(digits.slice(6, 8));
                      if (y >= 1900 && y <= 2100 && m >= 1 && m <= 12 && d >= 1 && d <= 31) {
                        setInput((p) => ({ ...p, year: y, month: m, day: d }));
                      }
                    }
                  }}
                  className="w-24 rounded-lg border border-[#E2DDD2] bg-white px-2.5 py-1.5 text-xs tabular-nums placeholder:text-[#5A606D]/50"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[#5A606D] mb-1">생년</label>
                <select
                  value={input.year}
                  onChange={(e) => setInput((p) => ({ ...p, year: Number(e.target.value) }))}
                  className="rounded-lg border border-[#E2DDD2] bg-white px-2 py-1.5 text-xs tabular-nums"
                >
                  {BIRTH_YEARS.map((y) => (
                    <option key={y} value={y}>
                      {y}년
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#5A606D] mb-1">월</label>
                <select
                  value={input.month}
                  onChange={(e) => setInput((p) => ({ ...p, month: Number(e.target.value) }))}
                  className="rounded-lg border border-[#E2DDD2] bg-white px-2 py-1.5 text-xs tabular-nums"
                >
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                    <option key={m} value={m}>
                      {m}월
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#5A606D] mb-1">일</label>
                <select
                  value={input.day}
                  onChange={(e) => setInput((p) => ({ ...p, day: Number(e.target.value) }))}
                  className="rounded-lg border border-[#E2DDD2] bg-white px-2 py-1.5 text-xs tabular-nums"
                >
                  {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                    <option key={d} value={d}>
                      {d}일
                    </option>
                  ))}
                </select>
              </div>

              {input.calendarType === 'solar' && (
                <div>
                  <label className="block text-[11px] font-medium text-[#5A606D] mb-1">달력 선택</label>
                  <input
                    type="date"
                    value={`${input.year}-${String(input.month).padStart(2, '0')}-${String(input.day).padStart(2, '0')}`}
                    onChange={(e) => {
                      const parts = e.target.value.split('-').map(Number);
                      if (parts.length === 3 && parts[0] && parts[1] && parts[2]) {
                        setInput((p) => ({ ...p, year: parts[0], month: parts[1], day: parts[2] }));
                      }
                    }}
                    className="rounded-lg border border-[#E2DDD2] bg-white px-2 py-1 text-xs tabular-nums"
                  />
                </div>
              )}
            </div>

            {/* Hour, Minute & 12-Shichen Preset */}
            <div className="flex flex-wrap items-end gap-1.5">
              <div>
                <label className="block text-[11px] font-medium text-[#5A606D] mb-1">시</label>
                <select
                  value={input.hour}
                  onChange={(e) => setInput((p) => ({ ...p, hour: Number(e.target.value) }))}
                  className="rounded-lg border border-[#E2DDD2] bg-white px-2 py-1.5 text-xs tabular-nums"
                >
                  {Array.from({ length: 24 }, (_, h) => (
                    <option key={h} value={h}>
                      {String(h).padStart(2, '0')}시 ({HOUR_BRANCH_LABEL[h]})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#5A606D] mb-1">분</label>
                <select
                  value={input.minute}
                  onChange={(e) => setInput((p) => ({ ...p, minute: Number(e.target.value) }))}
                  className="rounded-lg border border-[#E2DDD2] bg-white px-2 py-1.5 text-xs tabular-nums"
                >
                  {Array.from({ length: 60 }, (_, m) => (
                    <option key={m} value={m}>
                      {String(m).padStart(2, '0')}분
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#5A606D] mb-1">시진 빠른선택</label>
                <select
                  value=""
                  onChange={(e) => {
                    const idx = Number(e.target.value);
                    const preset = SHICHEN_PRESETS[idx];
                    if (preset) {
                      setInput((p) => ({ ...p, hour: preset.hour, minute: preset.minute }));
                    }
                  }}
                  className="rounded-lg border border-[#E2DDD2] bg-white px-2 py-1.5 text-xs text-[#2B4570]"
                >
                  <option value="" disabled>
                    시진 선택...
                  </option>
                  {SHICHEN_PRESETS.map((sc, idx) => (
                    <option key={sc.label} value={idx}>
                      {sc.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Gender */}
            <div>
              <label className="block text-[11px] font-medium text-[#5A606D] mb-1">성별</label>
              <div className="flex rounded-lg border border-[#E2DDD2] bg-white p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setInput((p) => ({ ...p, gender: 'male' }))}
                  className={`rounded-md px-2.5 py-1 font-medium ${
                    input.gender === 'male' ? 'bg-[#2B4570] text-white' : 'text-[#5A606D]'
                  }`}
                >
                  남
                </button>
                <button
                  type="button"
                  onClick={() => setInput((p) => ({ ...p, gender: 'female' }))}
                  className={`rounded-md px-2.5 py-1 font-medium ${
                    input.gender === 'female' ? 'bg-[#2B4570] text-white' : 'text-[#5A606D]'
                  }`}
                >
                  여
                </button>
              </div>
            </div>

            {/* Divider */}
            <div className="hidden sm:block h-8 w-px bg-[#E2DDD2] mx-1" />

            {/* Target Year / Month / Day */}
            <div className="flex items-end gap-1.5">
              <div>
                <label className="block text-[11px] font-medium text-[#B83A2D] mb-1">운세 조회 연·월·일</label>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => shiftTargetMonth(-1)}
                    className="rounded-lg border border-[#E2DDD2] bg-white p-1.5 text-[#5A606D] hover:bg-[#F7F5F0]"
                    title="이전 달"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>
                  <input
                    type="number"
                    min={1900}
                    max={2100}
                    value={input.targetYear}
                    onChange={(e) => setInput((p) => ({ ...p, targetYear: Number(e.target.value) || 2026 }))}
                    className="w-20 rounded-lg border border-[#E2DDD2] bg-white px-2 py-1.5 text-xs tabular-nums"
                  />
                  <input
                    type="number"
                    min={1}
                    max={12}
                    value={input.targetMonth}
                    onChange={(e) =>
                      setInput((p) => ({ ...p, targetMonth: Math.min(12, Math.max(1, Number(e.target.value) || 1)) }))
                    }
                    className="w-12 rounded-lg border border-[#E2DDD2] bg-white px-2 py-1.5 text-xs tabular-nums"
                  />
                  <input
                    type="number"
                    min={1}
                    max={31}
                    value={input.targetDay}
                    onChange={(e) =>
                      setInput((p) => ({ ...p, targetDay: Math.min(31, Math.max(1, Number(e.target.value) || 1)) }))
                    }
                    className="w-12 rounded-lg border border-[#E2DDD2] bg-white px-2 py-1.5 text-xs tabular-nums"
                    title="유일(일진) 조회 일"
                  />
                  <button
                    type="button"
                    onClick={() => shiftTargetMonth(1)}
                    className="rounded-lg border border-[#E2DDD2] bg-white p-1.5 text-[#5A606D] hover:bg-[#F7F5F0]"
                    title="다음 달"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const now = new Date();
                      setInput((p) => ({
                        ...p,
                        targetYear: now.getFullYear(),
                        targetMonth: now.getMonth() + 1,
                        targetDay: now.getDate(),
                      }));
                    }}
                    className="rounded-lg border border-[#E2DDD2] bg-white px-2 py-1.5 text-[11px] font-medium text-[#2B4570] hover:bg-[#F7F5F0]"
                    title="오늘 날짜로 이동"
                  >
                    오늘
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-[1440px] px-4 py-4 sm:px-6 space-y-4 print:hidden">
        {error && (
          <div className="rounded-xl border border-[#B83A2D]/40 bg-[#B83A2D]/10 px-4 py-3 text-sm font-medium text-[#B83A2D]">
            {error}
          </div>
        )}

        {chart && (
          <>
            {/* Saju Strip */}
            <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2DDD2] bg-white px-4 py-2.5 shadow-sm">
              <div className="flex flex-wrap items-center gap-3">
                <TermLink
                  term="사주명반"
                  onOpenGlossary={handleOpenGlossary}
                  className="font-serif-kr text-sm font-bold text-[#1A1D24]"
                />
                <div className="flex flex-wrap items-center gap-2">
                  {chart.saju.map((p) => (
                    <div
                      key={p.label}
                      className="flex items-center gap-1.5 rounded-lg border border-[#E2DDD2] bg-[#F7F5F0]/60 px-2.5 py-1 text-xs"
                    >
                      <span className="text-[11px] text-[#5A606D]">{p.label}</span>
                      <span
                        className={`rounded border px-1 font-bold ${ELEMENT_COLOR[p.stemElement] || ''}`}
                      >
                        {p.stem}
                      </span>
                      <span
                        className={`rounded border px-1 font-bold ${ELEMENT_COLOR[p.branchElement] || ''}`}
                      >
                        {p.branch}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="text-xs text-[#5A606D]">
                <TermLink term="유월" onOpenGlossary={handleOpenGlossary} /> 기준:{' '}
                <span className="font-semibold text-[#1A1D24]">
                  {settings.monthlyMethod === 'dujun' ? (
                    <>
                      <TermLink term="두군" label="두군(斗君)" onOpenGlossary={handleOpenGlossary} /> 표준
                    </>
                  ) : (
                    '유년 명궁 음력월 순행'
                  )}
                </span>
              </div>
            </section>

            {/* 2-Column Workspace */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              <div className="lg:col-span-6">
                <PalaceGrid
                  chart={chart}
                  selectedIndex={selectedIndex}
                  onSelectPalace={setSelectedIndex}
                  activeLayer={activeLayer}
                  onChangeLayer={setActiveLayer}
                  settings={settings}
                  targetYear={input.targetYear}
                  targetMonth={input.targetMonth}
                  targetDay={input.targetDay}
                  onOpenGlossary={handleOpenGlossary}
                />
              </div>

              <div className="lg:col-span-6">
                <PalaceDetailPanel
                  chart={chart}
                  inputA={input}
                  savedProfiles={savedProfiles}
                  selectedIndex={selectedIndex}
                  onSelectPalace={setSelectedIndex}
                  settings={settings}
                  targetYear={input.targetYear}
                  targetMonth={input.targetMonth}
                  targetDay={input.targetDay}
                  onCastNowForDivination={handleCastNowForDivination}
                  activeTab={detailTab}
                  onChangeTab={handleChangeTab}
                  previousTab={previousTab}
                  focusedTerm={focusedTerm}
                  onOpenGlossary={handleOpenGlossary}
                  onGoBackFromGlossary={handleGoBackFromGlossary}
                  onClearGlossaryFocus={() => setFocusedTerm(null)}
                />
              </div>
            </div>
          </>
        )}
      </main>

      <DosaphoneModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onChange={setSettings}
      />

      <ProfileManagerModal
        open={profileManagerOpen}
        onClose={() => setProfileManagerOpen(false)}
        profiles={savedProfiles}
        onLoadProfile={(profile) => {
          setInput(profile.input);
          setActiveProfileId(profile.id);
        }}
        onUpdateMemo={(id, memo) => {
          setSavedProfiles((prev) =>
            prev.map((p) => (p.id === id ? { ...p, memo, updatedAt: new Date().toISOString() } : p))
          );
        }}
        onDeleteProfile={(id) => {
          setSavedProfiles((prev) => prev.filter((p) => p.id !== id));
          if (activeProfileId === id) setActiveProfileId(null);
        }}
        onImportProfiles={(imported) => {
          setSavedProfiles((prev) => {
            const existingIds = new Set(prev.map((p) => p.id));
            const merged = [...prev];
            for (const item of imported) {
              if (!existingIds.has(item.id)) merged.push(item);
            }
            return merged;
          });
        }}
      />

      {chart && (
        <ReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          chart={chart}
          targetYear={input.targetYear}
          targetMonth={input.targetMonth}
          targetDay={input.targetDay}
          clientName={activeProfile?.label}
          clientMemo={activeProfile?.memo}
        />
      )}

      <footer className="mx-auto max-w-[1440px] px-4 pb-6 pt-2 text-center text-[11px] text-[#5A606D] sm:px-6 print:hidden">
        <div className="border-t border-[#E2DDD2] pt-3">
          © 2026 명산 남파자미 컨설팅. All rights reserved. 본 웹앱 및 수록된 콘텐츠·디자인·코드는 저작권법의 보호를 받으며, 무단 불법 복제·재생산·개조 및 배포를 금합니다.
        </div>
      </footer>
    </div>
  );
}

export default App;
