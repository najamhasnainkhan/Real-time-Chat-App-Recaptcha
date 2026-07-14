export default function NotFound() {
  return (
    <div className="flex h-screen items-center justify-center bg-slate-100 text-slate-700">
      <div className="rounded-xl bg-white px-8 py-6 shadow">
        <h1 className="mb-2 text-xl font-semibold">Page not found</h1>
        <p className="text-sm text-slate-500">
          The page you are looking for does not exist.
        </p>
        <a
          href="/chat"
          className="mt-4 inline-flex text-sm font-medium text-blue-600 hover:text-blue-700"
        >
          Go to chat
        </a>
      </div>
    </div>
  );
}
