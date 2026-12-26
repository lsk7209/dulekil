/** 화면에 표시하는 값의 공통 표기 규칙 */

/** 시군 값이 이미 시도명으로 시작하면("서울" + "서울/고양") 시도를 반복하지 않는다. */
export function regionLabel(region?: string | null, sigun?: string | null): string {
  if (region && sigun && sigun.startsWith(region)) return sigun
  return [region, sigun].filter(Boolean).join(' ')
}

/** 반올림하면 0.0km가 되는 짧은 등록 구간은 "0.1km 미만"으로 표시한다. */
export function distanceText(km: number): string {
  return km < 0.05 ? '0.1km 미만' : `${km.toFixed(1)}km`
}
