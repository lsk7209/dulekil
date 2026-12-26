import type { HubMountain } from '@/lib/db/queries'
import { compareHubDistance } from './hub-route-metrics'

export interface FillerDef {
  slug:        string
  title:       string
  description: string
  h1:          string
  intro:       string
  filter:      (m: HubMountain) => boolean
  sortBy?:     (a: HubMountain, b: HubMountain) => number
}

const byElev = (a: HubMountain, b: HubMountain) => b.elev - a.elev
const byDist = compareHubDistance

export const FILLERS: FillerDef[] = [
  // ── 지역별 ────────────────────────────────────────
  {
    slug: 'seoul-gyeonggi',
    title: '수도권 100대 명산 추천 — 서울·경기·인천',
    description: '서울·경기·인천에서 당일치기로 다녀올 수 있는 100대 명산. 대중교통 접근 가능 코스 포함.',
    h1: '수도권 100대 명산 추천',
    intro: '서울·경기·인천 인근에 위치한 100대 명산입니다. 수도권 거주자라면 부담 없이 당일치기로 다녀올 수 있고, 지하철·버스로 접근 가능한 코스도 많아 차 없이도 떠날 수 있어요.',
    filter: m => m.group === '수도권',
    sortBy: byElev,
  },
  {
    slug: 'gangwon',
    title: '강원 100대 명산 추천 — 설악·오대·치악',
    description: '강원도에 위치한 100대 명산 목록. 설악산·오대산·치악산 등 내로라하는 명산이 집중된 지역.',
    h1: '강원 100대 명산 추천',
    intro: '강원도는 100대 명산이 가장 많이 모여 있는 지역입니다. 설악산, 오대산, 치악산, 가리왕산 등 스케일 크고 풍경 좋은 산들이 즐비해 등산 마니아라면 꼭 찾는 곳이에요.',
    filter: m => m.group === '강원',
    sortBy: byElev,
  },
  {
    slug: 'yeongnam',
    title: '영남 100대 명산 추천 — 지리·가야·태백',
    description: '경상남북도·대구·부산·울산의 100대 명산. 지리산, 가야산, 태백산 등 남부 대표 명산 모음.',
    h1: '영남 100대 명산 추천',
    intro: '영남 지역(경상남북도·대구·부산·울산)의 100대 명산입니다. 지리산, 가야산, 태백산, 주왕산 등 굵직한 산들이 자리 잡고 있어 남부 등산 여행의 중심지입니다.',
    filter: m => m.group === '영남',
    sortBy: byElev,
  },
  {
    slug: 'honam',
    title: '호남 100대 명산 추천 — 무등·내장·월출',
    description: '전라남북도·광주의 100대 명산. 무등산, 내장산, 월출산 등 가을 단풍 명소로 유명한 산 모음.',
    h1: '호남 100대 명산 추천',
    intro: '호남 지역(전라남북도·광주)의 100대 명산입니다. 무등산, 내장산, 월출산, 덕유산(남부) 등 가을 단풍으로 유명한 산이 많아 단풍 시즌에 특히 인기 있는 지역이에요.',
    filter: m => m.group === '호남',
    sortBy: byElev,
  },
  {
    slug: 'chungcheong',
    title: '충청 100대 명산 추천 — 계룡·속리·소백',
    description: '충남·충북·대전·세종의 100대 명산. 계룡산, 속리산, 소백산 등 접근성 좋은 내륙 명산 모음.',
    h1: '충청 100대 명산 추천',
    intro: '충청권(충남·충북·대전·세종)의 100대 명산입니다. 계룡산, 속리산, 소백산 등 서울과 남부를 연결하는 요충지에 위치해 전국 어디서든 접근하기 편리합니다.',
    filter: m => m.group === '충청',
    sortBy: byElev,
  },
  {
    slug: 'jeju',
    title: '제주 100대 명산 추천 — 한라산',
    description: '제주도 100대 명산. 한라산 등 제주 대표 명산과 오름 정보.',
    h1: '제주 100대 명산 추천',
    intro: '제주도에 위치한 100대 명산입니다. 한라산은 국내 최고봉(1,947m)으로 백록담 정상까지 오르는 코스가 압도적인 풍경을 선사합니다. 제주 여행과 함께 즐기기 좋아요.',
    filter: m => m.group === '제주',
    sortBy: byElev,
  },

  // ── 난이도별 ─────────────────────────────────────
  {
    slug: 'beginner',
    title: '초보자 추천 100대 명산 — 쉬운 산 모음',
    description: '등산 초보자도 도전할 수 있는 100대 명산. 난이도 낮은 코스 위주로 선별한 추천 목록.',
    h1: '초보자 추천 100대 명산',
    intro: '100대 명산 도전을 시작하는 분들을 위해 난이도 낮은(하) 코스가 있는 산을 모았습니다. 거리가 짧고 경사가 완만해 가족 등산이나 입문 코스로 안성맞춤이에요.',
    filter: m => m.beginner,
    sortBy: byDist,
  },
  {
    slug: 'moderate',
    title: '중급 등산 코스 추천 — 100대 명산',
    description: '중급 난이도의 100대 명산 추천. 초보를 졸업한 등산인이 도전하기 좋은 코스 모음.',
    h1: '중급 등산 코스 100대 명산 추천',
    intro: '초보 코스를 마치고 한 단계 업그레이드하고 싶다면 이 산들을 추천합니다. 난이도 \'중\'으로 분류된 100대 명산으로, 적당한 체력과 기본 장비만 갖추면 누구나 도전할 수 있어요. 성취감과 풍경 모두 만족스러운 코스들입니다.',
    filter: m => m.diff === '중',
    sortBy: byElev,
  },
  {
    slug: 'hard',
    title: '고난이도 100대 명산 — 상급자 추천',
    description: '경험 많은 등산인을 위한 고난이도 100대 명산. 거리 길고 경사 급한 도전적인 코스 모음.',
    h1: '고난이도 100대 명산 추천',
    intro: '체력과 경험이 풍부한 등산인을 위한 상급 난이도 산 모음입니다. 긴 거리, 큰 표고차, 험한 암릉 등 진정한 도전감을 원한다면 이 산들을 추천합니다.',
    filter: m => m.diff === '상' || m.diff === '매우상',
    sortBy: byElev,
  },

  // ── 교통 ─────────────────────────────────────────
  {
    slug: 'transit-accessible',
    title: '대중교통으로 가는 100대 명산',
    description: '버스·지하철·기차로 접근 가능한 100대 명산 목록. 차 없이 떠나는 등산 계획에 최적.',
    h1: '대중교통으로 가는 100대 명산',
    intro: '자가용 없이 버스·지하철·기차만으로 접근할 수 있는 100대 명산입니다. 주차 걱정 없이 대중교통으로 편하게 출발하고 싶은 분들께 추천합니다.',
    filter: m => m.transit,
    sortBy: byElev,
  },

  // ── 고도별 ───────────────────────────────────────
  {
    slug: 'alpine',
    title: '1500m 이상 고산 100대 명산',
    description: '해발 1,500m 이상 고산 100대 명산 모음. 한라산·설악산·지리산 등 하늘 위 파노라마 코스.',
    h1: '해발 1500m 이상 고산 100대 명산',
    intro: '해발 1,500m 이상의 고산에 속하는 100대 명산입니다. 한라산, 설악산, 지리산, 덕유산 등 능선에서 맞이하는 파노라마와 운해는 이 산들에서만 느낄 수 있는 감동입니다.',
    filter: m => m.elev >= 1500,
    sortBy: byElev,
  },
  {
    slug: 'low-altitude',
    title: '600m 이하 낮은 100대 명산 — 부담 없는 코스',
    description: '해발 600m 이하 낮은 산 위주의 100대 명산. 체력 부담 없이 즐기는 가벼운 등산 코스.',
    h1: '600m 이하 낮은 100대 명산',
    intro: '해발 600m 이하의 낮은 산을 포함한 100대 명산입니다. 고도가 낮아 체력 부담이 적고, 어린 자녀나 어르신과 함께하기에도 무리가 없어요. 가볍게 자연을 즐기고 싶은 날 추천합니다.',
    filter: m => m.elev < 600,
    sortBy: byElev,
  },

  // ── 대상별 ───────────────────────────────────────
  {
    slug: 'family',
    title: '가족 등산 추천 100대 명산 — 아이와 함께',
    description: '아이·가족과 함께 오르기 좋은 100대 명산. 난이도 낮고 코스 짧아 가족 당일치기 등산에 최적.',
    h1: '가족 등산 추천 100대 명산',
    intro: '아이나 가족과 함께 오르기 좋은 100대 명산입니다. 초보자도 완등할 수 있는 코스로, 경사가 완만하고 등산로가 잘 정비되어 있어요. 아이의 첫 등산 경험, 가족 나들이 산행에 딱 맞는 산들을 모았습니다.',
    filter: m => m.beginner && m.diff !== '매우상',
    sortBy: byDist,
  },
  {
    slug: 'senior',
    title: '어르신 등산 추천 — 부담 없는 100대 명산',
    description: '60대 이상 어르신도 안전하게 오를 수 있는 100대 명산. 고도 낮고 코스 완만한 명산 모음.',
    h1: '어르신 등산 추천 100대 명산',
    intro: '60대 이상 어르신도 무리 없이 즐길 수 있는 100대 명산입니다. 해발 800m 이하로 고도 부담이 적고, 초보자 코스로 경사가 완만해 체력 소모를 최소화할 수 있어요. 건강 등산을 시작하기 좋은 산들을 골랐습니다.',
    filter: m => m.beginner && m.elev < 800,
    sortBy: byDist,
  },

  // ── 계절별 ───────────────────────────────────────
  {
    slug: 'spring',
    title: '봄 100대 명산 추천 — 진달래·철쭉 명소',
    description: '봄 산행에 어울리는 100대 명산. 진달래·철쭉이 피는 3~5월 등산 추천 코스 모음.',
    h1: '봄에 가기 좋은 100대 명산',
    intro: '3~5월 봄 산행에 어울리는 100대 명산입니다. 진달래, 철쭉이 만개하는 계절에 산행의 즐거움이 배가됩니다. 눈이 녹아 입산이 용이하고 날씨도 쾌적한 봄 등산 최적의 목록이에요.',
    filter: m => m.seasons.includes('봄'),
    sortBy: byElev,
  },
  {
    slug: 'autumn',
    title: '가을 단풍 100대 명산 추천',
    description: '가을 단풍이 아름다운 100대 명산 모음. 10~11월 단풍 절정 시기 등산 코스 추천.',
    h1: '가을 단풍 100대 명산 추천',
    intro: '10~11월 단풍이 절정인 시기에 특히 아름다운 100대 명산입니다. 붉게 물든 능선과 계곡의 단풍이 장관을 이루는 산들로, 가을 산행의 진수를 느낄 수 있어요.',
    filter: m => m.seasons.includes('가을'),
    sortBy: byElev,
  },
  {
    slug: 'winter',
    title: '겨울 설산 100대 명산 추천',
    description: '겨울 설경이 아름다운 100대 명산. 눈꽃·설산 산행을 즐기기 좋은 고산 추천 코스.',
    h1: '겨울 설산 100대 명산 추천',
    intro: '겨울 눈꽃과 설경이 아름다운 100대 명산입니다. 상고대와 눈꽃이 피는 능선을 걷는 겨울 산행은 혹독하지만 그만큼 강렬한 감동을 줍니다. 방한 준비를 철저히 하고 도전해보세요.',
    filter: m => m.seasons.includes('겨울'),
    sortBy: byElev,
  },
  {
    slug: 'summer',
    title: '여름 등산 추천 100대 명산 — 계곡·고산',
    description: '여름 산행에 어울리는 100대 명산. 계곡이 있거나 고도가 높아 시원한 여름 등산 코스 모음.',
    h1: '여름에 가기 좋은 100대 명산',
    intro: '무더운 여름에도 즐길 수 있는 100대 명산입니다. 시원한 계곡을 끼고 있거나 고도가 높아 평지보다 기온이 낮은 산들을 모았어요. 이른 아침 출발하면 더위를 피해 쾌적하게 산행을 즐길 수 있습니다.',
    filter: m => m.seasons.includes('여름'),
    sortBy: byElev,
  },
]

export function hasFillerResults(slug: string, mountains: HubMountain[]): boolean {
  const filler = getFillerBySlug(slug)
  return filler ? mountains.some(filler.filter) : false
}

export function getFillerBySlug(slug: string): FillerDef | undefined {
  return FILLERS.find(f => f.slug === slug)
}
