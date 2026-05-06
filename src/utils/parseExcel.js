import * as XLSX from 'xlsx'

export async function parseExcelFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = (e) => {
      try {
        const workbook = XLSX.read(e.target.result, { type: 'array' })
        const sheetName = workbook.SheetNames[0]
        const sheet = workbook.Sheets[sheetName]

        // 모든 행을 배열로 읽기
        const allRows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' })

        // 헤더 행 탐지: 첫 15행 중 비어있지 않은 셀이 가장 많은 행
        let headerIdx = 0
        let maxNonEmpty = 0
        for (let i = 0; i < Math.min(allRows.length, 15); i++) {
          const nonEmpty = allRows[i].filter(c => c !== '' && c !== null && c !== undefined).length
          if (nonEmpty > maxNonEmpty) {
            maxNonEmpty = nonEmpty
            headerIdx = i
          }
        }

        const rawHeaders = allRows[headerIdx].map(h => String(h ?? '').trim())

        // 빈 헤더 제거 후 유효한 컬럼 인덱스 추출
        const validCols = rawHeaders
          .map((h, i) => ({ h, i }))
          .filter(({ h }) => h !== '')

        const headers = validCols.map(({ h }) => h)

        // 데이터 행 파싱 (빈 행 제거)
        const data = allRows
          .slice(headerIdx + 1)
          .filter(row => validCols.some(({ i }) => row[i] !== '' && row[i] !== null && row[i] !== undefined))
          .map(row => {
            const obj = {}
            validCols.forEach(({ h, i }) => {
              obj[h] = row[i] !== undefined ? row[i] : ''
            })
            return obj
          })

        resolve({ headers, data, sheetName })
      } catch (err) {
        reject(err)
      }
    }

    reader.onerror = () => reject(new Error('파일 읽기 실패'))
    reader.readAsArrayBuffer(file)
  })
}

export function formatNumber(value, unit = '') {
  const num = Number(value)
  if (isNaN(num)) return '-'
  return num.toLocaleString('ko-KR') + (unit ? ` ${unit}` : '')
}

export function sum(arr, key) {
  return arr.reduce((acc, row) => acc + (Number(row[key]) || 0), 0)
}

export function avg(arr, key) {
  if (!arr.length) return 0
  return sum(arr, key) / arr.length
}
