import { useState, useMemo } from 'react'
import Header from './components/Header'
import UploadArea from './components/UploadArea'
import KpiCards from './components/KpiCards'
import ChartSection from './components/ChartSection'
import DataTable from './components/DataTable'
import { parseExcelFile } from './utils/parseExcel'

export default function App() {
  const [data, setData] = useState([])
  const [headers, setHeaders] = useState([])
  const [fileName, setFileName] = useState('')
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterRegion, setFilterRegion] = useState('전체')
  const [filterGrade, setFilterGrade] = useState('전체')

  const handleFileUpload = async (file) => {
    setLoading(true)
    try {
      const { headers, data } = await parseExcelFile(file)
      setHeaders(headers)
      setData(data)
      setFileName(file.name)
      setSearchTerm('')
      setFilterRegion('전체')
      setFilterGrade('전체')
    } catch (err) {
      alert('파일을 읽는 중 오류가 발생했습니다: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  const hasData = data.length > 0

  return (
    <div style={{ minHeight: '100vh', background: '#F1F5F9', fontFamily: "'Pretendard', 'Noto Sans KR', sans-serif" }}>
      <Header fileName={fileName} />
      <UploadArea onUpload={handleFileUpload} loading={loading} />

      {hasData && (
        <>
          <KpiCards data={data} headers={headers} />
          <ChartSection data={data} headers={headers} />
          <DataTable
            data={data}
            headers={headers}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            filterRegion={filterRegion}
            setFilterRegion={setFilterRegion}
            filterGrade={filterGrade}
            setFilterGrade={setFilterGrade}
          />
        </>
      )}

      {!hasData && !loading && (
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          justifyContent: 'center', padding: '80px 32px', color: '#94A3B8',
        }}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>📊</div>
          <p style={{ fontSize: 18, fontWeight: 600, color: '#64748B', marginBottom: 8 }}>
            엑셀 파일을 업로드하면 대시보드가 표시됩니다
          </p>
          <p style={{ fontSize: 14 }}>
            지역별 매출, 분기별 추이, 법인별 영업이익 차트와 상세 데이터 테이블을 확인할 수 있습니다
          </p>
        </div>
      )}
    </div>
  )
}
