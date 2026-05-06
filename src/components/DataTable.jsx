import { useState, useMemo } from 'react'

const NUM_KEYS = ['연매출', '연영업이익', 'Q1매출', 'Q2매출', 'Q3매출', 'Q4매출', 'Q1영업이익', 'Q2영업이익', 'Q3영업이익', 'Q4영업이익']

function isNumericKey(key) {
  return NUM_KEYS.some(k => key.includes(k.replace('Q1', '').replace('Q2', '').replace('Q3', '').replace('Q4', '')))
    || /매출|이익|금액|수량|비율/.test(key)
}

function fmtCell(key, val) {
  const n = Number(val)
  if (val === '' || val == null) return '-'
  if (!isNaN(n) && isNumericKey(key)) return n.toLocaleString('ko-KR')
  return String(val)
}

export default function DataTable({ data, headers, searchTerm, setSearchTerm, filterRegion, setFilterRegion, filterGrade, setFilterGrade }) {
  const [sortKey, setSortKey] = useState(null)
  const [sortDir, setSortDir] = useState('asc')
  const [page, setPage] = useState(1)
  const PAGE_SIZE = 20

  const regions  = useMemo(() => ['전체', ...new Set(data.map(r => r['지역']).filter(Boolean))], [data])
  const grades   = useMemo(() => ['전체', ...new Set(data.map(r => r['투자등급']).filter(Boolean))], [data])

  const handleSort = (key) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortKey(key); setSortDir('asc') }
    setPage(1)
  }

  const filtered = useMemo(() => {
    let rows = data
    if (searchTerm) {
      const q = searchTerm.toLowerCase()
      rows = rows.filter(r => Object.values(r).some(v => String(v).toLowerCase().includes(q)))
    }
    if (filterRegion && filterRegion !== '전체') rows = rows.filter(r => r['지역'] === filterRegion)
    if (filterGrade  && filterGrade  !== '전체') rows = rows.filter(r => r['투자등급'] === filterGrade)
    if (sortKey) {
      rows = [...rows].sort((a, b) => {
        const av = a[sortKey], bv = b[sortKey]
        const an = Number(av), bn = Number(bv)
        const cmp = !isNaN(an) && !isNaN(bn) ? an - bn : String(av).localeCompare(String(bv), 'ko')
        return sortDir === 'asc' ? cmp : -cmp
      })
    }
    return rows
  }, [data, searchTerm, filterRegion, filterGrade, sortKey, sortDir])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const selStyle = {
    border: '1px solid #CBD5E1', borderRadius: 7, padding: '8px 12px',
    fontSize: 13, background: '#FFFFFF', color: '#1E293B', outline: 'none',
    cursor: 'pointer',
  }

  return (
    <div style={{ padding: '20px 32px 32px' }}>
      {/* Toolbar */}
      <div style={{
        background: '#FFFFFF', borderRadius: 10,
        boxShadow: '0 2px 8px rgba(0,0,0,0.07)',
        padding: '16px 20px', marginBottom: 12,
        display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap',
      }}>
        <span style={{ fontWeight: 700, fontSize: 14, color: '#1E293B', marginRight: 4 }}>
          데이터 테이블
        </span>
        <span style={{ color: '#64748B', fontSize: 12, marginRight: 'auto' }}>
          {filtered.length} / {data.length} 건
        </span>

        <input
          type="text"
          placeholder="검색..."
          value={searchTerm}
          onChange={e => { setSearchTerm(e.target.value); setPage(1) }}
          style={{
            border: '1px solid #CBD5E1', borderRadius: 7, padding: '8px 12px',
            fontSize: 13, width: 180, outline: 'none', color: '#1E293B',
          }}
        />

        <select value={filterRegion || '전체'} onChange={e => { setFilterRegion(e.target.value); setPage(1) }} style={selStyle}>
          {regions.map(r => <option key={r}>{r}</option>)}
        </select>

        {grades.length > 2 && (
          <select value={filterGrade || '전체'} onChange={e => { setFilterGrade(e.target.value); setPage(1) }} style={selStyle}>
            {grades.map(g => <option key={g}>{g}</option>)}
          </select>
        )}
      </div>

      {/* Table */}
      <div style={{
        background: '#FFFFFF', borderRadius: 10,
        boxShadow: '0 2px 8px rgba(0,0,0,0.07)',
        overflow: 'auto',
      }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
          <thead>
            <tr style={{ background: '#1E3A5F' }}>
              {headers.map(h => (
                <th
                  key={h}
                  onClick={() => handleSort(h)}
                  style={{
                    padding: '10px 12px', color: '#FFFFFF', fontWeight: 600,
                    textAlign: isNumericKey(h) ? 'right' : 'left',
                    whiteSpace: 'nowrap', cursor: 'pointer', userSelect: 'none',
                    borderRight: '1px solid rgba(255,255,255,0.08)',
                  }}
                >
                  {h}
                  {sortKey === h ? (sortDir === 'asc' ? ' ▲' : ' ▼') : ''}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paged.map((row, ri) => (
              <tr
                key={ri}
                style={{ background: ri % 2 === 0 ? '#FFFFFF' : '#F8FAFC' }}
                onMouseEnter={e => e.currentTarget.style.background = '#EFF6FF'}
                onMouseLeave={e => e.currentTarget.style.background = ri % 2 === 0 ? '#FFFFFF' : '#F8FAFC'}
              >
                {headers.map(h => (
                  <td
                    key={h}
                    style={{
                      padding: '8px 12px',
                      color: '#334155',
                      textAlign: isNumericKey(h) ? 'right' : 'left',
                      borderBottom: '1px solid #F1F5F9',
                      borderRight: '1px solid #F1F5F9',
                      whiteSpace: 'nowrap',
                      maxWidth: 200,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                    title={String(row[h] ?? '')}
                  >
                    {fmtCell(h, row[h])}
                  </td>
                ))}
              </tr>
            ))}
            {paged.length === 0 && (
              <tr>
                <td colSpan={headers.length} style={{ padding: 40, textAlign: 'center', color: '#94A3B8' }}>
                  검색 결과가 없습니다.
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            gap: 6, padding: '12px 20px', borderTop: '1px solid #F1F5F9',
          }}>
            <button onClick={() => setPage(1)} disabled={page === 1} style={pgBtn}>«</button>
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} style={pgBtn}>‹</button>
            {Array.from({ length: Math.min(7, totalPages) }, (_, i) => {
              const p = Math.max(1, Math.min(totalPages - 6, page - 3)) + i
              return (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  style={{ ...pgBtn, background: p === page ? '#2563EB' : '#FFFFFF', color: p === page ? '#FFFFFF' : '#475569' }}
                >
                  {p}
                </button>
              )
            })}
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} style={pgBtn}>›</button>
            <button onClick={() => setPage(totalPages)} disabled={page === totalPages} style={pgBtn}>»</button>
          </div>
        )}
      </div>
    </div>
  )
}

const pgBtn = {
  border: '1px solid #CBD5E1', borderRadius: 6, padding: '5px 10px',
  fontSize: 13, cursor: 'pointer', background: '#FFFFFF', color: '#475569',
  minWidth: 32, transition: 'all 0.15s',
}
