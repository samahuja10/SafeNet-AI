import { useState } from 'react'
import UploadBox from '../components/UploadBox'
import { detectCurrency } from '../services/currencyService'
import { useApp } from '../context/AppContext'
import Table from '../components/Table'
import RiskMeter from '../components/RiskMeter'

export default function CurrencyDetector() {
  const { currencyScans, setCurrencyScans, showToast } = useApp()
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [result, setResult] = useState(null)

  const handleFileChange = (selectedFile) => {
    setFile(selectedFile)
    if (selectedFile) setPreview(URL.createObjectURL(selectedFile))
  }

  const handleScan = async () => {
    if (!file) {
      showToast('Please upload a currency image', 'error')
      return
    }

    const res = await detectCurrency({ fileName: file.name })
    const scan = {
      id: Date.now(),
      fileName: file.name,
      result: res.result.result,
      confidence: res.result.confidence,
      date: new Date().toISOString().split('T')[0],
    }

    setResult(res.result)
    setCurrencyScans((prev) => [scan, ...prev])
    showToast('Currency scan completed')
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Fake Currency Detector</h1>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="glass rounded-2xl p-6 space-y-4">
          <UploadBox label="Upload Currency Image" accept="image/*" onFileChange={handleFileChange} />
          {preview && <img src={preview} alt="preview" className="h-64 w-full rounded-2xl object-cover" />}
          <button className="btn-primary w-full" onClick={handleScan}>Scan</button>
        </div>

        <div className="glass rounded-2xl p-6">
          {result ? (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Detection Result</h2>
              <p><strong>Status:</strong> {result.result}</p>
              <RiskMeter value={result.confidence} />
              <p><strong>Suspicious Areas:</strong> {result.suspiciousAreas.join(', ')}</p>
            </div>
          ) : (
            <p className="text-slate-400">No scan yet.</p>
          )}
        </div>
      </div>

      <Table
        columns={[
          { key: 'fileName', label: 'File' },
          { key: 'result', label: 'Result' },
          { key: 'confidence', label: 'Confidence' },
          { key: 'date', label: 'Date' },
        ]}
        data={currencyScans}
      />
    </div>
  )
}
