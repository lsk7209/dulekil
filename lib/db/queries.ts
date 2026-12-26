/**
 * DB 쿼리 함수 — 서버 컴포넌트 / generateStaticParams에서 사용
 * 동적 import로 빌드 타임 DB 연결 충돌 방지
 */
import { eq, inArray, sql, isNotNull } from 'drizzle-orm'
import * as schema from './schema'
import { MOUNTAINS } from '../mountains-static'
import { hubDistance, hubDuration } from '../hub-route-metrics'
import { unstable_noStore as noStore } from 'next/cache'
import { resolveHubDataState, type HubDataState } from '../data-source-state'
import { loadMountainDetailFromReader } from '../mountain-data-loader'
import { loadHubDataFromReader } from '../hub-data-loader'
export type { HubDataState } from '../data-source-state'

// ── 지역 → 그룹 매핑 ──────────────────────────────
export function getRegionGroup(region: string | null): string {
  if (!region) return '기타'
  if (/서울|경기|인천|강화/.test(region)) return '수도권'
  if (/강원/.test(region))              return '강원'
  if (/충북|충남|대전|세종/.test(region)) return '충청'
  if (/경북|경남|대구|부산|울산/.test(region)) return '영남'
  if (/전북|전남|광주/.test(region))    return '호남'
  if (/제주/.test(region))              return '제주'
  return '기타'
}

// 난이도 정규화
function normDiff(raw: string | null): '하' | '중' | '상' | '매우상' {
  if (raw === '하' || raw === '1' || raw === '쉬움') return '하'
  if (raw === '상' || raw === '3' || raw === '어려움') return '상'
  if (raw === '매우상' || raw === '4') return '매우상'
  return '중'
}

// ── 명산 허브용 타입 ──────────────────────────────
export interface HubMountain {
  id:          number
  name:        string
  peak:        string      // 코스 이름 또는 산명
  region:      string
  sigun:       string
  group:       string
  elev:        number
  dist:        number | null
  routeMetricSource: 'database' | 'static'
  diff:        '하' | '중' | '상' | '매우상'
  time:        string
  gpx:         boolean
  transit:     boolean
  transitNote: string
  beginner:    boolean
  sun:         boolean
  pal:         string
  slug:        string
  description: string | null
  seasons:     string[]
  tags:        string[]
  pop:         number      // elev 기반 proxy
}

export interface HubMountainSnapshot {
  mountains: HubMountain[]
  state: HubDataState
}

function staticMountainsForHub(): HubMountain[] {
  return MOUNTAINS.map((m, index) => ({
    id:          index + 1,
    name:        m.name,
    peak:        m.peak,
    region:      m.region,
    sigun:       '',
    group:       m.group,
    elev:        m.elev,
    dist:        m.dist,
    routeMetricSource: 'static',
    diff:        m.diff as HubMountain['diff'],
    time:        m.time,
    // Static rows have no route-level source/review record, so aggregate cards
    // must not advertise a GPX download or beginner recommendation.
    gpx:         false,
    transit:     m.transit,
    transitNote: m.transitNote,
    beginner:    false,
    sun:         m.sun,
    pal:         m.pal,
    slug:        m.name,
    description: null,
    seasons:     m.seasons,
    tags:        m.tags,
    pop:         m.pop,
  }))
}

function staticMountainBySlug(slug: string) {
  const decoded = decodeURIComponent(slug)
  const found = MOUNTAINS.find(m => m.name === decoded || m.id === decoded)
  if (!found) return null

  return {
    id:          MOUNTAINS.findIndex(m => m === found) + 1,
    mntn_code:   null,
    name:        found.name,
    name_eng:    null,
    region:      found.region,
    sigun:       '',
    elev:        found.elev,
    lat:         null,
    lng:         null,
    is_top100:   true,
    pal:         found.pal,
    slug:        found.name,
    description: null,
    created_at:  null,
    updated_at:  null,
  }
}

// ── 100대 명산 허브 데이터 ──────────────────────────
export async function getMountainsForHubSnapshot(): Promise<HubMountainSnapshot> {
  const configured = Boolean(process.env.TURSO_DATABASE_URL && process.env.TURSO_AUTH_TOKEN)
  let db: Awaited<typeof import('./index')>['db'] | null = null
  const getDb = async () => {
    if (!db) db = (await import('./index')).db
    return db
  }

  return loadHubDataFromReader({
    configured,
    fallback: staticMountainsForHub,
    markUncached: noStore,
    reader: {
      findMountains: async () => (await getDb()).select().from(schema.mountains)
        .where(eq(schema.mountains.is_top100, true))
        .orderBy(schema.mountains.name),
      findStats: async ids => (await getDb()).select({
    mountain_id: schema.courses.mountain_id,
    min_dist:    sql<number | null>`MIN(CASE WHEN distance >= 0 THEN distance END)`,
    dur_up:      sql<number | null>`MAX(duration_up)`,
    has_transit: sql<number>`MAX(CAST(transit AS INTEGER))`,
    gpx_count:   sql<number>`SUM(CAST(gpx_available AS INTEGER))`,
    course_count: sql<number>`COUNT(*)`,
    // 가장 많은 난이도
    top_diff:    sql<string>`(
      SELECT diff_norm FROM courses ci
      WHERE ci.mountain_id = courses.mountain_id
      AND ci.diff_norm IS NOT NULL
      GROUP BY diff_norm ORDER BY COUNT(*) DESC LIMIT 1
    )`,
    sample_name: sql<string>`MAX(name)`,
      }).from(schema.courses)
        .where(inArray(schema.courses.mountain_id, ids))
        .groupBy(schema.courses.mountain_id),
    },
    build: (mountains, stats) => {
      const statsMap = new Map(stats.map(s => [s.mountain_id, s]))
      return mountains.map(m => {
    const s      = statsMap.get(m.id)
    const diff   = normDiff(s?.top_diff ?? null)
    const elev   = m.elev ?? 0

    // 계절 추정 (고도 기반)
    const seasons: string[] = elev >= 1400 ? ['겨울', '가을']
                            : elev >= 800  ? ['가을', '봄']
                            : ['봄', '여름']

    return {
      id:          m.id,
      name:        m.name,
      peak:        s?.sample_name ?? m.name,
      region:      m.region ?? '',
      sigun:       m.sigun ?? '',
      group:       getRegionGroup(m.region),
      elev,
      dist:        hubDistance(s?.min_dist),
      routeMetricSource: 'database',
      diff,
      time:        hubDuration(s?.dur_up),
      // Aggregate counts cannot prove that a file belongs to a complete,
      // reviewed route. GPX is offered only from a course-level policy check.
      gpx:         false,
      transit:     s?.has_transit === 1,
      transitNote: s?.has_transit === 1 ? '대중교통 접근 가능' : '자가용 권장',
      beginner:    false,
      sun:         elev >= 1500,
      pal:         m.pal ?? 'forest',
      slug:        m.slug ?? m.name,
      description: m.description?.replace('적합하며사계절', '적합하며 사계절') ?? null,
      seasons,
      tags:        [
        elev >= 1500 ? '고산' : '',
        s?.has_transit === 1 ? '대중교통' : '',
      ].filter(Boolean),
      pop:         elev, // proxy
    }
      })
    },
  })
}

export async function getMountainDetailSnapshot(slug: string) {
  const configured = Boolean(process.env.TURSO_DATABASE_URL && process.env.TURSO_AUTH_TOKEN)
  if (!configured) {
    noStore()
    return {
      mountain: staticMountainBySlug(slug),
      courses: [] as Array<typeof schema.courses.$inferSelect>,
      state: resolveHubDataState({ configured: false }),
    }
  }

  try {
    const { db } = await import('./index')
    const result = await loadMountainDetailFromReader({
      findMountain: async value => (await db.query.mountains.findFirst({
        where: (t, { or, eq }) => or(eq(t.slug, value), eq(t.name, value)),
      })) ?? null,
      findCourses: mountainId => db.select().from(schema.courses)
        .where(eq(schema.courses.mountain_id, mountainId))
        .orderBy(schema.courses.distance)
        .limit(20),
    }, slug, staticMountainBySlug)
    if (result.state !== 'database') noStore()
    return result
  } catch {
    noStore()
    return {
      mountain: staticMountainBySlug(slug),
      courses: [] as Array<typeof schema.courses.$inferSelect>,
      state: resolveHubDataState({ configured: true, failed: true }),
    }
  }
}
