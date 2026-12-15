export type BrightnessLevel = '묘' | '왕' | '지' | '평' | '한' | '함' | '';

export type Branch = '자' | '축' | '인' | '묘' | '진' | '사' | '오' | '미' | '신' | '유' | '술' | '해';

export const BRANCHES: Branch[] = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];

export type PalaceName =
  | '명궁'
  | '부모궁'
  | '복덕궁'
  | '전택궁'
  | '관록궁'
  | '노복궁'
  | '천이궁'
  | '질액궁'
  | '재백궁'
  | '자녀궁'
  | '부처궁'
  | '형제궁';

// Normalize iztro ko-KR palace names (e.g., "명궁", "부모", "복덕"...) to standard 3-char PalaceName
export function normalizePalaceName(raw: string): PalaceName {
  if (raw.endsWith('궁')) return raw as PalaceName;
  return `${raw}궁` as PalaceName;
}

export interface DosaphoneSettings {
  yajasiSameDay: boolean; // 1. true: 입력된 음력날짜 그대로, false: 다음날짜 변환
  leapMonthNextIfAfter15: boolean; // 2. true: 윤월 16일 이상은 다음달, false: 해당월
  brightnessAsText: boolean; // 3. true: 글자(묘왕지평한함), false: 기호(◎/○/△/×)
  xingYaoStyle: 'chinese' | 'korean'; // 4. 천형/천요 묘왕지평한함: 중국식 vs 한국식
  huoLingSiYouChou: 'mao_xu' | 'xu_mao'; // 5. 사유축년 화성 묘·영성 술 vs 화성 술·영성 묘
  huoLingMoveByHour: boolean; // 6. 기궁에서 생시까지 이동 vs 고정
  decadalStart: 'ming' | 'parent_sibling'; // 7. 명궁 순역행 vs 부모/형제궁 순역행
  ageCountMethod: 'lunar_new_year' | 'lunar_birthday'; // 8. 음력 1월 1일 나이증가 vs 음력생일 증가
  suiqianStyle: 'taese_taeyang' | 'taese_hoegi'; // 9. 세전 12신 이름선택
  highlightInnerOuterPalace: boolean; // 10. 내궁/외궁 바탕색 구분 여부
  monthlyMethod: 'dujun' | 'lunar_month_one'; // 11. 유월(이달) 포국 기준: 두군 기준 vs 유년 정월(음력1월) 순행
}

export const DEFAULT_DOSAPHONE_SETTINGS: DosaphoneSettings = {
  yajasiSameDay: true,
  leapMonthNextIfAfter15: true,
  brightnessAsText: true,
  xingYaoStyle: 'chinese',
  huoLingSiYouChou: 'mao_xu',
  huoLingMoveByHour: true,
  decadalStart: 'ming',
  ageCountMethod: 'lunar_new_year',
  suiqianStyle: 'taese_taeyang',
  highlightInnerOuterPalace: false,
  monthlyMethod: 'dujun',
};

export const SUIQIAN_NAMES: Record<DosaphoneSettings['suiqianStyle'], string[]> = {
  taese_taeyang: ['태세', '태양', '상문', '태음', '관부', '사부', '세파', '용덕', '백호', '복덕', '조객', '병부'],
  taese_hoegi: ['태세', '회기', '상문', '관색', '관부', '소모', '세파', '용덕', '백호', '천덕', '조객', '병부'],
};

// 내궁(육내궁): 명궁, 재백궁, 관록궁, 전택궁, 복덕궁, 질액궁 / 외궁(육외궁): 형제궁, 부처궁, 자녀궁, 천이궁, 노복궁, 부모궁
export const INNER_PALACES: PalaceName[] = ['명궁', '재백궁', '관록궁', '전택궁', '복덕궁', '질액궁'];

// 자미두수 특강.md & 자미두수 묘왕지평한함 도표.pdf 기준 (자~해 순)
export const BRIGHTNESS_TABLE: Record<string, BrightnessLevel[]> = {
  자미: ['평', '묘', '묘', '왕', '함', '왕', '묘', '묘', '왕', '평', '한', '왕'],
  천기: ['묘', '함', '왕', '왕', '묘', '평', '묘', '함', '평', '왕', '묘', '평'],
  태양: ['함', '함', '왕', '묘', '왕', '왕', '묘', '평', '한', '한', '함', '함'],
  무곡: ['왕', '묘', '한', '함', '묘', '평', '왕', '묘', '평', '왕', '묘', '평'],
  천동: ['왕', '함', '한', '묘', '평', '묘', '함', '함', '왕', '평', '평', '묘'],
  염정: ['평', '왕', '묘', '한', '왕', '함', '평', '묘', '묘', '평', '왕', '함'],
  천부: ['묘', '묘', '묘', '평', '묘', '평', '왕', '묘', '평', '함', '묘', '왕'],
  태음: ['묘', '묘', '한', '함', '한', '함', '함', '평', '평', '왕', '왕', '묘'],
  탐랑: ['왕', '묘', '평', '평', '묘', '함', '왕', '묘', '평', '평', '묘', '함'],
  거문: ['왕', '왕', '묘', '묘', '평', '평', '왕', '함', '묘', '묘', '왕', '왕'],
  천상: ['묘', '묘', '묘', '함', '왕', '평', '왕', '한', '묘', '함', '한', '평'],
  천량: ['묘', '왕', '묘', '묘', '왕', '함', '묘', '왕', '함', '지', '왕', '함'],
  칠살: ['왕', '묘', '묘', '함', '왕', '평', '왕', '왕', '묘', '한', '묘', '평'],
  파군: ['묘', '왕', '함', '왕', '왕', '한', '묘', '묘', '함', '함', '왕', '평'],
  천괴: ['왕', '왕', '', '묘', '', '', '묘', '', '', '', '', '왕'],
  천월: ['', '', '왕', '', '', '왕', '', '왕', '묘', '묘', '', ''],
  좌보: ['왕', '묘', '묘', '함', '묘', '평', '왕', '묘', '평', '함', '묘', '한'],
  우필: ['묘', '묘', '왕', '함', '묘', '평', '왕', '왕', '한', '함', '묘', '평'],
  문창: ['왕', '묘', '함', '평', '왕', '묘', '함', '평', '왕', '묘', '함', '왕'],
  문곡: ['묘', '묘', '평', '왕', '묘', '묘', '함', '왕', '평', '묘', '함', '왕'],
  록존: ['왕', '', '묘', '왕', '', '묘', '왕', '', '묘', '왕', '', '묘'],
  녹존: ['왕', '', '묘', '왕', '', '묘', '왕', '', '묘', '왕', '', '묘'],
  천마: ['', '', '왕', '', '', '평', '', '', '왕', '', '', '평'],
  경양: ['함', '묘', '', '함', '묘', '', '평', '묘', '', '함', '묘', ''],
  타라: ['', '묘', '함', '', '묘', '함', '', '묘', '함', '', '묘', '함'],
  화성: ['평', '왕', '묘', '평', '한', '왕', '묘', '한', '함', '함', '묘', '평'],
  령성: ['함', '함', '묘', '묘', '왕', '왕', '묘', '왕', '왕', '함', '묘', '묘'],
  영성: ['함', '함', '묘', '묘', '왕', '왕', '묘', '왕', '왕', '함', '묘', '묘'],
  지공: ['평', '함', '함', '평', '함', '묘', '묘', '평', '묘', '묘', '함', '함'],
  지겁: ['함', '함', '평', '평', '함', '한', '묘', '평', '묘', '평', '평', '왕'],
  홍란: ['묘', '함', '왕', '묘', '함', '왕', '왕', '함', '묘', '왕', '함', '묘'],
  천희: ['왕', '함', '묘', '왕', '함', '묘', '묘', '함', '왕', '묘', '함', '왕'],
  천형: ['평', '함', '묘', '묘', '평', '함', '평', '함', '함', '묘', '묘', '함'],
  천요: ['함', '평', '왕', '묘', '함', '평', '평', '왕', '한', '묘', '묘', '함'],
};

// 한국식 천형/천요 보정 (자미두수 특강.md 설정 4 참고)
export const KOREAN_XING_YAO_BRIGHTNESS: Record<string, BrightnessLevel[]> = {
  천형: ['평', '함', '묘', '묘', '평', '함', '평', '함', '함', '왕', '묘', '함'],
  천요: ['함', '평', '왕', '묘', '함', '평', '평', '왕', '함', '묘', '묘', '함'],
};

export function getNampaBrightness(
  starName: string,
  branch: Branch,
  xingYaoStyle: 'chinese' | 'korean' = 'chinese'
): BrightnessLevel {
  const idx = BRANCHES.indexOf(branch);
  if (idx === -1) return '';
  if (xingYaoStyle === 'korean' && KOREAN_XING_YAO_BRIGHTNESS[starName]) {
    return KOREAN_XING_YAO_BRIGHTNESS[starName][idx];
  }
  const row = BRIGHTNESS_TABLE[starName];
  if (!row) return '';
  return row[idx];
}

export function formatBrightness(level: BrightnessLevel, asText: boolean): string {
  if (!level) return '';
  if (asText) return level;
  if (level === '묘' || level === '왕') return '◎';
  if (level === '지' || level === '평') return '○';
  return '×';
}

export type StarCategory = 'major' | 'auspicious' | 'malefic' | 'romance' | 'adjective';

export const MAJOR_STARS_SET = new Set([
  '자미', '천기', '태양', '무곡', '천동', '염정', '천부', '태음', '탐랑', '거문', '천상', '천량', '칠살', '파군',
]);
export const AUSPICIOUS_STARS_SET = new Set(['천괴', '천월', '좌보', '우필', '문창', '문곡', '록존', '녹존', '천마']);
export const MALEFIC_STARS_SET = new Set(['화성', '령성', '영성', '경양', '타라', '지공', '지겁', '천형', '천요']);
export const ROMANCE_STARS_SET = new Set(['홍란', '천희']);

// 자미두수 특강.md 기준 길흉 점수 계산 (14주성+란희 / 길성 보조성 / 살성)
export function getNampaStarScore(starName: string, brightness: BrightnessLevel): number {
  const isPositiveTier = brightness === '묘' || brightness === '왕';
  const isNegativeTier = brightness === '한' || brightness === '함'; // 리함
  // 평, 지, 빈칸은 보통(평)
  if (MAJOR_STARS_SET.has(starName) || ROMANCE_STARS_SET.has(starName)) {
    if (isPositiveTier) return 1;
    if (isNegativeTier) return -1;
    return 0;
  }
  if (AUSPICIOUS_STARS_SET.has(starName)) {
    if (isPositiveTier) return 2;
    if (isNegativeTier) return 0;
    return 1;
  }
  if (MALEFIC_STARS_SET.has(starName)) {
    if (isPositiveTier) return 0;
    if (isNegativeTier) return -2;
    return -1;
  }
  return 0;
}

export function getMutagenScore(mutagen: string): number {
  if (mutagen === '록' || mutagen === '화록') return 1;
  if (mutagen === '기' || mutagen === '화기') return -1;
  return 0; // 권, 과는 0 (보통)
}

export interface MajorStarInfo {
  name: string;
  image: string;
  tags: string[];
}

export const MAJOR_STAR_INFO: Record<string, MajorStarInfo> = {
  자미: { name: '자미성', image: '왕족이나 귀족으로 온화하고 부드럽지만 우유부단하고 세상물정을 잘 모르는 온실 속의 화초 같은 이미지', tags: ['하이클래스', '자아 약함'] },
  천기: { name: '천기성', image: '날카롭고 분석적이지만 완벽주의자에 이상주의자인 면도 같이 있는 이미지', tags: ['참모·분석'] },
  태양: { name: '태양성', image: '공익을 위하며 세상을 비추지만 그로 인해 구설시비도 함께 받으며 베풀지만 손해보는 이미지', tags: ['하이클래스', '자아 강함'] },
  무곡: { name: '무곡성', image: '재벌 2세 본부장님으로 타고난 환경에 추진력과 결단력이 있지만 이성관계는 서투른 이미지', tags: ['재벌가', '자아 강함'] },
  천동: { name: '천동성', image: '철학자면서 예술가이고 다른 사람들과 어울려 함께 이상을 향해 나아가게 하지만 심약하고 게으른 이미지', tags: ['자아 약함', '예술·철학'] },
  염정: { name: '염정성', image: '감정적이며 즉흥적이고 본능적으로 모든 것을 표출하며 극단적인 완벽주의자로 주위를 억압하는 이미지', tags: ['악역', '자아 강함'] },
  천부: { name: '천부성', image: '재벌가에서 태어난 금지옥엽이지만 지혜롭고 차분하며 온순하고 자비심이 넘치지만 고지식한 이미지', tags: ['재벌가', '자아 약함'] },
  태음: { name: '태음성', image: '재벌가에 태어났지만 정신·예술·직관 등에 심취한 부잣집 뉴에이저 같은 이미지', tags: ['재벌가', '자아 약함'] },
  탐랑: { name: '탐랑성', image: '물욕·성욕·정욕의 화신으로 원하는 것은 수단과 방법을 가리지 않고 얻으려 하는 재능이 많은 술사 이미지', tags: ['악역', '자아 강함'] },
  거문: { name: '거문성', image: '회의주의자이고 비관론자이며 시비·구설·경쟁·논쟁을 즐기는 사상가 이미지', tags: ['악역', '자아 강함'] },
  천상: { name: '천상성', image: '학식과 명예를 가지고 자신의 분야에서 어려서부터 두각을 보이는 천재적인 학자·교수 이미지', tags: ['하이클래스', '자아 강/약 양면'] },
  천량: { name: '천량성', image: '잡초처럼 무수한 장애를 견디고 이겨내서 마침내 스스로의 힘으로 성공을 쟁취하는 시원시원한 이미지', tags: ['극복·성취'] },
  칠살: { name: '칠살성', image: '카리스마가 넘치고 주위를 장악하고 활발하게 활동하지만 스스로를 고갈시키고 주위를 힘들게 하는 이미지', tags: ['자아 강함', '카리스마'] },
  파군: { name: '파군성', image: '새로운 것을 추구하며 기존의 것을 파괴하는 편벽하고 기이한 천재의 광기 이미지', tags: ['악역', '자아 강함'] },
};

export interface AuxStarInfo {
  name: string;
  polarity?: '양(正)' | '음(奇)';
  category: '보좌길성' | '살성' | '도화성' | '길한잡성' | '도화잡성' | '흉한잡성';
  meaning: string;
  companionOf?: string; // 부하 관계인 주보좌/살성
}

export const AUX_STAR_INFO: Record<string, AuxStarInfo> = {
  천괴: { name: '천괴', polarity: '양(正)', category: '보좌길성', meaning: '손윗사람·시스템이 나를 바르고 정식으로 도와줌' },
  천월: { name: '천월', polarity: '음(奇)', category: '보좌길성', meaning: '손윗사람이 기이하거나 편법·도화적 인연으로 도와줌' },
  좌보: { name: '좌보', polarity: '양(正)', category: '보좌길성', meaning: '나와 같은 레벨(동년배·동료)에서 정식으로 도움을 받음' },
  우필: { name: '우필', polarity: '음(奇)', category: '보좌길성', meaning: '동년배가 기이하거나 사적인 도움·이성친구 인연으로 도와줌' },
  문창: { name: '문창', polarity: '양(正)', category: '보좌길성', meaning: '정식 학위, 졸업장, 공식 자격 스펙' },
  문곡: { name: '문곡', polarity: '음(奇)', category: '보좌길성', meaning: '타로·노래 등 비정규적이지만 인기를 얻을 수 있는 기술·재능' },
  록존: { name: '록존', polarity: '양(正)', category: '보좌길성', meaning: '돈, 고정적인 큰 월급·자산 자체' },
  녹존: { name: '록존', polarity: '양(正)', category: '보좌길성', meaning: '돈, 고정적인 큰 월급·자산 자체' },
  천마: { name: '천마', polarity: '음(奇)', category: '보좌길성', meaning: '역마, 이동·변동·수익을 위해 움직이는 활동' },

  화성: { name: '화성', polarity: '양(正)', category: '살성', meaning: '외부로 표출되는 망상, 충동·망상으로 타인을 괴롭힘' },
  령성: { name: '영성', polarity: '음(奇)', category: '살성', meaning: '내부로 수렴하는 망상, 스스로를 괴롭히는 내면의 압박' },
  영성: { name: '영성', polarity: '음(奇)', category: '살성', meaning: '내부로 수렴하는 망상, 스스로를 괴롭히는 내면의 압박' },
  경양: { name: '경양', polarity: '양(正)', category: '살성', meaning: '외부세계에서의 다툼, 내가 아는 적이 공격해 오는 정면 충돌' },
  타라: { name: '타라', polarity: '음(奇)', category: '살성', meaning: '내부세계에서의 다툼, 모르고 있다가 뒤통수 맞는 지연·암투' },
  지공: { name: '지공', polarity: '양(正)', category: '살성', meaning: '손실, 내가 스스로 잃어버리거나 헛수고하는 것' },
  지겁: { name: '지겁', polarity: '음(奇)', category: '살성', meaning: '손실, 타인에 의해 빼앗기거나 잃어버리는 것' },
  천형: { name: '천형', polarity: '양(正)', category: '살성', meaning: '구속, 외부적으로 규율·법·계약 등에 구속되는 것' },
  천요: { name: '천요', polarity: '음(奇)', category: '살성', meaning: '구속, 내 마음이 유혹되어 집착으로 묶이는 것(도화성 포함)' },

  홍란: { name: '홍란', polarity: '양(正)', category: '도화성', meaning: '연애, 정서적 설렘과 인연' },
  천희: { name: '천희', polarity: '음(奇)', category: '도화성', meaning: '성적 매력, 육체적 끌림 및 경사' },

  // 길한 잡성 (부하 성요)
  태보: { name: '태보', category: '길한잡성', meaning: '좌보의 속성을 화려하게 장식함 (좌보와 만날 때 발현)', companionOf: '좌보' },
  봉고: { name: '봉고', category: '길한잡성', meaning: '우필의 속성을 화려하게 장식함 (우필과 만날 때 발현)', companionOf: '우필' },
  삼태: { name: '삼태', category: '길한잡성', meaning: '천괴의 보조 성요로 격과 품위를 더함', companionOf: '천괴' },
  팔좌: { name: '팔좌', category: '길한잡성', meaning: '천월의 보조 성요로 지원을 화려하게 드러냄', companionOf: '천월' },
  은광: { name: '은광', category: '길한잡성', meaning: '문창의 보조 성요로 학업·명예의 빛을 더함', companionOf: '문창' },
  천귀: { name: '천귀', category: '길한잡성', meaning: '문곡의 보조 성요로 재능과 인덕을 더함', companionOf: '문곡' },
  용지: { name: '용지', category: '길한잡성', meaning: '록존의 보조 성요로 품격 있는 성취를 장식함', companionOf: '록존' },
  봉각: { name: '봉각', category: '길한잡성', meaning: '천마의 보조 성요로 이동·변동의 품격을 높임', companionOf: '천마' },
  천복: { name: '천복', category: '길한잡성', meaning: '타고난 복록과 순조로움' },
  천재: { name: '천재', category: '길한잡성', meaning: '타고난 재능과 기량' },
  천주: { name: '천주', category: '길한잡성', meaning: '식록, 먹을 복과 의식주의 여유' },

  // 도화계 잡성
  목욕: { name: '목욕', category: '도화잡성', meaning: '정상적인 관계에서의 섹스, 천요·천희 속성 강화' },
  함지: { name: '함지', category: '도화잡성', meaning: '무엇엔가 깊이 빠짐 (원나잇·불륜·도박·중독성 취미)' },
  대모: { name: '대모', category: '도화잡성', meaning: '크게 소모함, 주로 섹스/쾌락으로 발생하는 큰 사건사고·패가망신' },

  // 흉한 잡성
  천허: { name: '천허', category: '흉한잡성', meaning: '지공의 부하, 허망함과 공허함', companionOf: '지공' },
  천곡: { name: '천곡', category: '흉한잡성', meaning: '지겁의 부하, 슬픔과 곡할 일', companionOf: '지겁' },
  음살: { name: '음살', category: '흉한잡성', meaning: '화영의 부하, 숨은 살기·보이지 않는 압박', companionOf: '화성' },
  겁살: { name: '겁살', category: '흉한잡성', meaning: '화영의 부하, 드러난 살기·외부 충격', companionOf: '영성' },
  비렴: { name: '비렴', category: '흉한잡성', meaning: '경양과 짝, 주로 돌발 사고·구설', companionOf: '경양' },
  파쇄: { name: '파쇄', category: '흉한잡성', meaning: '타라와 짝, 주로 깨어짐·어그러짐', companionOf: '타라' },
  천사: { name: '천사', category: '흉한잡성', meaning: '천형성의 부하, 구속·시련', companionOf: '천형' },
  화개: { name: '화개', category: '흉한잡성', meaning: '천요성의 부하, 고독·종교·예술적 집착', companionOf: '천요' },
  천월_질병: { name: '천월(질병)', category: '흉한잡성', meaning: '질병과 건강상의 주의' },
};

export interface SubPalaceEntry {
  subPalace: PalaceName;
  meaning: string;
}

// 남파 자미두수 73궁 (자미두수 특강.md & 남파 자미 73궁.pdf)
export const PALACES_73: Record<PalaceName, SubPalaceEntry[]> = {
  명궁: [
    { subPalace: '명궁', meaning: '성격' },
    { subPalace: '부모궁', meaning: '선천적 기질' },
    { subPalace: '형제궁', meaning: '후천적 기질' },
    { subPalace: '재백궁', meaning: '생명력' },
    { subPalace: '관록궁', meaning: '지능' },
    { subPalace: '천이궁', meaning: '페르조나' },
  ],
  형제궁: [
    { subPalace: '형제궁', meaning: '조력' },
    { subPalace: '명궁', meaning: '자신의 노력' },
    { subPalace: '부처궁', meaning: '이성의 조력' },
    { subPalace: '질액궁', meaning: '악업' },
    { subPalace: '전택궁', meaning: '환경과 상황적인 행운' },
    { subPalace: '노복궁', meaning: '동성의 조력' },
  ],
  부처궁: [
    { subPalace: '부처궁', meaning: '이성운' },
    { subPalace: '형제궁', meaning: '친구 같은 연애' },
    { subPalace: '자녀궁', meaning: '성적인 연애' },
    { subPalace: '천이궁', meaning: '실질적인 사랑' },
    { subPalace: '복덕궁', meaning: '이상적인 사랑' },
    { subPalace: '관록궁', meaning: '결혼' },
  ],
  자녀궁: [
    { subPalace: '자녀궁', meaning: '자손인연' },
    { subPalace: '재백궁', meaning: '비용' },
    { subPalace: '부처궁', meaning: '생물학적인 자손인연' },
    { subPalace: '부모궁', meaning: '유산' },
    { subPalace: '노복궁', meaning: '효도' },
    { subPalace: '전택궁', meaning: '양육환경' },
  ],
  재백궁: [
    { subPalace: '재백궁', meaning: '금전운' },
    { subPalace: '자녀궁', meaning: '금전의 생산' },
    { subPalace: '질액궁', meaning: '금전의 손실' },
    { subPalace: '명궁', meaning: '사적인 수익' },
    { subPalace: '관록궁', meaning: '공적인 수익' },
    { subPalace: '복덕궁', meaning: '금전적 만족도' },
  ],
  질액궁: [
    { subPalace: '질액궁', meaning: '육체' },
    { subPalace: '재백궁', meaning: '생명력' },
    { subPalace: '천이궁', meaning: '활동력' },
    { subPalace: '전택궁', meaning: '지구력, 정력' },
    { subPalace: '형제궁', meaning: '건강' },
    { subPalace: '부모궁', meaning: '용모' },
  ],
  천이궁: [
    { subPalace: '천이궁', meaning: '외부 이미지' },
    { subPalace: '질액궁', meaning: '외부 이미지의 긍정성과 부정성' },
    { subPalace: '노복궁', meaning: '동성에게 보여지는 외부 이미지' },
    { subPalace: '복덕궁', meaning: '외부 이미지의 만족도' },
    { subPalace: '부처궁', meaning: '이성에게 보여지는 외부 이미지' },
    { subPalace: '명궁', meaning: '자신에게 비추어지는 외부 이미지' },
  ],
  노복궁: [
    { subPalace: '노복궁', meaning: '인간관계' },
    { subPalace: '관록궁', meaning: '직장' },
    { subPalace: '천이궁', meaning: '여가' },
    { subPalace: '부모궁', meaning: '손윗사람과의 관계' },
    { subPalace: '자녀궁', meaning: '손아랫사람과의 관계' },
    { subPalace: '형제궁', meaning: '동년배와의 관계' },
  ],
  관록궁: [
    { subPalace: '관록궁', meaning: '커리어' },
    { subPalace: '노복궁', meaning: '직원, 부하직원, 직장동료' },
    { subPalace: '전택궁', meaning: '회사, 상사' },
    { subPalace: '명궁', meaning: '자영업' },
    { subPalace: '재백궁', meaning: '캐쉬플로우' },
    { subPalace: '부처궁', meaning: '직업유지' },
  ],
  전택궁: [
    { subPalace: '전택궁', meaning: '환경 및 부동산' },
    { subPalace: '복덕궁', meaning: '정신적인 환경' },
    { subPalace: '관록궁', meaning: '물질적인 환경' },
    { subPalace: '질액궁', meaning: '건강적인 환경' },
    { subPalace: '형제궁', meaning: '사회적인 환경' },
    { subPalace: '자녀궁', meaning: '성적인 환경' },
  ],
  복덕궁: [
    { subPalace: '복덕궁', meaning: '영혼' },
    { subPalace: '부모궁', meaning: '행운' },
    { subPalace: '전택궁', meaning: '머무름의 즐거움' },
    { subPalace: '부처궁', meaning: '성적인 쾌락' },
    { subPalace: '천이궁', meaning: '움직임의 즐거움' },
    { subPalace: '재백궁', meaning: '즐거움의 비용' },
  ],
  부모궁: [
    { subPalace: '부모궁', meaning: '유산과 염려' },
    { subPalace: '명궁', meaning: '물질적인 유산' },
    { subPalace: '복덕궁', meaning: '정신적인 유산' },
    { subPalace: '노복궁', meaning: '사회성에 대한 염려' },
    { subPalace: '자녀궁', meaning: '번식에 대한 염려' },
    { subPalace: '질액궁', meaning: '건강에 대한 염려' },
  ],
};

export const BODY_PALACE_MEANING = '신궁 · 인생의 목적(업)';

export interface DivinationTopic {
  id: string;
  label: string;
  keyPalaces: PalaceName[];
  palaceMeanings: Record<PalaceName, string>;
  note?: string;
}

export const DIVINATION_TOPICS: DivinationTopic[] = [
  {
    id: 'marriage_male',
    label: '결혼 (남성 내담자)',
    keyPalaces: ['명궁', '부처궁', '복덕궁', '관록궁'],
    note: '문점시간으로 포국하며, 신랑·신부의 태세 궁과 신궁(속궁합)을 함께 봅니다.',
    palaceMeanings: {
      명궁: '상대 여성',
      자녀궁: '상대 여성의 혼전 이성 관계',
      천이궁: '상대 여성의 사회성',
      복덕궁: '결혼 후의 만족도',
      관록궁: '결혼 후 부인의 사회적 평판',
      형제궁: '상대 여성의 교우관계',
      재백궁: '상대 여성의 재산 (부동산 제외)',
      질액궁: '상대 여성에 대한 소문',
      노복궁: '결혼 후 여성의 성격',
      전택궁: '상대 여성의 부동산',
      부처궁: '남성 내담자에 대한 상대 여성의 태도',
      부모궁: '장인과 장모의 성향',
    },
  },
  {
    id: 'marriage_female',
    label: '결혼 (여성 내담자)',
    keyPalaces: ['명궁', '부처궁', '복덕궁', '관록궁'],
    note: '문점시간으로 포국하며, 신궁은 속궁합을 의미합니다.',
    palaceMeanings: {
      명궁: '상대 남성',
      자녀궁: '상대 남성의 혼전 이성 관계',
      천이궁: '상대 남성의 사회성',
      복덕궁: '결혼 후의 만족도',
      관록궁: '결혼 후 남편의 사회적 성공과 출세',
      형제궁: '상대 남성의 교우관계',
      재백궁: '상대 남성의 재산 (부동산 제외)',
      질액궁: '상대 남성의 숨겨진 기벽',
      노복궁: '결혼 후 남성의 성격',
      전택궁: '상대 남성의 부동산',
      부처궁: '결혼 후 여성 내담자에 대한 상대 남성의 태도',
      부모궁: '시부모님의 성향',
    },
  },
  {
    id: 'wealth',
    label: '재물·투자·창업',
    keyPalaces: ['재백궁', '복덕궁', '명궁'],
    note: '재백궁(최종 결론)과 대궁인 복덕궁(득재 후 상황)을 핵심으로 봅니다.',
    palaceMeanings: {
      명궁: '자신의 현재 상황',
      형제궁: '동업자나 친구',
      부처궁: '아내나 애인',
      자녀궁: '숨겨둔 정부',
      재백궁: '최종 결론',
      질액궁: '불의의 사고',
      천이궁: '은행·금융기관',
      노복궁: '사기꾼·경계할 인물',
      관록궁: '행정기관',
      전택궁: '담보',
      복덕궁: '득재 후의 상황',
      부모궁: '도움을 주는 사람들',
    },
  },
  {
    id: 'lawsuit',
    label: '소송·분쟁',
    keyPalaces: ['관록궁', '명궁', '천이궁'],
    palaceMeanings: {
      명궁: '원고 (나)',
      천이궁: '피고 (상대방)',
      부모궁: '판사·재판부',
      관록궁: '소송의 결과',
      질액궁: '증거·핵심 쟁점',
      재백궁: '소송 비용·배상금',
      형제궁: '변호사·조력자',
      부처궁: '합의 가능성',
      자녀궁: '파생 문제',
      노복궁: '증인·참고인',
      전택궁: '재판 환경·관할',
      복덕궁: '소송 이후 심리·만족도',
    },
  },
  {
    id: 'exam',
    label: '시험·합격',
    keyPalaces: ['명궁', '관록궁', '부모궁'],
    palaceMeanings: {
      명궁: '응시자 자신',
      형제궁: '응시자가 가진 시험 정보',
      부처궁: '시험 당일 컨디션·변동',
      자녀궁: '문서·답안 작성력',
      재백궁: '점수·실력 발휘',
      질액궁: '시험 난이도·스트레스',
      천이궁: '시험장 환경',
      노복궁: '경쟁자들',
      관록궁: '합격 여부 (최종 결과)',
      전택궁: '배경 지원·학습 환경',
      복덕궁: '합격 후 만족도',
      부모궁: '시험 주관처·출제자',
    },
  },
  {
    id: 'job_change',
    label: '이직·취업',
    keyPalaces: ['천이궁', '관록궁', '복덕궁'],
    note: '이직은 천이궁(최종 결론)과 관록궁·복덕궁(만족도)을 중점적으로 봅니다.',
    palaceMeanings: {
      명궁: '현재의 나',
      형제궁: '소개자·인맥',
      부처궁: '직장 유지·대우 조건',
      자녀궁: '신규 업무·프로젝트',
      재백궁: '연봉·급여 조건',
      질액궁: '업무 강도·피로도',
      천이궁: '이직 가능 여부 (최종 결론)',
      노복궁: '새 직장 동료·부하',
      관록궁: '직무·직장 자체',
      전택궁: '회사 규모·근무 환경',
      복덕궁: '이직에 대한 만족도',
      부모궁: '면접관·상사',
    },
  },
];

// 개운 방위술 · 목적사별 좌명 (자미두수 특강.md)
export const PURPOSE_SEATS: Record<PalaceName, { seat: string; usage: string }> = {
  명궁: { seat: '수호좌', usage: '자신의 전반적인 운세 개선' },
  형제궁: { seat: '쌍신좌', usage: '형제나 동료와의 관계 개선' },
  부처궁: { seat: '연주좌', usage: '연애 운이나 결혼 운의 개선' },
  자녀궁: { seat: '봉아좌', usage: '임신, 출산, 자녀 교유 등의 운세 개선' },
  재백궁: { seat: '옥건좌', usage: '금전 운의 개선' },
  질액궁: { seat: '수보좌', usage: '병이나 액운의 제거' },
  천이궁: { seat: '영진좌', usage: '여행이나 이사나 인기 등의 운을 개선' },
  노복궁: { seat: '부장좌', usage: '직원이나 부하 직원과의 관계 개선' },
  관록궁: { seat: '현귀좌', usage: '취업이나 승진 등의 직업과 커리어 운세 호전' },
  전택궁: { seat: '복전좌', usage: '부동산 관련 인연을 강화' },
  복덕궁: { seat: '상서좌', usage: '수명 연장이나 수행·취미에 관한 행운' },
  부모궁: { seat: '존주좌', usage: '부모나 조상·상사 등과의 인연을 심화' },
};

// 수호존과 공양물 (자미두수 특강.md)
export const PRAYER_GUARDIANS: Record<
  string,
  { group: string; guardian: string; color: string; shape: string; offering: string }
> = {
  자미: { group: '자미계', guardian: '자미천존', color: '자색', shape: '정원형', offering: '밀' },
  천기: { group: '자미계', guardian: '시방천존', color: '녹색', shape: '정원형', offering: '녹두' },
  태양: { group: '자미계', guardian: '원시천존', color: '백색', shape: '정원형', offering: '참깨' },
  무곡: { group: '자미계', guardian: '영보천존', color: '황색', shape: '정원형', offering: '쌀' },
  천동: { group: '자미계', guardian: '도덕천존', color: '적색', shape: '정원형', offering: '메밀' },
  염정: { group: '자미계', guardian: '태을천존', color: '청색', shape: '정원형', offering: '옥수수' },
  천부: { group: '천부계', guardian: '순천성모', color: '연보라', shape: '역삼각형', offering: '대추' },
  태음: { group: '천부계', guardian: '부우제군', color: '흑색', shape: '삼각형', offering: '밤' },
  탐랑: { group: '천부계', guardian: '감천제군', color: '금색', shape: '삼각형', offering: '감' },
  거문: { group: '천부계', guardian: '문창제군', color: '은색', shape: '삼각형', offering: '바나나' },
  천상: { group: '천부계', guardian: '금화성모', color: '주황색', shape: '역삼각형', offering: '귤' },
  천량: { group: '천부계', guardian: '천상성모', color: '갈색', shape: '역삼각형', offering: '배' },
  칠살: { group: '천부계', guardian: '관성제군', color: '하늘색', shape: '삼각형', offering: '매실' },
  파군: { group: '천부계', guardian: '동화제군', color: '분홍색', shape: '삼각형', offering: '복숭아' },
  화영: { group: '보좌살', guardian: '남두성군', color: '백색', shape: '정사각형', offering: '월병' },
  창곡: { group: '보좌살', guardian: '북두성군', color: '자색', shape: '정사각형', offering: '만쥬(찐빵)' },
  양타: { group: '보좌살', guardian: '동두성군', color: '황색', shape: '정사각형', offering: '튀긴 과자' },
  보필: { group: '보좌살', guardian: '중두성군', color: '적색', shape: '정사각형', offering: '찐과자' },
  공겁: { group: '보좌살', guardian: '서두성군', color: '녹색', shape: '정사각형', offering: '양갱' },
  공궁: { group: '보좌살', guardian: '남화진인', color: '청색', shape: '정사각형', offering: '떡과자' },
};

export const PRAYER_METHOD_STEPS: string[] = [
  '1. 단법(單法)인지 복법(複法)인지를 정합니다.',
  '2. 목적사(예: 재물·연애·시험·건강 등)에 해당하는 궁을 정합니다.',
  '3. 선천 명반의 해당 궁에서 주성 또는 보조성을 찾습니다. (2개 이상이면 자미계 → 천부계 → 보좌살성 순으로 선택)',
  '4. 성요에 맞는 기도존, 공양반(색상·도형), 공양물, 기도문을 정하고 공양반 안에 성명·성별·생년·생일을 적습니다.',
  '5. 목적사에 해당하는 궁이 길한 시간에 공양을 올립니다.',
];

export type PrayerRankKey = '천존' | '제군·성군' | '성모' | '진인';

export interface PrayerTextEntry {
  rank: PrayerRankKey;
  title: string;
  deities: string;
  lines: { hanja: string; reading: string; meaning: string }[];
}

export const PRAYER_TEXTS: Record<PrayerRankKey, PrayerTextEntry> = {
  천존: {
    rank: '천존',
    title: '천존(天尊) 기도문',
    deities: '자미천존 · 시방천존 · 원시천존 · 영보천존 · 도덕천존 · 태을천존',
    lines: [
      { hanja: '惠済乾坤', reading: '혜제건곤', meaning: '하늘과 땅을 은총으로 도우시는 분이시여' },
      { hanja: '弟子不敏', reading: '제자불민', meaning: '제자는 어리석고 둔하여' },
      { hanja: '迷途乱奔', reading: '미도란분', meaning: '길을 헤매이며 어지러이 달려' },
      { hanja: '敬請長上', reading: '경청장상', meaning: '윗분을 공경하여 청하노니' },
      { hanja: '慈賜沢恩', reading: '자사택은', meaning: '은혜를 자비로이 내려주시옵소서' },
    ],
  },
  '제군·성군': {
    rank: '제군·성군',
    title: '제군(帝君) · 성군(星君) 기도문',
    deities: '부우·감천·문창·관성·동화제군 / 북두·남두·동두·중두·서두성군',
    lines: [
      { hanja: '惠済超群', reading: '혜제초군', meaning: '그 은총으로 도우신 것은 무리를 넘어선 분이시여' },
      { hanja: '弟子不敏', reading: '제자불민', meaning: '제자는 어리석고 둔하여' },
      { hanja: '錯過紛紛', reading: '착과분분', meaning: '잘못함과 실수함이 뒤섞여' },
      { hanja: '懇請長上', reading: '간청장상', meaning: '윗분을 간절히 청하노니' },
      { hanja: '慈賜錦雲', reading: '자사금운', meaning: '비단의 구름을 자비로이 내려주시옵소서' },
    ],
  },
  성모: {
    rank: '성모',
    title: '성모(聖母) 기도문',
    deities: '순천성모 · 금화성모 · 천상성모',
    lines: [
      { hanja: '天地神后', reading: '천지신후', meaning: '하늘과 땅의 신령 황후시여' },
      { hanja: '弟子頑愚', reading: '제자완우', meaning: '제자는 완고하고 어리석어' },
      { hanja: '迷途多咎', reading: '미도다과', meaning: '길을 헤매이며 허물이 많아' },
      { hanja: '謹請母尊', reading: '근청모존', meaning: '모존을 삼가 청하나니' },
      { hanja: '慈賜妙手', reading: '자사묘수', meaning: '묘수를 자비로이 내려주시옵소서' },
    ],
  },
  진인: {
    rank: '진인',
    title: '진인(眞人) 기도문',
    deities: '남화진인 (공궁)',
    lines: [
      { hanja: '人越聖超神', reading: '월성초신', meaning: '성인을 넘어서고 신령을 초월한 분이시여' },
      { hanja: '弟子不敏', reading: '제자불민', meaning: '제자는 어리석고 둔하여' },
      { hanja: '嘗苦含辛', reading: '상고함신', meaning: '쓰디쓴 경험을 하며 매운 맛을 보아' },
      { hanja: '懇請長上', reading: '간청장상', meaning: '윗분을 간절히 청하노니' },
      { hanja: '慈賜錦茵', reading: '자사금인', meaning: '비단 깔개를 자비로이 내려주옵소서' },
    ],
  },
};

export function getGuardianPrayerRank(guardianName: string): PrayerRankKey {
  if (guardianName.endsWith('천존')) return '천존';
  if (guardianName.endsWith('성모')) return '성모';
  if (guardianName.endsWith('진인')) return '진인';
  return '제군·성군';
}

// 수행 편차 조절: 지지별 혈자리(임독맥 12시위) & 14주성 기운 성질
export const PRACTICE_POINTS: Record<Branch, { point: string; code: string }> = {
  자: { point: '회음', code: '1' },
  축: { point: '미려', code: '2B' },
  인: { point: '명문', code: '3B' },
  묘: { point: '명문(또는 영대)', code: '4B' },
  진: { point: '대추', code: '5B' },
  사: { point: '옥침', code: '6B' },
  오: { point: '백회', code: '7' },
  미: { point: '인당', code: '6A' },
  신: { point: '천돌', code: '5A' },
  유: { point: '전중', code: '4A' },
  술: { point: '중완(또는 신궐)', code: '3A' },
  해: { point: '기해(또는 관원)', code: '2A' },
};

export const STAR_QI_NATURE: Record<string, string> = {
  자미: '순양',
  천기: '풍기',
  태양: '열기',
  무곡: '건조',
  천동: '냉기',
  염정: '부패',
  천부: '정체',
  태음: '청량',
  탐랑: '흡수',
  거문: '분산',
  천상: '소통',
  천량: '항진',
  칠살: '살기',
  파군: '파괴',
};

// 10천간 사화표 [록, 권, 과, 기]
export const MUTAGEN_BY_STEM: Record<string, [string, string, string, string]> = {
  갑: ['염정', '파군', '무곡', '태양'],
  을: ['천기', '천량', '자미', '태음'],
  병: ['천동', '천기', '문창', '염정'],
  정: ['태음', '천동', '천기', '거문'],
  무: ['탐랑', '태음', '우필', '천기'],
  기: ['무곡', '탐랑', '천량', '문곡'],
  경: ['태양', '무곡', '태음', '천동'],
  신: ['거문', '태양', '문곡', '문창'],
  임: ['천량', '자미', '좌보', '무곡'],
  계: ['파군', '거문', '태음', '탐랑'],
};

const HANJA_TO_HANGUL_BRANCH: Record<string, Branch> = {
  子: '자', 丑: '축', 寅: '인', 卯: '묘', 辰: '진', 巳: '사',
  午: '오', 未: '미', 申: '신', 酉: '유', 戌: '술', 亥: '해',
};

// 남파 화성·영성 위치 계산 (생년 지지 한자/한글 + 시진 인덱스 0..12)
export function computeHuoLingBranches(
  yearBranchRaw: string,
  timeIndex: number,
  siYouChouMode: 'mao_xu' | 'xu_mao',
  moveByHour: boolean
): { huo: Branch; ling: Branch } {
  const yb = HANJA_TO_HANGUL_BRANCH[yearBranchRaw] ?? (yearBranchRaw as Branch);
  let huoStart: Branch = '축';
  let lingStart: Branch = '묘';

  if (['인', '오', '술'].includes(yb)) {
    huoStart = '축';
    lingStart = '묘';
  } else if (['신', '자', '진'].includes(yb)) {
    huoStart = '인';
    lingStart = '술';
  } else if (['해', '묘', '미'].includes(yb)) {
    huoStart = '유';
    lingStart = '술';
  } else {
    // 사유축
    huoStart = siYouChouMode === 'mao_xu' ? '묘' : '술';
    lingStart = siYouChouMode === 'mao_xu' ? '술' : '묘';
  }

  const step = moveByHour ? (timeIndex === 12 ? 0 : timeIndex) : 0;
  const huoIdx = (BRANCHES.indexOf(huoStart) + step) % 12;
  const lingIdx = (BRANCHES.indexOf(lingStart) + step) % 12;
  return {
    huo: BRANCHES[huoIdx],
    ling: BRANCHES[lingIdx],
  };
}

// 침구법: 지지별 12경락 & 주성별 팔괘/혈 (자미두수 특강.md)
export const BRANCH_MERIDIANS: Record<Branch, string> = {
  자: '족소음신경',
  축: '족태음비경',
  인: '족소양담경',
  묘: '족궐음간경',
  진: '족양명위경',
  사: '수태양소장경',
  오: '수소음신경',
  미: '수궐음심포경',
  신: '수양명대장경',
  유: '수태음폐경',
  술: '수소양삼초경',
  해: '족태양방광경',
};

export const STAR_ACUPUNCTURE: Record<string, string> = {
  자미: '원혈 (전신증상)',
  천기: '목혈',
  태양: '화혈',
  무곡: '금혈',
  천동: '수혈',
  염정: '토혈',
  천부: '건괘 · 성인병',
  태음: '태괘 · 부인병',
  탐랑: '리괘 · 화사',
  거문: '진괘 · 서사',
  천상: '손괘 · 풍사',
  천량: '감괘 · 수사',
  칠살: '간괘 · 조사',
  파군: '곤괘 · 한사',
};

