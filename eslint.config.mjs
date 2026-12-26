import next from 'eslint-config-next/core-web-vitals'

const config = [
  ...next,
  // React Compiler 전용 규칙은 컴파일러를 쓰지 않는 코드에는 경고로만 둡니다.
  { rules: { 'react-hooks/set-state-in-effect': 'warn', 'react-hooks/purity': 'warn' } },
]

export default config
