"use client";

import { useState } from "react";
import { initializeApp, getApps } from "firebase/app";
import { getFirestore, collection, addDoc, serverTimestamp } from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "accialertapp-9f6c9.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "accialertapp-9f6c9",
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
const db = getFirestore(app);

export default function ResponderApplyPage() {
  const [orgName, setOrgName] = useState("");
  const [orgType, setOrgType] = useState("HOSPITAL");
  const [licenseNumber, setLicenseNumber] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("submitting");
    setErrorMsg("");
    try {
      await addDoc(collection(db, "responder_requests"), {
        orgName,
        orgType,
        licenseNumber,
        email,
        phone,
        address,
        status: "PENDING",
        createdAt: serverTimestamp(),
      });
      setStatus("success");
      setOrgName("");
      setLicenseNumber("");
      setEmail("");
      setPhone("");
      setAddress("");
    } catch (err: any) {
      setStatus("error");
      setErrorMsg(err?.message || "Submission failed. Please try again.");
    }
  }

  return (
    <main className="min-h-screen bg-[#070A12] text-slate-100 px-4 py-12 flex items-center justify-center">
      <div className="w-full max-w-xl rounded-3xl border border-white/10 bg-[#0F172A]/80 p-8 shadow-2xl">
        <div className="mb-6">
          <span className="inline-block rounded-full bg-sky-500/15 px-3 py-1 text-xs font-bold text-sky-400 border border-sky-500/30">
            ACCIALERT COMPANION
          </span>
          <h1 className="mt-3 text-3xl font-black text-white">
            Hospital & Responder Registration
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Submit your organization details for verification. Once approved by the AcciAlert Admin, your login ID & password will be sent to your email.
          </p>
        </div>

        {status === "success" ? (
          <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-6 text-center">
            <h2 className="text-xl font-bold text-emerald-400">Request Submitted!</h2>
            <p className="mt-2 text-sm text-slate-300">
              Our team will verify your license and email your AcciAlert Companion credentials shortly.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-400 mb-1">Organization Name *</label>
              <input
                required
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                placeholder="e.g. City Trauma & Emergency Hospital"
                className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-4 py-3 text-sm text-white outline-none focus:border-sky-400"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-400 mb-1">Service Type *</label>
                <select
                  value={orgType}
                  onChange={(e) => setOrgType(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-4 py-3 text-sm text-white outline-none focus:border-sky-400"
                >
                  <option value="HOSPITAL">Hospital</option>
                  <option value="AMBULANCE">Ambulance Service</option>
                  <option value="TRAUMA_CENTER">Trauma Center</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-400 mb-1">License / Reg No. *</label>
                <input
                  required
                  value={licenseNumber}
                  onChange={(e) => setLicenseNumber(e.target.value)}
                  placeholder="REG-2026-XXXX"
                  className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-4 py-3 text-sm text-white outline-none focus:border-sky-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-400 mb-1">Official Email *</label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="dispatch@hospital.org"
                  className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-4 py-3 text-sm text-white outline-none focus:border-sky-400"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-400 mb-1">Emergency Phone *</label>
                <input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98XXXXXXXX"
                  className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-4 py-3 text-sm text-white outline-none focus:border-sky-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-400 mb-1">Full Address *</label>
              <textarea
                required
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Street, City, State, PIN"
                className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-4 py-3 text-sm text-white outline-none focus:border-sky-400"
              />
            </div>

            {status === "error" && (
              <p className="text-xs font-semibold text-red-400">{errorMsg}</p>
            )}

            <button
              type="submit"
              disabled={status === "submitting"}
              className="w-full rounded-xl bg-sky-400 py-3.5 text-sm font-extrabold text-slate-950 transition hover:bg-sky-300 disabled:opacity-50"
            >
              {status === "submitting" ? "SUBMITTING..." : "SUBMIT REGISTRATION REQUEST"}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
