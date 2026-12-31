import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Code2,
  ExternalLink,
  History,
  Loader2,
  Search,
  Server,
  Sparkles,
  FileWarning,
  ArrowLeft,
} from "lucide-react";

const SAMPLE_REPORT = {
  id: "ENV-104",
  issue: {
    title: "Login crashes with 500 error on Node 22",
    repoUrl: "https://github.com/vanman2007-pixel/envoyr",
    description:
      "After clicking Sign In with valid credentials, the server throws an unhandled TypeError in the auth middleware and returns a 500 Internal Server Error.",
    environment: "Windows 11, Node.js v22.1.0, Express 4.18",
  },
  analysis: {
    category: "Authentication / Runtime",
    severity: "High",
    priority: "P1",
    summary:
      "The authentication middleware appears to fail when verifying session tokens on Node 22, likely due to a deprecated crypto or cookie parser behavior.",
    missingDetails: [
      "Full stack trace from the Express server logs",
      "Steps to reproduce on a clean browser session",
      "Exact version of jsonwebtoken / bcrypt installed",
    ],
    possibleCauses: [
      "Incompatible version of bcrypt or crypto API changes in Node 22",
      "Missing JWT_SECRET environment variable in local .env",
      "Malformed cookie header passed by the client",
    ],
  },
  mappedFiles: [
    {
      path: "server/core/routes/auth.js",
      reason: "Handles POST /login and invokes token generation.",
      confidence: "94%",
    },
    {
      path: "server/core/middleware/verifyToken.js",
      reason: "Contains token verification logic matching the 500 error keyword.",
      confidence: "88%",
    },
    {
      path: "package.json",
      reason: "Lists Node engine requirements and auth dependency versions.",
      confidence: "72%",
    },
  ],
  research: [
    {
      title: "Node.js v22 Release Notes – Breaking Crypto Changes",
      url: "https://nodejs.org/en/blog/release/v22.0.0",
      snippet: "Updated OpenSSL defaults may reject legacy cipher/hash options.",
    },
    {
      title: "Express 4.x Error Handling for Async Middleware",
      url: "https://expressjs.com/en/guide/error-handling.html",
      snippet: "Unhandled promise rejections require explicit next(err) forwarding.",
    },
  ],
  environmentCheck: {
    status: "Mismatch Detected",
    reported: "Node.js v22.1.0 (Windows 11)",
    expected: "Node.js v20.x LTS (Linux/Windows)",
    notes: "Repo CI targets Node 20 LTS. Running on Node 22 may cause native addon issues.",
  },
  history: [
    {
      id: "ENV-089",
      title: "Auth middleware crashes on missing JWT_SECRET",
      similarity: "81% match",
      resolution: "Added startup validation for .env keys in server/core/index.js.",
    },
    {
      id: "ENV-052",
      title: "bcrypt native binding error after Node upgrade",
      similarity: "68% match",
      resolution: "Switched to bcryptjs or rebuilt native modules on Node 20 LTS.",
    },
  ],
};

export default function App() {
  const [view, setView] = useState("form"); // "form" | "loading" | "error" | "report"
  const [errorMsg, setErrorMsg] = useState("");
  const [solution, setSolution] = useState("");
  const [savedSolution, setSavedSolution] = useState(null);

  const [form, setForm] = useState({
    title: "",
    description: "",
    repoUrl: "",
    os: "Windows 11",
    runtime: "Node.js v22.1.0",
    dependencies: "Express 4.18",
  });

  const handleSubmit = (e, simulateError = false) => {
    if (e) e.preventDefault();
    setView("loading");
    setErrorMsg("");

    setTimeout(() => {
      if (simulateError) {
        setErrorMsg("Could not reach the analysis backend. Please check the server or retry.");
        setView("error");
      } else {
        setView("report");
      }
    }, 1200);
  };

  const handleFillSample = () => {
    setForm({
      title: SAMPLE_REPORT.issue.title,
      description: SAMPLE_REPORT.issue.description,
      repoUrl: SAMPLE_REPORT.issue.repoUrl,
      os: "Windows 11",
      runtime: "Node.js v22.1.0",
      dependencies: "Express 4.18",
    });
  };

  const handleSaveSolution = (e) => {
    e.preventDefault();
    if (!solution.trim()) return;
    setSavedSolution(solution.trim());
    setSolution("");
  };

  return (
    <div className="min-h-screen bg-stone-50 text-slate-900">
      {/* Header */}
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-sm font-bold text-white">
              E
            </div>
            <div>
              <h1 className="text-lg font-semibold leading-tight">Envoyr</h1>
              <p className="text-xs text-slate-500">Don&apos;t just find bugs. Understand them.</p>
            </div>
          </div>
          {view !== "form" && (
            <button
              onClick={() => setView("form")}
              className="flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-stone-100"
            >
              <ArrowLeft className="h-4 w-4" />
              New Issue
            </button>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-8">
        {/* 1. SUBMIT FORM */}
        {view === "form" && (
          <div className="mx-auto max-w-2xl rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold">Submit a Bug Report</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Envoyr will analyse the issue, map it to repo files, check docs, and flag environment mismatches.
                </p>
              </div>
              <button
                type="button"
                onClick={handleFillSample}
                className="shrink-0 rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-stone-100"
              >
                Fill Sample
              </button>
            </div>

            <form onSubmit={(e) => handleSubmit(e, false)} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Bug Title
                </label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Login crashes with 500 error on Node 22"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  GitHub Repository URL
                </label>
                <input
                  required
                  type="url"
                  placeholder="https://github.com/username/repo"
                  value={form.repoUrl}
                  onChange={(e) => setForm({ ...form, repoUrl: e.target.value })}
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Bug Description
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder="Describe what happened, steps to reproduce, or paste an error message..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">OS</label>
                  <input
                    type="text"
                    value={form.os}
                    onChange={(e) => setForm({ ...form, os: e.target.value })}
                    className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Runtime</label>
                  <input
                    type="text"
                    value={form.runtime}
                    onChange={(e) => setForm({ ...form, runtime: e.target.value })}
                    className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Dependencies</label>
                  <input
                    type="text"
                    value={form.dependencies}
                    onChange={(e) => setForm({ ...form, dependencies: e.target.value })}
                    className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="submit"
                  className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
                >
                  Investigate Issue
                </button>
                <button
                  type="button"
                  onClick={() => handleSubmit(null, true)}
                  className="rounded-lg border border-stone-300 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-stone-100"
                >
                  Test Error State
                </button>
              </div>
            </form>
          </div>
        )}

        {/* 2. LOADING STATE */}
        {view === "loading" && (
          <div className="mx-auto max-w-md rounded-2xl border border-stone-200 bg-white p-10 text-center shadow-sm">
            <Loader2 className="mx-auto h-8 w-8 animate-spin text-slate-700" />
            <h2 className="mt-4 text-lg font-semibold">Investigating your issue...</h2>
            <p className="mt-1 text-sm text-slate-500">
              Running AI analysis, mapping repository files, checking docs, and comparing environments.
            </p>
          </div>
        )}

        {/* 3. ERROR STATE */}
        {view === "error" && (
          <div className="mx-auto max-w-md rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
            <AlertCircle className="mx-auto h-8 w-8 text-red-600" />
            <h2 className="mt-3 text-lg font-semibold text-red-900">Investigation Failed</h2>
            <p className="mt-1 text-sm text-red-700">{errorMsg}</p>
            <div className="mt-5 flex justify-center gap-3">
              <button
                onClick={() => handleSubmit(null, false)}
                className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
              >
                Retry Investigation
              </button>
              <button
                onClick={() => setView("form")}
                className="rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-800 hover:bg-red-100"
              >
                Edit Form
              </button>
            </div>
          </div>
        )}

        {/* 4. REPORT SCREEN */}
        {view === "report" && (
          <div className="space-y-6">
            {/* Top Banner */}
            <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-medium">
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-700">
                    {SAMPLE_REPORT.id}
                  </span>
                  <span className="rounded-full bg-amber-100 px-2.5 py-1 text-amber-800">
                    Severity: {SAMPLE_REPORT.analysis.severity}
                  </span>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-emerald-800">
                    {SAMPLE_REPORT.analysis.category}
                  </span>
                </div>
                <span className="text-xs text-slate-500">
                  {form.os} • {form.runtime}
                </span>
              </div>
              <h2 className="mt-3 text-2xl font-semibold">
                {form.title || SAMPLE_REPORT.issue.title}
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                {form.description || SAMPLE_REPORT.issue.description}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {/* AI Analysis */}
              <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
                <div className="mb-3 flex items-center gap-2 font-semibold">
                  <Sparkles className="h-4 w-4 text-slate-700" />
                  AI Analysis (Nebius)
                </div>
                <p className="text-sm text-slate-700">{SAMPLE_REPORT.analysis.summary}</p>
                <h3 className="mt-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Possible Causes
                </h3>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">
                  {SAMPLE_REPORT.analysis.possibleCauses.map((cause, i) => (
                    <li key={i}>{cause}</li>
                  ))}
                </ul>
              </section>

              {/* Missing Details */}
              <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
                <div className="mb-3 flex items-center gap-2 font-semibold">
                  <FileWarning className="h-4 w-4 text-amber-600" />
                  Missing Details to Check
                </div>
                <ul className="space-y-2 text-sm text-slate-700">
                  {SAMPLE_REPORT.analysis.missingDetails.map((item, i) => (
                    <li key={i} className="flex items-start gap-2 rounded-lg bg-stone-50 p-2.5">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>

              {/* Code Mapping */}
              <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
                <div className="mb-3 flex items-center gap-2 font-semibold">
                  <Code2 className="h-4 w-4 text-slate-700" />
                  Mapped Repository Files
                </div>
                <div className="space-y-3">
                  {SAMPLE_REPORT.mappedFiles.map((file, i) => (
                    <div key={i} className="rounded-lg border border-stone-200 p-3">
                      <div className="flex items-center justify-between gap-2">
                        <code className="text-xs font-semibold text-slate-900">{file.path}</code>
                        <span className="text-xs text-emerald-700">{file.confidence}</span>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">{file.reason}</p>
                    </div>
                  ))}
                </div>
              </section>

              {/* Environment Check */}
              <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
                <div className="mb-3 flex items-center gap-2 font-semibold">
                  <Server className="h-4 w-4 text-slate-700" />
                  Environment Check
                </div>
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm">
                  <p className="font-medium text-amber-900">
                    {SAMPLE_REPORT.environmentCheck.status}
                  </p>
                  <p className="mt-2 text-xs text-amber-800">
                    <strong>Reported:</strong> {SAMPLE_REPORT.environmentCheck.reported}
                  </p>
                  <p className="mt-1 text-xs text-amber-800">
                    <strong>Expected:</strong> {SAMPLE_REPORT.environmentCheck.expected}
                  </p>
                  <p className="mt-2 text-xs text-slate-700">
                    {SAMPLE_REPORT.environmentCheck.notes}
                  </p>
                </div>
              </section>

              {/* Research Links */}
              <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
                <div className="mb-3 flex items-center gap-2 font-semibold">
                  <Search className="h-4 w-4 text-slate-700" />
                  Research & Documentation (Tavily)
                </div>
                <div className="space-y-3">
                  {SAMPLE_REPORT.research.map((doc, i) => (
                    <a
                      key={i}
                      href={doc.url}
                      target="_blank"
                      rel="noreferrer"
                      className="block rounded-lg border border-stone-200 p-3 hover:bg-stone-50"
                    >
                      <div className="flex items-center justify-between gap-2 text-sm font-medium text-slate-900">
                        <span>{doc.title}</span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      </div>
                      <p className="mt-1 text-xs text-slate-600">{doc.snippet}</p>
                    </a>
                  ))}
                </div>
              </section>

              {/* Historical Memory */}
              <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
                <div className="mb-3 flex items-center gap-2 font-semibold">
                  <History className="h-4 w-4 text-slate-700" />
                  Similar Past Issues
                </div>
                <div className="space-y-3">
                  {SAMPLE_REPORT.history.map((item, i) => (
                    <div key={i} className="rounded-lg border border-stone-200 p-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-900">
                          {item.id}: {item.title}
                        </span>
                        <span className="text-xs text-slate-500">{item.similarity}</span>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">
                        <strong>Fix:</strong> {item.resolution}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* Resolve & Remember */}
            <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
              <div className="mb-3 flex items-center gap-2 font-semibold">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Record Solution (Resolve & Remember)
              </div>
              {savedSolution ? (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">
                  <strong>Saved to memory:</strong> {savedSolution}
                </div>
              ) : (
                <form onSubmit={handleSaveSolution} className="flex flex-col gap-3 sm:flex-row">
                  <input
                    type="text"
                    placeholder="Record how you fixed this bug so Envoyr remembers it next time..."
                    value={solution}
                    onChange={(e) => setSolution(e.target.value)}
                    className="flex-1 rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
                  >
                    Save Fix
                  </button>
                </form>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}