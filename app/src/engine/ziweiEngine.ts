import { astro } from 'iztro';
import { Solar, Lunar } from 'lunar-javascript';
import {
  AUX_STAR_INFO,
  BODY_PALACE_MEANING,
  Branch,
  DosaphoneSettings,
  INNER_PALACES,
  MAJOR_STAR_INFO,
  MUTAGEN_BY_STEM,
  PALACES_73,
  PalaceName,
  SUIQIAN_NAMES,
  computeHuoLingBranches,
  getMutagenScore,
  getNampaBrightness,
  getNampaStarScore,
  normalizePalaceName,
} from '../data/nampaData';

export interface ChartInput {
  calendarType: 'solar' | 'lunar';
  year: number;
  month: number;
  day: number;
  hour: number; // 0..23
  minute: number; // 0..59
  isLeapMonth: boolean;
  gender: 'male' | 'female';
  targetYear: number;
  targetMonth: number;
  targetDay: number;
}

export interface SajuPillar {
  label: string;
  ganZhi: string;
  stem: string;
  branch: string;
  stemElement: string;
  branchElement: string;
}

export interface EnrichedStar {
  name: string;
  type: 'major' | 'minor' | 'adjective' | 'flow';
  scope: 'origin' | 'decadal' | 'yearly' | 'monthly';
  brightness: ReturnType<typeof getNampaBrightness>;
  originMutagen?: string;
  decadalMutagen?: string;
  yearlyMutagen?: string;
  monthlyMutagen?: string;
  dailyMutagen?: string;
  score: number;
}

export interface PalaceAnalysis {
  index: number; // 0..11 (인..축)
  branch: Branch;
  heavenlyStem: string;
  originName: PalaceName;
  decadalName: PalaceName;
  yearlyName: PalaceName;
  monthlyName: PalaceName;
  dailyName: PalaceName;
  isBodyPalace: boolean;
  isInnerPalace: boolean;
  decadalRange: [number, number];
  ages: number[];
  suiqianName: string;
  changsheng12: string;
  stars: EnrichedStar[];
  flowStars: { name: string; scope: 'decadal' | 'yearly' | 'monthly' | 'daily'; type: string }[];
  originScore: number;
  monthlyScore: number;
  sanFangScore: number;
  borrowedMajorStars: EnrichedStar[];
  mutagenEvents: { scope: string; star: string; mutagen: string }[];
  layerSummary: {
    origin: string[];
    decadal: string[];
    yearly: string[];
    monthly: string[];
    daily: string[];
  };
  companionAlerts: string[];
  palace73CrossMeanings: { source: string; meaning: string }[];
}

export interface ZiWeiChartResult {
  solarDateStr: string;
  lunarDateStr: string;
  isLeapLunar: boolean;
  saju: SajuPillar[];
  fiveElementsClass: string;
  soulStar: string;
  bodyStar: string;
  yinYangGender: string;
  currentAge: number;
  decadalInfo: { range: [number, number]; stem: string; branch: string };
  yearlyInfo: { stem: string; branch: string };
  monthlyInfo: { stem: string; branch: string };
  dailyInfo: { stem: string; branch: string };
  palaces: PalaceAnalysis[]; // 12 palaces indexed 0..11 (인~축)
  mingPalaceIndex: number;
  bodyPalaceIndex: number;
}

const STEM_ELEMENT: Record<string, string> = {
  甲: '목', 乙: '목', 丙: '화', 丁: '화', 戊: '토',
  己: '토', 庚: '금', 辛: '금', 壬: '수', 癸: '수',
};

const BRANCH_ELEMENT: Record<string, string> = {
  寅: '목', 卯: '목', 巳: '화', 午: '화', 辰: '토', 戌: '토', 丑: '토', 未: '토',
  申: '금', 酉: '금', 亥: '수', 子: '수',
};

const MUTAGEN_LABELS = ['록', '권', '과', '기'] as const;

const PALACE_PLAIN_ROLE: Record<PalaceName, string> = {
  명궁: '나 자신·성격·전반적 운의 중심',
  부모궁: '부모·윗사람·상사·문서/계약',
  복덕궁: '마음의 여유·만족감·취미·정신적 안정',
  전택궁: '집·부동산·가정·생활 기반 환경',
  관록궁: '직장·커리어·일·사회적 성취',
  노복궁: '동료·부하·지인·대인관계',
  천이궁: '외부 활동·이동/이직·대외 이미지',
  질액궁: '몸 컨디션·건강·피로도·돌발 변수',
  재백궁: '돈·수입·현금 흐름·지출',
  자녀궁: '자녀·아랫사람·창작/생산·연애 표현',
  부처궁: '배우자·연애운·가까운 이성 관계',
  형제궁: '형제·가까운 친구·동업자·실질적 도움',
};

const MUTAGEN_PLAIN_DESC: Record<string, string> = {
  록: '좋은 기회·수입 증가·순조로운 풀림',
  권: '주도권·책임감·강한 추진력',
  과: '인정·명예·문서/시험·귀인의 도움',
  기: '신경 쓰임·지연·마음의 집착이나 변수 주의',
};

export function hourToTimeIndex(hour: number): number {
  if (hour === 23) return 12; // 야자시
  if (hour === 0) return 0; // 조자시
  return Math.floor((hour + 1) / 2);
}

function buildSajuPillars(solar: ReturnType<typeof Solar.fromYmdHms>): SajuPillar[] {
  const lunar = solar.getLunar();
  const ec = lunar.getEightChar();
  const raw = [
    { label: '시주', gz: ec.getTime() },
    { label: '일주', gz: ec.getDay() },
    { label: '월주', gz: ec.getMonth() },
    { label: '년주', gz: ec.getYear() },
  ];
  return raw.map((item) => {
    const stem = item.gz.slice(0, 1);
    const branch = item.gz.slice(1, 2);
    return {
      label: item.label,
      ganZhi: item.gz,
      stem,
      branch,
      stemElement: STEM_ELEMENT[stem] ?? '토',
      branchElement: BRANCH_ELEMENT[branch] ?? '토',
    };
  });
}

function getMutagenLabelForStar(starName: string, mutagenList: string[]): string | undefined {
  const idx = mutagenList.indexOf(starName);
  if (idx === -1) return undefined;
  return MUTAGEN_LABELS[idx];
}

export function computeZiWeiChart(input: ChartInput, settings: DosaphoneSettings): ZiWeiChartResult {
  // 1. Convert input date to Solar & Lunar via lunar-javascript
  let solar: ReturnType<typeof Solar.fromYmdHms>;
  if (input.calendarType === 'solar') {
    solar = Solar.fromYmdHms(input.year, input.month, input.day, input.hour, input.minute, 0);
  } else {
    const lunarMonth = input.isLeapMonth ? -Math.abs(input.month) : Math.abs(input.month);
    const lunar = Lunar.fromYmdHms(input.year, lunarMonth, input.day, input.hour, input.minute, 0);
    solar = lunar.getSolar();
  }

  const lunar = solar.getLunar();
  const solarDateStr = `${solar.getYear()}-${String(solar.getMonth()).padStart(2, '0')}-${String(solar.getDay()).padStart(2, '0')}`;
  const isLeapLunar = lunar.getMonth() < 0;
  const lunarDateStr = `${lunar.getYear()}-${Math.abs(lunar.getMonth())}-${lunar.getDay()}`;
  const saju = buildSajuPillars(solar);

  // 2. Apply Dosaphone settings to iztro global config
  astro.config({
    dayDivide: settings.yajasiSameDay ? 'current' : 'forward',
    ageDivide: settings.ageCountMethod === 'lunar_birthday' ? 'birthday' : 'normal',
  });

  const timeIndex = hourToTimeIndex(input.hour);
  const genderChar = input.gender === 'male' ? '男' : '女';

  const astrolabe =
    input.calendarType === 'solar'
      ? astro.bySolar(solarDateStr, timeIndex, genderChar, settings.leapMonthNextIfAfter15, 'ko-KR')
      : astro.byLunar(
          `${input.year}-${input.month}-${input.day}`,
          timeIndex,
          genderChar,
          input.isLeapMonth,
          settings.leapMonthNextIfAfter15,
          'ko-KR'
        );

  const targetDateStr = `${input.targetYear}-${String(input.targetMonth).padStart(2, '0')}-${String(input.targetDay).padStart(2, '0')}`;
  const horoscope = astrolabe.horoscope(targetDateStr);

  // Determine 음양남녀
  const yearStem = lunar.getYearGan();
  const isYangYear = ['甲', '丙', '戊', '庚', '壬'].includes(yearStem);
  const yinYangGender = `${isYangYear ? '양' : '음'}${input.gender === 'male' ? '남' : '녀'}`;

  // Determine decadal offset if Dosaphone setting #7 is parent_sibling
  const isForward = (isYangYear && input.gender === 'male') || (!isYangYear && input.gender === 'female');
  const decadalPalaceNamesRaw = horoscope.decadal.palaceNames;
  const yearlyPalaceNamesRaw = horoscope.yearly.palaceNames;
  const targetSolar = Solar.fromYmd(input.targetYear, input.targetMonth, input.targetDay);
  const targetLunar = targetSolar.getLunar();
  const targetLunarMonth = Math.abs(targetLunar.getMonth());

  // 유월 포국 기준 전환: 두군 기준(iztro 기본) vs 유년 명궁에서 음력월 순행
  const PALACE_ORDER: PalaceName[] = [
    '명궁', '부모궁', '복덕궁', '전택궁', '관록궁', '노복궁',
    '천이궁', '질액궁', '재백궁', '자녀궁', '부처궁', '형제궁',
  ];
  const monthlyPalaceNamesRaw =
    settings.monthlyMethod === 'dujun'
      ? horoscope.monthly.palaceNames
      : (() => {
          const yearlyMingIdx = yearlyPalaceNamesRaw.findIndex((n) => normalizePalaceName(n) === '명궁');
          const monthlyMingIdx = (yearlyMingIdx + (targetLunarMonth - 1)) % 12;
          return Array.from({ length: 12 }, (_, idx) => {
            const offset = (idx - monthlyMingIdx + 12) % 12;
            return PALACE_ORDER[offset];
          });
        })();

  // Compute current nominal age
  const currentAge = Math.max(1, targetLunar.getYear() - lunar.getYear() + 1);

  // Compute custom 화성·영성 branches per settings #5 and #6
  const huoLing = computeHuoLingBranches(
    lunar.getYearZhi(),
    timeIndex,
    settings.huoLingSiYouChou,
    settings.huoLingMoveByHour
  );

  // Compute active decadal index & mutagen (adjusting if decadalStart === 'parent_sibling')
  const decadalOffset = settings.decadalStart === 'ming' ? 0 : isForward ? 1 : 11;
  const shiftedDecadalIdx = (horoscope.decadal.index + decadalOffset) % 12;
  const activeDecadalPalace = astrolabe.palaces[shiftedDecadalIdx];
  const effectiveDecadalMutagen =
    settings.decadalStart === 'ming'
      ? horoscope.decadal.mutagen
      : MUTAGEN_BY_STEM[activeDecadalPalace?.heavenlyStem ?? ''] ?? horoscope.decadal.mutagen;

  const suiqianLabels = SUIQIAN_NAMES[settings.suiqianStyle];

  let mingPalaceIndex = 0;
  let bodyPalaceIndex = 0;

  const palaces: PalaceAnalysis[] = astrolabe.palaces.map((p, idx) => {
    const branch = p.earthlyBranch as Branch;
    const originName = normalizePalaceName(p.name);
    if (originName === '명궁') mingPalaceIndex = idx;
    if (p.isBodyPalace) bodyPalaceIndex = idx;

    // Optional Dosaphone #7 offset for decadal palace overlay & range
    const decIdx =
      settings.decadalStart === 'ming'
        ? idx
        : (idx + (isForward ? 11 : 1)) % 12;
    const decadalName = normalizePalaceName(decadalPalaceNamesRaw[decIdx]);
    const decadalRange = (astrolabe.palaces[decIdx]?.decadal.range as [number, number]) ?? (p.decadal.range as [number, number]);
    const yearlyName = normalizePalaceName(yearlyPalaceNamesRaw[idx]);
    const monthlyName = normalizePalaceName(monthlyPalaceNamesRaw[idx]);
    const dailyName = normalizePalaceName(horoscope.daily.palaceNames[idx]);

    // Collect stars in this palace (strip iztro's 화성/영성 and re-insert according to settings #5/#6)
    const filteredMinor: { name: string; type: 'minor'; mutagen?: string }[] = p.minorStars
      .filter((s) => s.name !== '화성' && s.name !== '영성')
      .map((s) => ({ name: s.name as string, type: 'minor' as const, mutagen: s.mutagen || undefined }));

    if (huoLing.huo === branch) {
      filteredMinor.push({ name: '화성', type: 'minor', mutagen: undefined });
    }
    if (huoLing.ling === branch) {
      filteredMinor.push({ name: '영성', type: 'minor', mutagen: undefined });
    }

    const rawStars: { name: string; infoKey?: string; type: 'major' | 'minor' | 'adjective'; mutagen?: string }[] = [
      ...p.majorStars.map((s) => ({ name: s.name, type: 'major' as const, mutagen: s.mutagen || undefined })),
      ...filteredMinor,
      ...p.adjectiveStars.map((s) => ({
        name: s.name === '천월' ? '천월(질병)' : s.name,
        infoKey: s.name === '천월' ? '천월_질병' : s.name,
        type: 'adjective' as const,
      })),
    ];

    const mutagenEvents: { scope: string; star: string; mutagen: string }[] = [];

    const enrichedStars: EnrichedStar[] = rawStars.map((s) => {
      const lookupName = s.infoKey ?? s.name;
      const brightness =
        s.type === 'adjective' && s.infoKey === '천월_질병'
          ? ''
          : getNampaBrightness(s.name, branch, settings.xingYaoStyle);
      const originMut = s.mutagen;
      const decMut = getMutagenLabelForStar(s.name, effectiveDecadalMutagen);
      const yearMut = getMutagenLabelForStar(s.name, horoscope.yearly.mutagen);
      const monthMut = getMutagenLabelForStar(s.name, horoscope.monthly.mutagen);
      const dayMut = getMutagenLabelForStar(s.name, horoscope.daily.mutagen);

      if (originMut) mutagenEvents.push({ scope: '원국', star: s.name, mutagen: originMut });
      if (decMut) mutagenEvents.push({ scope: '대한', star: s.name, mutagen: decMut });
      if (yearMut) mutagenEvents.push({ scope: '유년', star: s.name, mutagen: yearMut });
      if (monthMut) mutagenEvents.push({ scope: '유월', star: s.name, mutagen: monthMut });
      if (dayMut) mutagenEvents.push({ scope: '유일', star: s.name, mutagen: dayMut });

      const baseScore =
        s.type === 'adjective' && lookupName === '천월_질병'
          ? 0
          : getNampaStarScore(s.name, brightness);
      return {
        name: s.name,
        type: s.type,
        scope: 'origin',
        brightness,
        originMutagen: originMut,
        decadalMutagen: decMut,
        yearlyMutagen: yearMut,
        monthlyMutagen: monthMut,
        dailyMutagen: dayMut,
        score: baseScore,
      };
    });

    // Flow stars (유성) in this palace from decadal, yearly, monthly, daily
    const flowStars: { name: string; scope: 'decadal' | 'yearly' | 'monthly' | 'daily'; type: string }[] = [
      ...(horoscope.decadal.stars?.[idx] || []).map((st) => ({ name: st.name, scope: 'decadal' as const, type: st.type })),
      ...(horoscope.yearly.stars?.[idx] || []).map((st) => ({ name: st.name, scope: 'yearly' as const, type: st.type })),
      ...(horoscope.monthly.stars?.[idx] || []).map((st) => ({ name: st.name, scope: 'monthly' as const, type: st.type })),
      ...(horoscope.daily.stars?.[idx] || []).map((st) => ({ name: st.name, scope: 'daily' as const, type: st.type })),
    ];

    const originScore = enrichedStars.reduce(
      (acc, st) => acc + st.score + (st.originMutagen ? getMutagenScore(st.originMutagen) : 0),
      0
    );

    const dynamicMutagenScore = enrichedStars.reduce(
      (acc, st) =>
        acc +
        (st.decadalMutagen ? getMutagenScore(st.decadalMutagen) : 0) +
        (st.yearlyMutagen ? getMutagenScore(st.yearlyMutagen) : 0) +
        (st.monthlyMutagen ? getMutagenScore(st.monthlyMutagen) : 0),
      0
    );

    const flowModifier = flowStars.reduce((acc, fs) => {
      if (fs.type === 'soft' || fs.type === 'lucun' || fs.type === 'tianma') return acc + 1;
      if (fs.type === 'tough') return acc - 1;
      return acc;
    }, 0);

    const monthlyScore = originScore + dynamicMutagenScore + flowModifier;

    // Companion star alerts (부하 성요 연동)
    const starNamesInPalace = new Set(enrichedStars.map((s) => s.name));
    const companionAlerts: string[] = [];
    for (const st of enrichedStars) {
      const info = AUX_STAR_INFO[st.name];
      if (info?.companionOf) {
        const masterPresent = starNamesInPalace.has(info.companionOf);
        companionAlerts.push(
          masterPresent
            ? `${st.name}이(가) 주인 성요(${info.companionOf})와 동궁하여 속성이 강하게 발현됩니다.`
            : `${st.name}이(가) 단독으로 자리해(${info.companionOf} 부재) 보조 작용이 약화됩니다.`
        );
      }
    }

    // 73궁 cross meanings: when monthly/yearly/decadal palace lands on origin palace
    const palace73CrossMeanings: { source: string; meaning: string }[] = [];
    const originSubList = PALACES_73[originName] || [];
    const findCross = (targetPalace: PalaceName, label: string) => {
      const match = originSubList.find((item) => item.subPalace === targetPalace);
      if (match) {
        palace73CrossMeanings.push({
          source: `${label} ${targetPalace} × 원국 ${originName}`,
          meaning: match.meaning,
        });
      }
      const reverseMatch = (PALACES_73[targetPalace] || []).find((item) => item.subPalace === originName);
      if (reverseMatch && targetPalace !== originName) {
        palace73CrossMeanings.push({
          source: `${targetPalace} 관점의 ${originName}`,
          meaning: reverseMatch.meaning,
        });
      }
    };
    findCross(decadalName, '대한');
    findCross(yearlyName, '유년');
    findCross(monthlyName, '유월');

    // Layer summary bullets
    const majorDesc = enrichedStars
      .filter((s) => s.type === 'major')
      .map((s) => {
        const info = MAJOR_STAR_INFO[s.name];
        const bText = s.brightness ? `(${s.brightness})` : '';
        return info ? `${s.name}${bText}: ${info.image}` : `${s.name}${bText}`;
      });

    const auxDesc = enrichedStars
      .filter((s) => s.type !== 'major' && AUX_STAR_INFO[s.name])
      .map((s) => {
        const info = AUX_STAR_INFO[s.name];
        const bText = s.brightness ? `(${s.brightness})` : '';
        return `${s.name}${bText}: ${info.meaning}`;
      });

    const originRole = PALACE_PLAIN_ROLE[originName];
    const decadalRole = PALACE_PLAIN_ROLE[decadalName];
    const yearlyRole = PALACE_PLAIN_ROLE[yearlyName];
    const monthlyRole = PALACE_PLAIN_ROLE[monthlyName];
    const dailyRole = PALACE_PLAIN_ROLE[dailyName];

    const originTone =
      originScore >= 3
        ? '타고난 기반이 든든하고 긍정적인 힘이 강한 편입니다.'
        : originScore >= 0
          ? '무난하고 안정적인 기반 위에 상황에 따라 힘이 발휘됩니다.'
          : '예민하거나 부침이 있을 수 있어 보완과 관리가 필요한 자리입니다.';

    const originSummary: string[] = [
      `원국 ${originName}(${originRole})${p.isBodyPalace ? ` · ${BODY_PALACE_MEANING}` : ''} — 기본 점수 ${originScore >= 0 ? `+${originScore}` : originScore}점. ${originTone}`,
      ...(majorDesc.length > 0 ? majorDesc : ['주성이 없는 공궁(空宮)으로 맞은편 대궁의 주성 기운을 빌려와 함께 움직입니다.']),
      ...auxDesc.slice(0, 4),
    ];

    const decadalSummary: string[] = [
      `현재 대운(${decadalRange[0]}~${decadalRange[1]}세) 동안 내 '${originName}(${originRole})' 자리가 '${decadalName}(${decadalRole})' 무대로 쓰입니다.${
        originName === decadalName ? ' 본래 자리와 대운이 겹쳐 이 영역의 체감이 특히 큽니다.' : ''
      }`,
      ...enrichedStars
        .filter((s) => s.decadalMutagen)
        .map(
          (s) =>
            `대한 ${s.decadalMutagen}화(${s.name}) — 10년 흐름에서 '${MUTAGEN_PLAIN_DESC[s.decadalMutagen!] ?? ''}' 기운이 실립니다.`
        ),
      ...flowStars
        .filter((f) => f.scope === 'decadal')
        .map((f) => `대한 유성 ${f.name}이(가) 10년 운의 보조 작용을 더합니다.`),
    ];

    const yearlySummary: string[] = [
      `${input.targetYear}년 한 해 동안 '${originName}' 자리에 올해의 '${yearlyName}(${yearlyRole})' 운이 들어옵니다. 올해는 ${originRole}과(와) ${yearlyRole} 문제가 서로 연결되어 움직입니다.`,
      ...enrichedStars
        .filter((s) => s.yearlyMutagen)
        .map(
          (s) =>
            `유년 ${s.yearlyMutagen}화(${s.name}) — 올해 '${MUTAGEN_PLAIN_DESC[s.yearlyMutagen!] ?? ''}' 사건이 두드러집니다.`
        ),
      ...flowStars
        .filter((f) => f.scope === 'yearly')
        .map((f) => `유년 유성 ${f.name}이(가) 올해 이 궁의 분위기를 자극합니다.`),
    ];

    const monthlySummary: string[] = [
      `${input.targetYear}년 ${input.targetMonth}월(이달)에는 '${originName}' 자리에 '${monthlyName}(${monthlyRole})' 흐름이 겹칩니다.`,
      ...palace73CrossMeanings
        .filter((c) => c.source.includes('유월') || c.source.includes(monthlyName))
        .map((c) => `이달의 핵심 키워드 [${c.source}]: '${c.meaning}' 쪽으로 체감이 큽니다.`),
      ...enrichedStars
        .filter((s) => s.monthlyMutagen)
        .map(
          (s) =>
            `유월 ${s.monthlyMutagen}화(${s.name}) — 이번 달 '${MUTAGEN_PLAIN_DESC[s.monthlyMutagen!] ?? ''}' 일이 직접적으로 나타납니다.`
        ),
      ...flowStars
        .filter((f) => f.scope === 'monthly')
        .map((f) => `이달 유성 ${f.name}이(가) 들어와 월운의 세부 변화를 만듭니다.`),
    ];

    const dailySummary: string[] = [
      `${input.targetYear}년 ${input.targetMonth}월 ${input.targetDay}일(오늘)에는 '${dailyName}(${dailyRole})' 기운이 '${originName}' 자리를 스쳐 지나갑니다. 오늘은 ${dailyRole} 관련 작은 일이나 연락·기분 변화로 가볍게 체감되기 쉽습니다.`,
      ...enrichedStars
        .filter((s) => s.dailyMutagen)
        .map(
          (s) =>
            `유일 ${s.dailyMutagen}화(${s.name}) — 오늘 하루 '${MUTAGEN_PLAIN_DESC[s.dailyMutagen!] ?? ''}' 포인트가 반짝 작동합니다.`
        ),
      ...flowStars
        .filter((f) => f.scope === 'daily')
        .map((f) => `오늘 유성 ${f.name}이(가) 단기적인 일진 기운으로 들어옵니다.`),
    ];

    return {
      index: idx,
      branch,
      heavenlyStem: p.heavenlyStem,
      originName,
      decadalName,
      yearlyName,
      monthlyName,
      dailyName,
      isBodyPalace: p.isBodyPalace,
      isInnerPalace: INNER_PALACES.includes(originName),
      decadalRange,
      ages: p.ages,
      suiqianName: suiqianLabels[idx % 12],
      changsheng12: p.changsheng12,
      stars: enrichedStars,
      flowStars,
      originScore,
      monthlyScore,
      sanFangScore: monthlyScore,
      borrowedMajorStars: [],
      mutagenEvents,
      layerSummary: {
        origin: originSummary,
        decadal: decadalSummary,
        yearly: yearlySummary,
        monthly: monthlySummary,
        daily: dailySummary,
      },
      companionAlerts,
      palace73CrossMeanings,
    };
  });

  // Second pass: compute 차성안궁 (borrowed major stars for empty palaces) & 삼방사정 합산 점수
  for (let i = 0; i < palaces.length; i++) {
    const p = palaces[i];
    const sf = getSanFangSiZheng(i);
    p.sanFangScore =
      palaces[sf.self].monthlyScore +
      palaces[sf.opposite].monthlyScore +
      palaces[sf.trines[0]].monthlyScore +
      palaces[sf.trines[1]].monthlyScore;

    const hasMajor = p.stars.some((s) => s.type === 'major');
    if (!hasMajor) {
      const oppositePalace = palaces[sf.opposite];
      const borrowed = oppositePalace.stars.filter((s) => s.type === 'major');
      p.borrowedMajorStars = borrowed;
      if (borrowed.length > 0) {
        const names = borrowed.map((b) => `${b.name}${b.brightness ? `(${b.brightness})` : ''}`).join(', ');
        p.layerSummary.origin.splice(
          1,
          1,
          `공궁(空宮) — 대궁(${oppositePalace.originName})에서 [${names}] 주성을 차성안궁하여 참고합니다.`
        );
      }
    }
  }

  return {
    solarDateStr,
    lunarDateStr,
    isLeapLunar,
    saju,
    fiveElementsClass: astrolabe.fiveElementsClass,
    soulStar: astrolabe.soul,
    bodyStar: astrolabe.body,
    yinYangGender,
    currentAge,
    decadalInfo: {
      range: (activeDecadalPalace?.decadal.range as [number, number]) ?? [0, 0],
      stem: activeDecadalPalace?.heavenlyStem ?? horoscope.decadal.heavenlyStem,
      branch: activeDecadalPalace?.earthlyBranch ?? horoscope.decadal.earthlyBranch,
    },
    yearlyInfo: {
      stem: horoscope.yearly.heavenlyStem,
      branch: horoscope.yearly.earthlyBranch,
    },
    monthlyInfo: {
      stem: horoscope.monthly.heavenlyStem,
      branch: horoscope.monthly.earthlyBranch,
    },
    dailyInfo: {
      stem: horoscope.daily.heavenlyStem,
      branch: horoscope.daily.earthlyBranch,
    },
    palaces,
    mingPalaceIndex,
    bodyPalaceIndex,
  };
}

// Compute 삼방사정 (self, opposite, trine1, trine2) for a given palace index (0..11)
export function getSanFangSiZheng(index: number): {
  self: number;
  opposite: number;
  trines: [number, number];
} {
  return {
    self: index,
    opposite: (index + 6) % 12,
    trines: [(index + 4) % 12, (index + 8) % 12],
  };
}
