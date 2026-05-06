import { useMemo } from 'react'
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, Cell,
} from 'recharts'

const COLORS = ['#2563EB', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#14B8A6', '#F97316']

const fmtY = (v) => {
  if (v >= 100000000) return `${(v / 100000000).toFixed(1)}억`
  if (v >= 10000000)  return `${Math.round(v / 10000000)}천만`
  if (v >= 100000)    return `${Math.round(v / 10000)}만`
  if (v >= 10000)     return `${(v / 10000).toFixed(1)}만`
  if (v >= 1000)      return `${Math.round(v / 1000)}천`
  return v
}

const fmtTip = (v) => v != null ? Number(v).toLocaleString('ko-KR') : '-'

function ChartCard({ title, children }) {
  return (
    <div style={{
      background: '#FFFFFF', borderRadius: 10, padding: '20px 16px 12px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.07)', flex: 1, minWidth: 0,
    }}>
      <p style={{ fontWeight: 700, fontSize: 14, color: '#1E293B', marginBottom: 16, paddingLeft: 4 }}>
        {title}
      </p>
      {children}
    </div>
  )
}

// ── 컬럼 타입 분석 ───────────────────────────────────────
function analyzeColumns(headers, data) {
  const sample = data.slice(0, 50)

  const numericCols = headers.filter(h => {
    const vals = sample.map(r => r[h]).filter(v => v !== '' && v != null)
    if (vals.length < 3) return false
    return vals.filter(v => !isNaN(Number(v)) && String(v).trim() !== '').length / vals.length > 0.7
  })

  const dateCols = headers.filter(h => {
    if (numericCols.includes(h)) return false
    const vals = sample.slice(0, 10).map(r => r[h]).filter(v => v !== '' && v != null)
    return vals.length > 0 && vals.filter(v => /^\d{4}-\d{2}/.test(String(v))).length === vals.length
  })

  const categoryCols = headers.filter(h => {
    if (numericCols.includes(h) || dateCols.includes(h)) return false
    const vals = data.map(r => r[h]).filter(v => v !== '' && v != null)
    const uniq = new Set(vals)
    return uniq.size >= 2 && uniq.size <= Math.min(50, data.length * 0.5)
  })

  const numWithSums = numericCols
    .map(h => ({ h, sum: data.reduce((s, r) => s + (Number(r[h]) || 0), 0) }))
    .sort((a, b) => b.sum - a.sum)

  return { numericCols, dateCols, categoryCols, numWithSums }
}

const getMonthKey = (val) => {
  const m = String(val).match(/^(\d{4}-\d{2})/)
  return m ? m[1] : String(val)
}

// ── 범용 세로 바차트 ─────────────────────────────────────
function GenericBarChart({ data, catCol, numCol, title }) {
  const chartData = useMemo(() => {
    const map = {}
    data.forEach(r => {
      const key = String(r[catCol] || '기타').substring(0, 20)
      map[key] = (map[key] || 0) + (Number(r[numCol]) || 0)
    })
    return Object.entries(map)
      .map(([name, val]) => ({ name, val }))
      .sort((a, b) => b.val - a.val)
      .slice(0, 8)
  }, [data, catCol, numCol])

  return (
    <ChartCard title={title}>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={chartData} margin={{ top: 4, right: 8, left: 0, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
          <XAxis dataKey="name" tick={{ fontSize: 10 }} />
          <YAxis tickFormatter={fmtY} tick={{ fontSize: 10 }} width={48} />
          <Tooltip formatter={fmtTip} labelStyle={{ fontWeight: 600 }} />
          <Bar dataKey="val" name={numCol} radius={[4, 4, 0, 0]}>
            {chartData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}

// ── 범용 가로 바차트 ─────────────────────────────────────
function GenericHBarChart({ data, catCol, numCol, title }) {
  const chartData = useMemo(() => {
    const map = {}
    data.forEach(r => {
      const key = String(r[catCol] || '기타').substring(0, 20)
      map[key] = (map[key] || 0) + (Number(r[numCol]) || 0)
    })
    return Object.entries(map)
      .map(([name, val]) => ({ name, val }))
      .sort((a, b) => b.val - a.val)
      .slice(0, 8)
  }, [data, catCol, numCol])

  return (
    <ChartCard title={title}>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={chartData} layout="vertical" margin={{ top: 4, right: 16, left: 4, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" horizontal={false} />
          <XAxis type="number" tickFormatter={fmtY} tick={{ fontSize: 10 }} />
          <YAxis type="category" dataKey="name" width={90} tick={{ fontSize: 10 }} />
          <Tooltip formatter={fmtTip} labelStyle={{ fontWeight: 600 }} />
          <Bar dataKey="val" name={numCol} radius={[0, 4, 4, 0]}>
            {chartData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}

// ── 범용 날짜별 추이 라인차트 ────────────────────────────
function GenericTrendChart({ data, dateCol, numCols, title }) {
  const chartData = useMemo(() => {
    const map = {}
    data.forEach(r => {
      const key = getMonthKey(r[dateCol])
      if (!map[key]) map[key] = { date: key }
      numCols.forEach(c => { map[key][c] = (map[key][c] || 0) + (Number(r[c]) || 0) })
    })
    return Object.values(map).sort((a, b) => a.date.localeCompare(b.date))
  }, [data, dateCol, numCols])

  return (
    <ChartCard title={title}>
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={chartData} margin={{ top: 4, right: 8, left: 0, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
          <XAxis dataKey="date" tick={{ fontSize: 10 }} />
          <YAxis tickFormatter={fmtY} tick={{ fontSize: 10 }} width={48} />
          <Tooltip formatter={fmtTip} labelStyle={{ fontWeight: 600 }} />
          <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
          {numCols.map((c, i) => (
            <Line key={c} dataKey={c} name={c} stroke={COLORS[i]} strokeWidth={2.5}
              dot={{ r: 3 }} activeDot={{ r: 5 }} strokeDasharray={i > 0 ? '5 3' : undefined} />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}

// ── 해외법인 전용 차트들 ─────────────────────────────────
const fmtHaeoeY = (v) => {
  if (v >= 100000) return `${Math.round(v / 10000)}억`
  if (v >= 10000)  return `${(v / 10000).toFixed(1)}억`
  if (v >= 1000)   return `${Math.round(v / 1000)}천`
  return v
}
const fmtHaeoeTip = (v) => v != null ? `${Number(v).toLocaleString('ko-KR')} 백만원` : '-'

function RegionChart({ data }) {
  const chartData = useMemo(() => {
    const map = {}
    data.forEach(r => {
      const region = r['지역'] || '기타'
      map[region] = (map[region] || 0) + (Number(r['연매출']) || 0)
    })
    return Object.entries(map).map(([지역, 매출]) => ({ 지역, 매출 })).sort((a, b) => b.매출 - a.매출)
  }, [data])

  return (
    <ChartCard title="지역별 매출">
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={chartData} margin={{ top: 4, right: 8, left: 0, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
          <XAxis dataKey="지역" tick={{ fontSize: 11 }} />
          <YAxis tickFormatter={fmtHaeoeY} tick={{ fontSize: 10 }} width={42} />
          <Tooltip formatter={fmtHaeoeTip} labelStyle={{ fontWeight: 600 }} />
          <Bar dataKey="매출" name="연매출" radius={[4, 4, 0, 0]}>
            {chartData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}

function QuarterlyChart({ data }) {
  const chartData = useMemo(() => (
    ['Q1', 'Q2', 'Q3', 'Q4'].map(q => ({
      분기: q,
      매출:    data.reduce((s, r) => s + (Number(r[`${q}매출`])     || 0), 0),
      영업이익: data.reduce((s, r) => s + (Number(r[`${q}영업이익`]) || 0), 0),
    }))
  ), [data])

  return (
    <ChartCard title="분기별 매출 추이">
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={chartData} margin={{ top: 4, right: 8, left: 0, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
          <XAxis dataKey="분기" tick={{ fontSize: 11 }} />
          <YAxis tickFormatter={fmtHaeoeY} tick={{ fontSize: 10 }} width={42} />
          <Tooltip formatter={fmtHaeoeTip} labelStyle={{ fontWeight: 600 }} />
          <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
          <Line dataKey="매출"    name="매출"    stroke="#2563EB" strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 6 }} />
          <Line dataKey="영업이익" name="영업이익" stroke="#10B981" strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 6 }} strokeDasharray="5 3" />
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}

function CorpProfitChart({ data }) {
  const chartData = useMemo(() => (
    data
      .map(r => ({
        name: (r['법인명'] || r['법인코드'] || '').replace(/POSCO INTL\s*/i, '').substring(0, 14),
        영업이익: Number(r['연영업이익']) || 0,
      }))
      .filter(r => r.영업이익 > 0)
      .sort((a, b) => b.영업이익 - a.영업이익)
      .slice(0, 10)
  ), [data])

  return (
    <ChartCard title="법인별 영업이익 Top 10">
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={chartData} layout="vertical" margin={{ top: 4, right: 16, left: 4, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" horizontal={false} />
          <XAxis type="number" tickFormatter={fmtHaeoeY} tick={{ fontSize: 10 }} />
          <YAxis type="category" dataKey="name" width={90} tick={{ fontSize: 10 }} />
          <Tooltip formatter={fmtHaeoeTip} labelStyle={{ fontWeight: 600 }} />
          <Bar dataKey="영업이익" name="영업이익" radius={[0, 4, 4, 0]}>
            {chartData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}

// ── 메인 컴포넌트 ────────────────────────────────────────
export default function ChartSection({ data, headers }) {
  if (!data.length) return null

  // 해외법인 파일
  if (headers.includes('연매출') && headers.includes('지역')) {
    return (
      <div style={{ padding: '20px 32px 0', display: 'flex', gap: 16 }}>
        <RegionChart data={data} />
        <QuarterlyChart data={data} />
        <CorpProfitChart data={data} />
      </div>
    )
  }

  // 범용 모드
  const { dateCols, categoryCols, numWithSums } = analyzeColumns(headers, data)
  const cat = categoryCols
  const num = numWithSums
  const date = dateCols

  if (!num.length || !cat.length) return null

  const charts = []

  // Chart 1: 첫 번째 카테고리 x 최대 합계 숫자컬럼 (세로 bar)
  charts.push(
    <GenericBarChart
      key="c1"
      data={data}
      catCol={cat[0]}
      numCol={num[0].h}
      title={`${cat[0]}별 ${num[0].h}`}
    />
  )

  // Chart 2: 날짜 추이 line (있으면) / 없으면 두 번째 카테고리 bar
  if (date[0]) {
    const trendNums = num.slice(0, 2).map(c => c.h)
    charts.push(
      <GenericTrendChart
        key="c2"
        data={data}
        dateCol={date[0]}
        numCols={trendNums}
        title={`${date[0]}별 추이`}
      />
    )
    // Chart 3: 두 번째 카테고리 가로 bar
    if (cat[1]) {
      charts.push(
        <GenericHBarChart
          key="c3"
          data={data}
          catCol={cat[1]}
          numCol={num[0].h}
          title={`${cat[1]}별 ${num[0].h} Top 8`}
        />
      )
    }
  } else {
    // 날짜 없음: 두 번째 카테고리 bar
    if (cat[1]) {
      charts.push(
        <GenericBarChart
          key="c2"
          data={data}
          catCol={cat[1]}
          numCol={num[0].h}
          title={`${cat[1]}별 ${num[0].h}`}
        />
      )
    }
    // Chart 3: 두 번째 숫자 컬럼 가로 bar
    if (num[1]) {
      charts.push(
        <GenericHBarChart
          key="c3"
          data={data}
          catCol={cat[0]}
          numCol={num[1].h}
          title={`${cat[0]}별 ${num[1].h} Top 8`}
        />
      )
    }
  }

  return (
    <div style={{ padding: '20px 32px 0', display: 'flex', gap: 16 }}>
      {charts.slice(0, 3)}
    </div>
  )
}
