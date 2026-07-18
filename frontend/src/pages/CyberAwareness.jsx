export default function CyberAwareness() {
  const quizzes = [
    { id: 1, title: 'Phishing Basics Quiz', score: '8/10' },
    { id: 2, title: 'Safe Payments Quiz', score: 'Pending' },
  ]

  return (
    <section className="section py-16">
      <h1 className="text-3xl font-bold">Cyber Awareness</h1>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="glass rounded-2xl p-6 lg:col-span-2">
          <h2 className="text-xl font-semibold">Learning Resources</h2>
          <div className="mt-4 space-y-4">
            <div className="rounded-xl bg-white/5 p-4">Article: Protect your OTP and PIN from phishing scams.</div>
            <div className="rounded-xl bg-white/5 p-4">Video: How scam callers create urgency and panic.</div>
            <div className="rounded-xl bg-white/5 p-4">Guide: Verifying government and banking communication safely.</div>
          </div>
        </div>

        <div className="glass rounded-2xl p-6">
          <h2 className="text-xl font-semibold">Quiz Cards</h2>
          <div className="mt-4 space-y-3">
            {quizzes.map((quiz) => (
              <div key={quiz.id} className="rounded-xl bg-white/5 p-4">
                <h3>{quiz.title}</h3>
                <p className="text-sm text-slate-400">Status: {quiz.score}</p>
                <button className="btn-secondary mt-3">Start Quiz</button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="glass mt-6 rounded-2xl p-6">
        <h2 className="text-xl font-semibold">Certificates Section</h2>
        <p className="mt-2 text-slate-300">Complete awareness modules to unlock frontend demo certificates.</p>
        <button className="btn-primary mt-4">Download Sample Certificate</button>
      </div>
    </section>
  )
}
