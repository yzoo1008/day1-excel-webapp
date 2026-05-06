import { useRef, useState } from 'react'

export default function UploadArea({ onUpload, loading }) {
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)

  const handleFile = (file) => {
    if (!file) return
    if (!file.name.match(/\.(xlsx|xls)$/i)) {
      alert('.xlsx 또는 .xls 파일만 업로드 가능합니다.')
      return
    }
    onUpload(file)
  }

  const onDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    handleFile(file)
  }

  return (
    <div style={{ padding: '24px 32px 0' }}>
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        style={{
          background: dragging ? '#EFF6FF' : '#FFFFFF',
          border: `2px dashed ${dragging ? '#2563EB' : '#CBD5E1'}`,
          borderRadius: 10,
          padding: '28px 32px',
          display: 'flex',
          alignItems: 'center',
          gap: 20,
          transition: 'all 0.2s',
          cursor: 'pointer',
        }}
        onClick={() => inputRef.current?.click()}
      >
        <div style={{
          width: 48, height: 48,
          background: '#EFF6FF',
          borderRadius: 10,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 22, flexShrink: 0,
        }}>
          📂
        </div>

        <div style={{ flex: 1 }}>
          <p style={{ fontWeight: 600, color: '#1E293B', fontSize: 15, marginBottom: 4 }}>
            엑셀 파일 업로드
          </p>
          <p style={{ color: '#64748B', fontSize: 13 }}>
            .xlsx 파일을 선택하거나 여기에 끌어다 놓으세요 (첫 번째 시트를 자동으로 읽습니다)
          </p>
        </div>

        <button
          disabled={loading}
          onClick={(e) => { e.stopPropagation(); inputRef.current?.click() }}
          style={{
            background: loading ? '#94A3B8' : '#2563EB',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: 7,
            padding: '10px 22px',
            fontSize: 14,
            fontWeight: 600,
            flexShrink: 0,
            transition: 'background 0.2s',
          }}
        >
          {loading ? '읽는 중...' : '파일 선택'}
        </button>

        <input
          ref={inputRef}
          type="file"
          accept=".xlsx,.xls"
          style={{ display: 'none' }}
          onChange={(e) => handleFile(e.target.files[0])}
        />
      </div>
    </div>
  )
}
