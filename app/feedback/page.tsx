"use client";

import { useState } from "react";
import Link from "next/link";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";

const FEATURE_OPTIONS = [
  "Login / Sign-In",
  "On-Duty Toggle",
  "Live SOS Dispatch Alert",
  "DND-Bypass Alarm / Siren",
  "Hema-Link Blood Inventory",
  "GPS / Map Routing",
  "OTP Device Pairing",
  "UI / Design & Smoothness",
];

export default function FeedbackPage() {
  const [app, setApp] = useState("AcciAlert Companion");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [device, setDevice] = useState("");
  const [rating, setRating] = useState(5);
  const [category, setCategory] = useState("General Feedback");
  const [testedFeatures, setTestedFeatures] = useState<string[]>([]);
  const [workedWell, setWorkedWell] = useState("");
  const [details, setDetails] = useState("");
  const [recommend, setRecommend] = useState("Yes");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  function toggleFeature(feature: string) {
    setTestedFeatures((prev) =>
      prev.includes(feature) ? prev.filter((f) => f !== feature) : [...prev, feature]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!details.trim()) {
      setStatus("error");
      setErrorMsg("Please share your feedback, bug details, or suggestion.");
      return;
    }

    setStatus("submitting");
    setErrorMsg("");
    try {
      await addDoc(collection(db, "feedback"), {
        app,
        name: name.trim(),
        email: email.trim(),
        device: device.trim(),
        rating,
        category,
        testedFeatures,
        workedWell: workedWell.trim(),
        details: details.trim(),
        recommend,
        source: "playstore_closed_testing",
        createdAt: serverTimestamp(),
      });
      setStatus("success");
    } catch (err: unknown) {
      setStatus("error");
      const msg = err instanceof Error ? err.message : "Submission failed. Please try again.";
      setErrorMsg(msg);
    }
  }

  function resetForm() {
    setName("");
    setEmail("");
    setDevice("");
    setRating(5);
    setCategory("General Feedback");
    setTestedFeatures([]);
    setWorkedWell("");
    setDetails("");
    setRecommend("Yes");
    setErrorMsg("");
    setStatus("idle");
  }

  return (
    <main className="min-h-screen bg-[#070A12] text-slate-100 px-4 py-12 flex items-center justify-center">
      <div className="w-full max-w-2xl rounded-3xl border border-white/10 bg-[#0F172A]/80 p-6 sm:p-8 shadow-2xl">
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <span className="inline-block rounded-full bg-cyan-500/15 px-3 py-1 text-xs font-bold text-cyan-400 border border-cyan-500/30 tracking-wide">
              CLOSED TESTING FEEDBACK
            </span>
            <h1 className="mt-3 text-2xl sm:text-3xl font-black text-white">
              AcciAlert Beta Feedback Form
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              Thank you for testing AcciAlert! Share bugs, alert reliability, or suggestions so we can improve the app before public launch.
            </p>
          </div>
          <Link
            href="/"
            className="shrink-0 rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800 transition"
          >
            Home
          </Link>
        </div>

        {status === "success" ? (
          <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-8 text-center space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/20 text-2xl">
              ✓
            </div>
            <h2 className="text-2xl font-bold text-emerald-400">Thank You for Your Feedback!</h2>
            <p className="text-sm text-slate-300 max-w-md mx-auto">
              Your response has been saved securely and will be reviewed by the AcciAlert team to fix issues and improve performance.
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={resetForm}
                className="rounded-xl bg-cyan-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-cyan-400 transition"
              >
                Submit Another Response
              </button>
              <Link
                href="/"
                className="rounded-xl border border-white/10 bg-slate-900/80 px-5 py-2.5 text-sm font-semibold text-slate-200 hover:bg-slate-800 transition"
              >
                Back to Website
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1.5">
                  Which app did you test? *
                </label>
                <select
                  value={app}
                  onChange={(e) => setApp(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-4 py-3 text-sm text-white outline-none focus:border-cyan-400"
                >
                  <option value="AcciAlert Companion">AcciAlert Companion</option>
                  <option value="AcciAlert (Main App)">AcciAlert (Main App)</option>
                  <option value="Both Apps">Both Apps</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1.5">
                  Feedback Category *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-4 py-3 text-sm text-white outline-none focus:border-cyan-400"
                >
                  <option value="General Feedback">General Feedback</option>
                  <option value="Bug Report">Bug Report / Crash</option>
                  <option value="Alert / Alarm Issue">Alert / Alarm Issue</option>
                  <option value="UI / Design Issue">UI / Design Issue</option>
                  <option value="Feature Request">Feature Request</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1.5">
                  Your Name (Optional)
                </label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Aniket Sachan"
                  className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-4 py-3 text-sm text-white outline-none focus:border-cyan-400"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1.5">
                  Tester Email (Optional)
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@gmail.com"
                  className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-4 py-3 text-sm text-white outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1.5">
                Phone Model &amp; Android Version (Optional)
              </label>
              <input
                value={device}
                onChange={(e) => setDevice(e.target.value)}
                placeholder="e.g. Samsung S23, Android 15 / Redmi Note 12, Android 14"
                className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-4 py-3 text-sm text-white outline-none focus:border-cyan-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-400 mb-2">
                Overall Experience Rating *
              </label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className={`h-11 w-11 rounded-xl border text-xl font-bold transition ${
                      star <= rating
                        ? "border-amber-400/60 bg-amber-400/20 text-amber-300"
                        : "border-white/10 bg-slate-900/80 text-slate-600 hover:border-white/25"
                    }`}
                    aria-label={`Rate ${star} out of 5`}
                  >
                    ★
                  </button>
                ))}
                <span className="ml-2 text-sm font-semibold text-slate-300">
                  {rating} / 5
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-400 mb-2">
                Which features did you test?
              </label>
              <div className="flex flex-wrap gap-2">
                {FEATURE_OPTIONS.map((feature) => {
                  const active = testedFeatures.includes(feature);
                  return (
                    <button
                      key={feature}
                      type="button"
                      onClick={() => toggleFeature(feature)}
                      className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                        active
                          ? "border-cyan-400/60 bg-cyan-500/20 text-cyan-300"
                          : "border-white/10 bg-slate-900/70 text-slate-400 hover:border-white/25 hover:text-slate-200"
                      }`}
                    >
                      {active ? "✓ " : ""}
                      {feature}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1.5">
                What worked well? (Optional)
              </label>
              <textarea
                rows={2}
                value={workedWell}
                onChange={(e) => setWorkedWell(e.target.value)}
                placeholder="e.g. Fast login, clear alert popup, clean interface..."
                className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-4 py-3 text-sm text-white outline-none focus:border-cyan-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1.5">
                Bugs Faced / Suggestions to Improve *
              </label>
              <textarea
                required
                rows={4}
                maxLength={4000}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Describe any bug, delay, screen overflow, permission issue, or feature you want added..."
                className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-4 py-3 text-sm text-white outline-none focus:border-cyan-400"
              />
              <p className="mt-1 text-right text-[11px] text-slate-500">
                {details.length} / 4000
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-400 mb-2">
                Would you recommend this app?
              </label>
              <div className="flex gap-3">
                {["Yes", "Maybe", "No"].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setRecommend(opt)}
                    className={`flex-1 rounded-xl border py-2.5 text-sm font-semibold transition ${
                      recommend === opt
                        ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-300"
                        : "border-white/10 bg-slate-900/80 text-slate-400 hover:border-white/25"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            {status === "error" && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={status === "submitting"}
              className="w-full rounded-xl bg-gradient-to-r from-cyan-500 to-sky-500 py-3.5 text-sm font-extrabold uppercase tracking-wide text-slate-950 shadow-lg hover:from-cyan-400 hover:to-sky-400 disabled:opacity-60 transition"
            >
              {status === "submitting" ? "Submitting Feedback..." : "Submit Feedback"}
            </button>

            <p className="text-center text-xs text-slate-500">
              Your feedback helps improve AcciAlert. Read our{" "}
              <Link href="/privacy" className="text-cyan-400 underline">
                Privacy Policy
              </Link>
              .
            </p>
          </form>
        )}
      </div>
    </main>
  );
}
