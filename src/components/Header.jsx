const today = new Date().toLocaleDateString('ko-KR', { year: 'numeric', month: '2-digit', day: '2-digit' })

export default function Header({ fileName }) {
  return (
    <header style={{
      background: 'linear-gradient(135deg, #1E3A5F 0%, #2E5C8A 100%)',
      padding: '0 32px',
      height: 64,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      boxShadow: '0 2px 12px rgba(0,0,0,0.2)',
      position: 'sticky',
      top: 0,
      zIndex: 100,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <span style={{ fontSize: 22, lineHeight: 1 }}>📊</span>
        <span style={{
          color: '#FFFFFF',
          fontSize: 20,
          fontWeight: 700,
          letterSpacing: '-0.3px',
        }}>
          해외법인 실적 대시보드
        </span>
        {fileName && (
          <span style={{
            background: 'rgba(255,255,255,0.15)',
            color: '#BDD7EE',
            fontSize: 12,
            padding: '3px 10px',
            borderRadius: 20,
            marginLeft: 4,
          }}>
            {fileName}
          </span>
        )}
      </div>
      <div style={{ color: '#BDD7EE', fontSize: 13 }}>
        기준일: {today}
      </div>
    </header>
  )
}
