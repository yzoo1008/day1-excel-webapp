import { useMemo } from 'react'

function Card({ icon, iconBg, label, value, sub }) {
  return (
    <div style={{
      background: '#FFFFFF', borderRadius: 10, padding: '20px 24px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.07)',
      display: 'flex', alignItems: 'center', gap: 16, flex: 1, minWidth: 0,
    }}>
      <div style={{
        width: 52, height: 52, borderRadius: 12, background: iconBg,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 22, flexShrink: 0,
      }}>
        {icon}
      </div>
      <div style={{ minWidth: 0 }}>
        <p style={{ color: '#64748B', fontSize: 12, fontWeight: 500, marginBottom: 4 }}>{label}</p>
        <p style={{ color: '#1E293B', fontSize: 22, fontWeight: 700, lineHeight: 1.2 }}>{value}</p>
        {sub && <p style={{ color: '#94A3B8', fontSize: 11, marginTop: 3 }}>{sub}</p>}
      </div>
    </div>
  )
}

function detectNumericCols(headers, data) {
  const sample = data.slice(0, 30)
  return headers.filter(h => {
    const vals = sample.map(r => r[h]).filter(v => v !== '' && v != null)
    if (vals.length < 3) return false
    return vals.filter(v => !isNaN(Number(v)) && String(v).trim() !== '').length / vals.length > 0.7
  })
}

const CARD_ICONS  = ['📊', '📉', '📋']
const CARD_COLORS = ['#EFF6FF', '#ECFDF5', '#FFF7ED']

export default function KpiCards({ data, headers }) {
  const cards = useMemo(() => {
    if (!data.length) return []

    const fmt = (n) => n >= 10000
      ? `${(n / 10000).toLocaleString('ko-KR', { maximumFractionDigits: 1 })}억`
      : n.toLocaleString('ko-KR')

    // ── 해외법인 파일 ──
    if (headers.includes('연매출') && headers.includes('연영업이익')) {
      const totalSales  = data.reduce((s, r) => s + (Number(r['연매출'])     || 0), 0)
      const totalProfit = data.reduce((s, r) => s + (Number(r['연영업이익']) || 0), 0)
      const margins = data
        .filter(r => Number(r['연매출']) > 0)
        .map(r => (Number(r['연영업이익']) / Number(r['연매출'])) * 100)
      const avgMargin = margins.length ? margins.reduce((a, b) => a + b, 0) / margins.length : 0
      return [
        { icon: '💰', iconBg: '#EFF6FF', label: '총 매출',        value: `₩ ${fmt(totalSales)}`,       sub: '단위: 백만원' },
        { icon: '📈', iconBg: '#ECFDF5', label: '총 영업이익',     value: `₩ ${fmt(totalProfit)}`,      sub: '단위: 백만원' },
        { icon: '%',  iconBg: '#FFF7ED', label: '평균 영업이익률', value: `${avgMargin.toFixed(1)}%`,   sub: '영업이익 / 매출' },
        { icon: '🏢', iconBg: '#F5F3FF', label: '법인 수',         value: `${data.length.toLocaleString()} 개`, sub: '조회된 법인' },
      ]
    }

    // ── 범용 파일: 숫자형 컬럼 자동 감지 ──
    const numericCols = detectNumericCols(headers, data)
    const topCols = numericCols
      .map(h => ({ h, sum: data.reduce((s, r) => s + (Number(r[h]) || 0), 0) }))
      .sort((a, b) => b.sum - a.sum)
      .slice(0, 3)

    const result = topCols.map((c, i) => ({
      icon: CARD_ICONS[i], iconBg: CARD_COLORS[i],
      label: c.h,
      value: c.sum.toLocaleString('ko-KR'),
      sub: '합계',
    }))

    result.push({
      icon: '📋', iconBg: '#F5F3FF',
      label: '데이터 수',
      value: `${data.length.toLocaleString()} 건`,
      sub: '조회된 행',
    })

    return result
  }, [data, headers])

  if (!cards.length) return null

  return (
    <div style={{ padding: '20px 32px 0', display: 'flex', gap: 16 }}>
      {cards.map((c, i) => <Card key={i} {...c} />)}
    </div>
  )
}
