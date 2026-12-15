import { AUX_STAR_INFO, MAJOR_STAR_INFO } from './nampaData';

export type GlossaryCategory =
  | '전체'
  | '기본 개념'
  | '12궁'
  | '14주성'
  | '보좌·살성·잡성'
  | '시운·사화'
  | '묘왕지평한함';

export interface GlossaryEntry {
  id: string;
  term: string;
  hanja?: string;
  category: Exclude<GlossaryCategory, '전체'>;
  summary: string;
  detail: string;
  aliases?: string[];
}

const CORE_GLOSSARY: GlossaryEntry[] = [
  {
    id: '원국',
    term: '원국',
    hanja: '原局',
    category: '기본 개념',
    summary: '태어난 생년월일시로 포국한 선천 명반',
    detail: '개인이 타고난 기본 성향, 그릇, 인생의 고정된 뼈대를 나타냅니다. 대운·유년·유월의 모든 변화는 원국 12궁 위에 겹쳐서 해석합니다.',
  },
  {
    id: '명궁',
    term: '명궁',
    hanja: '命宮',
    category: '12궁',
    summary: '자신과 인생 전체의 중심이 되는 궁',
    detail: '선천적·후천적 성격, 재능, 기질, 외모와 인생의 큰 방향을 주관합니다. 남파 73궁에서는 성격·선천(부모)·후천(형제)·생명력(재백)·지능(관록)·페르조나(천이)로 세분합니다.',
  },
  {
    id: '신궁',
    term: '신궁',
    hanja: '身宮',
    category: '기본 개념',
    summary: '인생의 목적과 후천적 업(業)이 머무는 73번째 궁',
    detail: '태어난 월과 시에 따라 12궁 중 한 곳에 동궁합니다. 중년 이후의 행보와 본인이 궁극적으로 추구하는 업, 결혼 점복에서는 속궁합을 뜻합니다.',
  },
  {
    id: '삼방사정',
    term: '삼방사정',
    hanja: '三方四正',
    category: '기본 개념',
    summary: '본궁·대궁(맞은편)·삼합 2궁을 합친 4개 궁의 연동 구조',
    detail: '한 궁의 길흉을 볼 때는 본궁만 보지 않고 맞은편 대궁(충)과 삼합을 이루는 두 궁을 함께 봅니다. 명반에서 궁을 클릭하면 파란색(본궁·삼합)과 붉은색(대궁)으로 표시됩니다.',
  },
  {
    id: '공궁',
    term: '공궁',
    hanja: '空宮',
    category: '기본 개념',
    summary: '14주성이 하나도 들어있지 않은 궁',
    detail: '주성이 없으므로 맞은편 대궁의 주성을 빌려와(차성안궁) 해석하며, 해당 궁에 자리한 보좌성·살성·잡성의 영향을 크게 받습니다.',
  },
  {
    id: '내궁외궁',
    term: '내궁 / 외궁',
    hanja: '內宮 / 外宮',
    category: '기본 개념',
    summary: '나 자신과 직접 관련된 6내궁과 타인·외부 환경인 6외궁',
    detail: '육내궁은 명궁·재백궁·관록궁·전택궁·복덕궁·질액궁이며, 육외궁은 형제궁·부처궁·자녀궁·천이궁·노복궁·부모궁입니다.',
    aliases: ['내궁', '외궁'],
  },
  {
    id: '73궁',
    term: '남파 73궁',
    hanja: '73宮',
    category: '기본 개념',
    summary: '12궁 × 6세부궁(72궁) + 신궁(1궁)으로 구성된 남파 자미두수 해석 체계',
    detail: '각 궁이 단독으로만 쓰이지 않고 그 안의 6가지 세부 궁(예: 재백궁 안의 자녀궁=금전의 생산, 질액궁=금전의 손실)으로 분화되어 시운 겹침을 정밀하게 읽습니다.',
    aliases: ['73궁'],
  },
  {
    id: '대운대한',
    term: '대한 (대운)',
    hanja: '大限',
    category: '시운·사화',
    summary: '10년 단위로 이동하는 큰 운의 흐름',
    detail: '오행국(수이국 2세~화육국 6세)에 따라 시작 나이가 정해지며, 양남음녀는 순행, 음남양녀는 역행하여 10년마다 새로운 궁을 중심으로 운이 흐릅니다.',
    aliases: ['대한', '대운'],
  },
  {
    id: '유년',
    term: '유년',
    hanja: '流年',
    category: '시운·사화',
    summary: '해당 연도(1년)의 운세를 관장하는 시운',
    detail: '조회 연도의 지지(예: 병오년이면 오궁)에 유년 명궁이 서고, 그해의 천간에 따라 유년 사화(록·권·과·기)가 발생합니다.',
  },
  {
    id: '유월',
    term: '유월',
    hanja: '流月',
    category: '시운·사화',
    summary: '특정 달(1개월)에 해당하는 구체적인 사건을 보는 시운',
    detail: '두군(斗君)을 기준으로 음력 월을 짚거나 유년 명궁에서 음력월을 순행해 유월 12궁을 세우며, 이달의 사화와 유성이 원국·대한·유년과 겹쳐 실제 사건을 촉발합니다.',
  },
  {
    id: '두군',
    term: '두군',
    hanja: '斗君',
    category: '시운·사화',
    summary: '유월(이달)의 기준점을 잡기 위해 산출하는 별자리 기준 위치',
    detail: '유년 지지에서 생월을 역행하고 생시를 순행해 두군을 잡으며, 표준 자미두수에서 유월 명궁을 일으키는 기점으로 쓰입니다.',
  },
  {
    id: '사화',
    term: '사화 (록·권·과·기)',
    hanja: '四化',
    category: '시운·사화',
    summary: '화록·화권·화과·화기로 기운을 증폭하거나 변화시키는 촉매',
    detail: '남파 점수법에서는 화록(+1), 화기(-1), 화권·화과(0)로 계산하며, 원국·대한·유년·유월의 천간마다 4개의 별에 사화가 붙어 사건의 시기를 알립니다.',
    aliases: ['록권과기', '화록', '화권', '화과', '화기'],
  },
  {
    id: '세전12신',
    term: '세전 12신',
    hanja: '歲前十二神',
    category: '시운·사화',
    summary: '태세를 시작으로 12궁에 배치되는 12가지 보조 신살',
    detail: '태세·태양(또는 회기)·상문·태음(관색)·관부·사부(소모)·세파·용덕·백호·복덕(천덕)·조객·병부 순으로 배치되며 유파에 따라 명칭을 선택합니다.',
    aliases: ['태세12신'],
  },
  {
    id: '야자시',
    term: '야자시',
    hanja: '夜子時',
    category: '기본 개념',
    summary: '밤 23:00~23:59 사이의 시간대',
    detail: '자시(23:00~01:00) 중 자정 이전 구간입니다. 설정에 따라 당일 음력 날짜를 그대로 쓰거나 다음 날로 넘겨 포국할 수 있습니다.',
  },
  {
    id: '묘왕지평한함',
    term: '묘왕지평한함',
    hanja: '廟旺地平閑陷',
    category: '묘왕지평한함',
    summary: '성요가 특정 지지 궁에서 발휘하는 밝기(힘의 강약) 등급',
    detail: '묘(가장 밝음)·왕(밝음)은 긍정(+1/+2), 지·평은 보통(0/+1/-1), 한·함(리함, 어두움)은 부정(-1/-2)으로 작용합니다. 성요의 성격(14주성·길성·살성)에 따라 점수 가중치가 다릅니다.',
    aliases: ['묘왕리함', '묘', '왕', '지', '평', '한', '함'],
  },
  {
    id: '사주명반',
    term: '사주명반',
    hanja: '四柱命盤',
    category: '기본 개념',
    summary: '생년월일시를 천간·지지의 4기둥(년·월·일·시주)으로 나타낸 명식',
    detail: '절기 기준으로 월주와 년주를 산출하며, 자미두수에서는 오행국·음양남녀·야자시 판별의 기초가 됩니다.',
  },
  // 12궁 나머지 11궁
  { id: '형제궁', term: '형제궁', hanja: '兄弟宮', category: '12궁', summary: '형제·자매, 가까운 동료, 조력과 자금 유동성', detail: '남파 73궁에서는 조력, 자신의 노력, 이성의 조력, 악업, 환경적 행운, 동성의 조력을 봅니다.' },
  { id: '부처궁', term: '부처궁', hanja: '夫妻宮', category: '12궁', summary: '배우자, 연애운, 이성과의 인연 및 결혼 생활', detail: '남파 73궁에서는 이성운, 친구 같은 연애, 성적인 연애, 실질적 사랑, 이상적 사랑, 결혼을 봅니다.' },
  { id: '자녀궁', term: '자녀궁', hanja: '子女宮', category: '12궁', summary: '자녀 인연, 아랫사람, 생산력 및 성적 에너지', detail: '남파 73궁에서는 자손 인연, 비용, 생물학적 인연, 유산, 효도, 양육 환경을 봅니다.' },
  { id: '재백궁', term: '재백궁', hanja: '財帛宮', category: '12궁', summary: '재물운, 현금 흐름, 돈을 벌고 쓰는 방식', detail: '남파 73궁에서는 금전운, 금전의 생산, 손실, 사적 수익, 공적 수익, 금전적 만족도를 봅니다.' },
  { id: '질액궁', term: '질액궁', hanja: '疾厄宮', category: '12궁', summary: '신체 건강, 체질, 사고 및 숨겨진 약점', detail: '남파 73궁에서는 육체, 생명력, 활동력, 지구력·정력, 건강, 용모를 봅니다.' },
  { id: '천이궁', term: '천이궁', hanja: '遷移宮', category: '12궁', summary: '외부 활동, 대외 이미지, 이동·이직·여행운', detail: '명궁의 대궁으로 외부에서 비치는 페르조나와 사회 활동의 결과를 판단할 때 핵심이 됩니다.' },
  { id: '노복궁', term: '노복궁', hanja: '奴僕宮', category: '12궁', summary: '부하직원, 친구·지인, 일반 대중과의 인간관계', detail: '남파 73궁에서는 인간관계, 직장, 여가, 손윗사람·손아랫사람·동년배와의 관계를 봅니다.' },
  { id: '관록궁', term: '관록궁', hanja: '官祿宮', category: '12궁', summary: '직업, 커리어, 사회적 성취, 학업 및 시험운', detail: '남파 73궁에서는 커리어, 직원/동료, 회사/상사, 자영업, 캐쉬플로우, 직업 유지를 봅니다.' },
  { id: '전택궁', term: '전택궁', hanja: '田宅宮', category: '12궁', summary: '부동산, 주거 환경, 가정 내 분위기 및 기반 자산', detail: '남파 73궁에서는 환경·부동산, 정신적·물질적·건강적·사회적·성적 환경을 봅니다.' },
  { id: '복덕궁', term: '복덕궁', hanja: '福德宮', category: '12궁', summary: '정신 세계, 취미, 수명, 내면적 행복감과 만족도', detail: '재백궁의 대궁으로 돈을 번 뒤의 만족도와 심리적 안정을 함께 봅니다.' },
  { id: '부모궁', term: '부모궁', hanja: '父母宮', category: '12궁', summary: '부모·윗사람·상사, 문서·계약, 유산과 염려', detail: '남파 73궁에서는 유산과 염려, 물질적·정신적 유산, 사회성·번식·건강에 대한 염려를 봅니다.' },
];

const MAJOR_GLOSSARY: GlossaryEntry[] = Object.entries(MAJOR_STAR_INFO).map(([key, info]) => ({
  id: key,
  term: key,
  category: '14주성',
  summary: `${info.name} (${info.tags.join(' · ')})`,
  detail: info.image,
}));

const AUX_GLOSSARY: GlossaryEntry[] = Object.entries(AUX_STAR_INFO)
  .filter(([key]) => key !== '녹존' && key !== '령성' && key !== '천월_질병')
  .map(([key, info]) => ({
    id: key,
    term: info.name,
    category: '보좌·살성·잡성',
    summary: `${info.category}${info.polarity ? ` · ${info.polarity}` : ''}${info.companionOf ? ` · ${info.companionOf} 부하성요` : ''}`,
    detail: info.meaning,
    aliases: key !== info.name ? [key] : undefined,
  }));

export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  ...CORE_GLOSSARY,
  ...MAJOR_GLOSSARY,
  ...AUX_GLOSSARY,
];

export function findGlossaryEntry(termOrAlias: string): GlossaryEntry | undefined {
  const clean = termOrAlias.trim();
  return GLOSSARY_ENTRIES.find(
    (e) =>
      e.id === clean ||
      e.term === clean ||
      e.aliases?.includes(clean)
  );
}
