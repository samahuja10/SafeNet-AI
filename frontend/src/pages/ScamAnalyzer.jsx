import { useState } from 'react'
import UploadBox from '../components/UploadBox'
import RiskMeter from '../components/RiskMeter'
import Table from '../components/Table'
import { analyzeScam } from '../services/scamService'
import { useApp } from '../context/AppContext'

export default function ScamAnalyzer() {
  const { scamHistory, setScamHistory, showToast } = useApp()
  const [audio, setAudio] = useState(null)
  const [transcript, setTranscript] = useState('')
  const [phone, setPhone] = useState('')
  const [result, setResult] = useState(null)

  const handleAnalyze = async () => {
    if (!phone && !transcript && !audio) {
      showToast('Provide phone, transcript, or audio to analyze', 'error')
      return
    }

    const res = await analyzeScam({ phone, transcript, audio: audio?.name })
    const newResult = {
      id: Date.now(),
      phone: phone || 'Unknown',
      risk: res.result.risk,
      confidence: res.result.confidence,
      keywords: res.result.keywords,
      action: res.result.action,
      date: new Date().toISOString().split('T')[0],
    }

    setResult(newResult)
    setScamHistory((prev) => [newResult, ...prev])
    showToast('Scam analysis completed')
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Scam Call Analyzer</h1>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="glass rounded-2xl p-6 space-y-4">
          <UploadBox label="Upload Audio" accept="audio/*" onFileChange={setAudio} />
          <textarea
            className="input min-h-32"
            placeholder="Paste transcript"
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
          />
          <input
            className="input"
            placeholder="Phone Number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <button className="btn-primary w-full" onClick={handleAnalyze}>Analyze</button>
        </div>

        <div className="glass rounded-2xl p-6">
          {result ? (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Result Card</h2>
              <RiskMeter value={result.risk} />
              <p><strong>Confidence:</strong> {result.confidence}%</p>
              <p><strong>Keywords Found:</strong> {result.keywords.join(', ')}</p>
              <p><strong>Suggested Action:</strong> {result.action}</p>
            </div>
          ) : (
            <p className="text-slate-400">No analysis yet.</p>
          )}
        </div>
      </div>

      <div>
        <h2 className="mb-4 text-xl font-semibold">History</h2>
        <Table
          columns={[
            { key: 'phone', label: 'Phone' },
            { key: 'risk', label: 'Risk' },
            { key: 'confidence', label: 'Confidence' },
            { key: 'keywords', label: 'Keywords' },
            { key: 'action', label: 'Action' },
            { key: 'date', label: 'Date' },
          ]}
          data={scamHistory}
        />
      </div>
    </div>
  )
}
