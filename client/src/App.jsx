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

const API = "http://localhost:5000/api/issues";

const SAMPLE = {
  title: "Login crashes on Google sign in",
  repoUrl: "https://github.com/vanman2007-pixel/envoyr",
  description: "The app crashes after clicking Sign in with Google.",
};

const STATUS_TEXT = {
  unavailable: "This module is not connected yet.",
  failed: "This check failed. See the server log.",
};

function Note({ part, empty }) {
  const text = part?.status === "ok" ? empty : STATUS_TEXT[part?.status] || "No result.";
  return text ? <p className="text-sm text-slate-500">{text}</p> : null;
}

function Simulated({ show }) {
  return show ? (
    <span className="rounded-full bg-violet-100 px-2 py-0.5 text-xs font-medium text-violet-800">Simulated</span>
  ) : null;
}

async function request(url, method, body) {
  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.errors?.join(", ") || data.error || "Request failed");
  return data;
}

export default function App() {
  const [view, setView] = useState("form"); // "form" | "loading" | "error" | "report"
  const [errorMsg, setErrorMsg] = useState("");
  const [solution, setSolution] = useState("");
  const [savedSolution, setSavedSolution] = useState(null);
  const [result, setResult] = useState(null);
  const [saveError, setSaveError] = useState("");

  const [form, setForm] = useState({
    title: "",
    description: "",
    repoUrl: "",
    os: "Windows 11",
    runtime: "Node.js v22.1.0",
    dependencies: "Express 4.18",
  });

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    setView("loading");
    setErrorMsg("");
    setSolution("");
    setSavedSolution(null);
    setSaveError("");
    try {
      const version = form.runtime.match(/\d+(\.\d+)*/)?.[0];
      const data = await request(API, "POST", {
        title: form.title,
        description: form.description,
        repoUrl: form.repoUrl,
        environment: { os: form.os, node: version || form.runtime, dependencies: form.dependencies },
      });
      setResult(data);
      setView("report");
    } catch (err) {
      setErrorMsg(
        err instanceof TypeError ? "Could not reach the backend. Check that the server is running." : err.message
      );
      setView("error");
    }
  };

  const handleFillSample = () => setForm({ ...form, ...SAMPLE });

  const handleSaveSolution = async (e) => {
    e.preventDefault();
    if (!solution.trim()) return;
    setSaveError("");
    try {
      const data = await request(`${API}/${result._id}/resolve`, "PATCH", { solution: solution.trim() });
      setSavedSolution(data.solution);
      setSolution("");
    } catch (err) {
      setSaveError(err.message);
    }
  };

  const report = result?.report || {};
  const ai = report.analysis?.data;
  const files = report.code?.data?.files || [];
  const links = report.research?.data?.links || [];
  const mismatches = report.environment?.data?.mismatches || [];
  const past = report.history?.data || [];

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

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Bug Title
                </label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Login crashes on Google sign in"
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
                onClick={() => handleSubmit()}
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
        {view === "report" && result && (
          <div className="space-y-6">
            {/* Top Banner */}
            <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-medium">
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-700">
                    ID {result._id.slice(-6)}
                  </span>
                  <span className="rounded-full bg-amber-100 px-2.5 py-1 text-amber-800">
                    Severity: {ai?.severity || "unknown"}
                  </span>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-emerald-800">
                    {ai?.category || "Uncategorised"}
                  </span>
                </div>
                <span className="text-xs text-slate-500">
                  {form.os} • {form.runtime}
                </span>
              </div>
              <h2 className="mt-3 text-2xl font-semibold">
                {result.title}
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                {result.description}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {/* AI Analysis */}
              <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
                <div className="mb-3 flex items-center gap-2 font-semibold">
                  <Sparkles className="h-4 w-4 text-slate-700" />
                  AI Analysis (Nebius) <Simulated show={ai && ai.simulated !== false} />
                </div>
                <Note part={report.analysis} />
                <p className="text-sm text-slate-700">{ai?.summary}</p>
                <h3 className="mt-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Possible Causes
                </h3>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">
                  {(ai?.possibleCauses || []).map((cause, i) => (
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
                  {(ai?.missingInfo || []).map((item, i) => (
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
                  <Note part={report.code} empty={files.length ? "" : "No matching files found."} />
                  {files.map((file) => (
                    <div key={file.path} className="rounded-lg border border-stone-200 p-3">
                      <a href={file.url} target="_blank" rel="noreferrer">
                        <code className="text-xs font-semibold text-slate-900">{file.path}</code>
                      </a>
                      <p className="mt-1 text-xs text-slate-600">{file.reason}</p>
                    </div>
                  ))}
                </div>
              </section>

              {/* Environment Check */}
              <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
                <div className="mb-3 flex items-center gap-2 font-semibold">
                  <Server className="h-4 w-4 text-slate-700" />
                  Environment Check <Simulated show={report.environment?.data?.simulated} />
                </div>
                <Note part={report.environment} empty={mismatches.length ? "" : "No mismatches found."} />
                {mismatches.map((m) => (
                  <p key={m.field} className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                    <strong>{m.field}:</strong> reported {m.reported}, expected {m.expected}
                  </p>
                ))}
              </section>

              {/* Research Links */}
              <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
                <div className="mb-3 flex items-center gap-2 font-semibold">
                  <Search className="h-4 w-4 text-slate-700" />
                  Research & Documentation (Tavily) <Simulated show={report.research?.data?.simulated} />
                </div>
                <div className="space-y-3">
                  <Note part={report.research} empty={links.length ? "" : "No links found."} />
                  {links.map((doc, i) => (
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
                      <p className="mt-1 text-xs text-slate-600 line-clamp-3">{doc.snippet}</p>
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
                  <Note part={report.history} empty={past.length ? "" : "No similar issues yet."} />
                  {past.map((item) => (
                    <div key={item.id} className="rounded-lg border border-stone-200 p-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-900">{item.title}</span>
                        <span className="text-xs text-slate-500">
                          {item.possibleDuplicate ? "Possible duplicate" : "Similar"} ({Math.round(item.score * 100)}% word overlap)
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">
                        <strong>Fix:</strong> {item.solution || "Not recorded yet"}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            <p className="text-xs text-slate-500">{report.note}</p>

            {/* Resolve & Remember */}
            <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
              <div className="mb-3 flex items-center gap-2 font-semibold">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Record Solution (Resolve & Remember)
              </div>
              {saveError && <p className="mb-2 text-sm text-red-700">{saveError}</p>}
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