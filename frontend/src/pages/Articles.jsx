import articles from '../data/articles.json'

export default function Articles() {
  return (
    <section className="section py-16">
      <h1 className="text-3xl font-bold">Articles</h1>
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {articles.map((article) => (
          <div key={article.id} className="glass rounded-2xl p-6">
            <p className="text-sm text-blue-300">{article.category}</p>
            <h2 className="mt-2 text-xl font-semibold">{article.title}</h2>
            <p className="mt-3 text-slate-300">{article.description}</p>
            <button className="btn-secondary mt-4">Read More</button>
          </div>
        ))}
      </div>
    </section>
  )
}
