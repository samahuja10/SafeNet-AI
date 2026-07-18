export default function AccessDenied() {
  return (
    <section className="section py-16">
      <div className="mx-auto max-w-2xl">
        <div className="glass p-8 rounded-2xl cyber-card-hover">
          <h1 className="text-3xl font-bold">Access Denied</h1>
          <p className="mt-3 text-slate-300">
            You do not have permission to view this page.
          </p>
          <p className="mt-2 text-sm text-slate-400">
            Please contact the administrator if you believe this is an error.
          </p>
        </div>
      </div>
    </section>
  );
}

