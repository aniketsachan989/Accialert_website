"use client";

import { useEffect, useState } from "react";
import {
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
  User,
} from "firebase/auth";
import {
  collection,
  onSnapshot,
  doc,
  updateDoc,
  setDoc,
  getDocs,
  query,
  orderBy,
  limit,
  serverTimestamp,
} from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

interface Responder {
  id: string;
  orgName: string;
  orgType: string;
  email: string;
  phone: string;
  serviceRadiusKm: number;
  isOnline: boolean;
  totalAccepted: number;
  totalCompleted: number;
  totalUnitsDispatched?: number;
  totalActiveMinutes: number;
  averageRating: number;
  reviewCount: number;
}

interface ResponderRequest {
  id: string;
  orgName: string;
  orgType: string;
  licenseNumber: string;
  email: string;
  phone: string;
  address: string;
  status: string;
}

interface ActivityLog {
  id: string;
  action: string;
  dispatchId?: string;
  durationMinutes?: number;
}

export default function AdminRespondersPage() {
  const [user, setUser] = useState<User | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");

  const [responders, setResponders] = useState<Responder[]>([]);
  const [requests, setRequests] = useState<ResponderRequest[]>([]);
  const [activeTab, setActiveTab] = useState<"responders" | "requests">("responders");

  const [selectedLogs, setSelectedLogs] = useState<{ name: string; logs: ActivityLog[] } | null>(null);
  const [approvingReq, setApprovingReq] = useState<ResponderRequest | null>(null);
  const [newPass, setNewPass] = useState("AcciAlert@2026");
  const [lat, setLat] = useState("26.4499");
  const [lon, setLon] = useState("80.3319");
  const [actionMsg, setActionMsg] = useState("");

  useEffect(() => {
    return onAuthStateChanged(auth, (u) => setUser(u));
  }, []);

  useEffect(() => {
    if (!user) return;
    const unsubResp = onSnapshot(collection(db, "responders"), (snap) => {
      setResponders(
        snap.docs.map((d) => ({
          id: d.id,
          orgName: d.data().orgName || "Responder",
          orgType: d.data().orgType || "HOSPITAL",
          email: d.data().email || "",
          phone: d.data().phone || "",
          serviceRadiusKm: d.data().serviceRadiusKm || 15,
          isOnline: Boolean(d.data().isOnline),
          totalAccepted: d.data().totalAccepted || 0,
          totalCompleted: d.data().totalCompleted || 0,
          totalUnitsDispatched: d.data().totalUnitsDispatched || 0,
          totalActiveMinutes: d.data().totalActiveMinutes || 0,
          averageRating: d.data().averageRating || 5.0,
          reviewCount: d.data().reviewCount || 0,
        }))
      );
    });

    const unsubReq = onSnapshot(collection(db, "responder_requests"), (snap) => {
      setRequests(
        snap.docs.map((d) => ({
          id: d.id,
          orgName: d.data().orgName || "",
          orgType: d.data().orgType || "HOSPITAL",
          licenseNumber: d.data().licenseNumber || "",
          email: d.data().email || "",
          phone: d.data().phone || "",
          address: d.data().address || "",
          status: d.data().status || "PENDING",
        }))
      );
    });

    return () => {
      unsubResp();
      unsubReq();
    };
  }, [user]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err: any) {
      setAuthError(err?.message || "Login failed");
    }
  }

  async function handleViewLogs(r: Responder) {
    const q = query(
      collection(db, "responders", r.id, "activity_logs"),
      orderBy("timestamp", "desc"),
      limit(25)
    );
    const snap = await getDocs(q);
    setSelectedLogs({
      name: r.orgName,
      logs: snap.docs.map((d) => ({
        id: d.id,
        action: d.data().action || "EVENT",
        dispatchId: d.data().dispatchId || "",
        durationMinutes: d.data().durationMinutes || 0,
      })),
    });
  }

  async function handleApproveRequest() {
    if (!approvingReq) return;
    setActionMsg("Creating responder account...");
    try {
      const apiKey = auth.app.options.apiKey;
      const res = await fetch(
        `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: approvingReq.email,
            password: newPass,
            returnSecureToken: true,
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error?.message || "Auth creation failed");

      const uid = data.localId;
      await setDoc(doc(db, "responders", uid), {
        uid,
        orgName: approvingReq.orgName,
        orgType: approvingReq.orgType,
        email: approvingReq.email,
        phone: approvingReq.phone,
        address: approvingReq.address || "",
        latitude: parseFloat(lat) || 26.4499,
        longitude: parseFloat(lon) || 80.3319,
        serviceRadiusKm: 15,
        isOnline: false,
        isAvailable24x7: true,
        silentAlertsOnly: approvingReq.orgType === "BLOOD_BANK",
        totalAccepted: 0,
        totalCompleted: 0,
        totalUnitsDispatched: 0,
        totalActiveMinutes: 0,
        averageRating: 5.0,
        reviewCount: 0,
      });

      if (approvingReq.orgType === "BLOOD_BANK") {
        const emptyInv = { "A+": 0, "A-": 0, "B+": 0, "B-": 0, "O+": 0, "O-": 0, "AB+": 0, "AB-": 0 };
        const bankPayload = {
          id: uid,
          uid,
          name: approvingReq.orgName,
          licenseNo: approvingReq.licenseNumber,
          email: approvingReq.email,
          phone: approvingReq.phone,
          address: approvingReq.address || "",
          lat: parseFloat(lat) || 26.4499,
          lng: parseFloat(lon) || 80.3319,
          latitude: parseFloat(lat) || 26.4499,
          longitude: parseFloat(lon) || 80.3319,
          location: { latitude: parseFloat(lat) || 26.4499, longitude: parseFloat(lon) || 80.3319 },
          bloodInventory: emptyInv,
          reservedUnits: emptyInv,
          isAvailable24x7: true,
          status: "approved",
          isVerified: true,
          approvedAt: serverTimestamp(),
        };
        await setDoc(doc(db, "bloodBanks", uid), bankPayload, { merge: true });
        await setDoc(doc(db, "blood_banks", uid), bankPayload, { merge: true });
      }

      await updateDoc(doc(db, "responder_requests", approvingReq.id), {
        status: "APPROVED",
      });

      setActionMsg(`Approved! Credentials ready for ${approvingReq.email}`);
      setApprovingReq(null);
    } catch (err: any) {
      setActionMsg(`Error: ${err?.message}`);
    }
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-[#070A12] text-white flex items-center justify-center p-6">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-sm rounded-3xl border border-white/10 bg-[#0F172A] p-8 space-y-4"
        >
          <h1 className="text-2xl font-black">Admin Command Login</h1>
          <input
            type="email"
            required
            placeholder="Admin Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl bg-slate-900 border border-white/10 px-4 py-3 text-sm"
          />
          <input
            type="password"
            required
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl bg-slate-900 border border-white/10 px-4 py-3 text-sm"
          />
          {authError && <p className="text-xs text-red-400">{authError}</p>}
          <button
            type="submit"
            className="w-full rounded-xl bg-sky-400 py-3 font-extrabold text-slate-950"
          >
            SIGN IN
          </button>
        </form>
      </main>
    );
  }

  const onlineCount = responders.filter((r) => r.isOnline).length;
  const totalMinutes = responders.reduce((acc, r) => acc + r.totalActiveMinutes, 0);
  const totalAccepted = responders.reduce((acc, r) => acc + r.totalAccepted, 0);
  const pendingCount = requests.filter((r) => r.status === "PENDING").length;

  return (
    <main className="min-h-screen bg-[#070A12] text-slate-100 p-6 md:p-10">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-sky-400">
              ACCIALERT ADMIN COMMAND
            </span>
            <h1 className="text-3xl font-black text-white">Responder Network & Analytics</h1>
          </div>
          <button
            onClick={() => signOut(auth)}
            className="rounded-xl border border-white/15 px-4 py-2 text-xs font-bold text-slate-300 hover:bg-white/5"
          >
            Sign Out ({user.email})
          </button>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-white/10 bg-[#0F172A] p-5">
            <p className="text-xs text-slate-400">Active On-Duty Now</p>
            <p className="mt-1 text-3xl font-black text-emerald-400">
              {onlineCount} <span className="text-sm font-medium text-slate-500">/ {responders.length}</span>
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#0F172A] p-5">
            <p className="text-xs text-slate-400">Total On-Duty Time</p>
            <p className="mt-1 text-3xl font-black text-sky-400">
              {Math.floor(totalMinutes / 60)}h {totalMinutes % 60}m
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#0F172A] p-5">
            <p className="text-xs text-slate-400">Alerts Accepted</p>
            <p className="mt-1 text-3xl font-black text-amber-400">{totalAccepted}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#0F172A] p-5">
            <p className="text-xs text-slate-400">Pending Applications</p>
            <p className="mt-1 text-3xl font-black text-rose-400">{pendingCount}</p>
          </div>
        </div>

        {actionMsg && (
          <div className="rounded-xl border border-sky-500/40 bg-sky-500/10 px-4 py-3 text-sm text-sky-300">
            {actionMsg}
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-3">
          <button
            onClick={() => setActiveTab("responders")}
            className={`rounded-xl px-5 py-2.5 text-sm font-bold ${
              activeTab === "responders" ? "bg-sky-400 text-slate-950" : "bg-slate-900 text-slate-400"
            }`}
          >
            Verified Responders ({responders.length})
          </button>
          <button
            onClick={() => setActiveTab("requests")}
            className={`rounded-xl px-5 py-2.5 text-sm font-bold ${
              activeTab === "requests" ? "bg-sky-400 text-slate-950" : "bg-slate-900 text-slate-400"
            }`}
          >
            Registration Requests ({pendingCount} Pending)
          </button>
        </div>

        {activeTab === "responders" ? (
          <div className="grid gap-4">
            {responders.map((r) => (
              <div
                key={r.id}
                className="rounded-2xl border border-white/10 bg-[#0F172A] p-5 flex flex-wrap items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${
                        r.isOnline ? "bg-emerald-400" : "bg-slate-600"
                      }`}
                    />
                    <h3 className="text-lg font-bold text-white">{r.orgName}</h3>
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-bold text-sky-300">
                      {r.orgType}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    {r.email} • {r.phone} • Radius: {r.serviceRadiusKm} km
                  </p>
                </div>

                <div className="flex items-center gap-6 text-sm">
                  <div>
                    <p className="text-[11px] text-slate-400">On-Duty</p>
                    <p className="font-bold text-sky-400">{r.totalActiveMinutes}m</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-400">Accepted</p>
                    <p className="font-bold text-emerald-400">{r.totalAccepted}</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-400">Rating</p>
                    <p className="font-bold text-amber-400">★ {r.averageRating.toFixed(1)}</p>
                  </div>
                  <button
                    onClick={() => handleViewLogs(r)}
                    className="rounded-xl bg-white/10 px-3 py-2 text-xs font-bold hover:bg-white/20"
                  >
                    Activity Logs
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid gap-4">
            {requests.map((req) => (
              <div
                key={req.id}
                className="rounded-2xl border border-white/10 bg-[#0F172A] p-5 flex flex-wrap items-center justify-between gap-4"
              >
                <div>
                  <h3 className="text-lg font-bold text-white">
                    {req.orgName}{" "}
                    <span className="text-xs font-bold text-amber-400">({req.status})</span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    {req.orgType} • License: {req.licenseNumber} • {req.email} • {req.phone}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">{req.address}</p>
                </div>
                {req.status === "PENDING" && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => setApprovingReq(req)}
                      className="rounded-xl bg-emerald-400 px-4 py-2 text-xs font-extrabold text-slate-950"
                    >
                      Approve & Issue ID
                    </button>
                    <button
                      onClick={() => updateDoc(doc(db, "responder_requests", req.id), { status: "REJECTED" })}
                      className="rounded-xl border border-red-500/40 px-4 py-2 text-xs font-bold text-red-400"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Approve Modal */}
        {approvingReq && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
            <div className="w-full max-w-md rounded-3xl border border-white/15 bg-[#0F172A] p-6 space-y-4">
              <h2 className="text-xl font-black">Approve {approvingReq.orgName}</h2>
              <input
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                placeholder="Initial Password"
                className="w-full rounded-xl bg-slate-900 border border-white/10 px-4 py-2.5 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  value={lat}
                  onChange={(e) => setLat(e.target.value)}
                  placeholder="Latitude"
                  className="rounded-xl bg-slate-900 border border-white/10 px-4 py-2.5 text-sm"
                />
                <input
                  value={lon}
                  onChange={(e) => setLon(e.target.value)}
                  placeholder="Longitude"
                  className="rounded-xl bg-slate-900 border border-white/10 px-4 py-2.5 text-sm"
                />
              </div>
              <div className="flex gap-3">
                <button
                  onClick={handleApproveRequest}
                  className="flex-1 rounded-xl bg-emerald-400 py-2.5 text-xs font-extrabold text-slate-950"
                >
                  CREATE ACCOUNT
                </button>
                <a
                  href={`mailto:${approvingReq.email}?subject=AcciAlert%20Companion%20Credentials&body=Email:%20${approvingReq.email}%0APassword:%20${newPass}`}
                  className="rounded-xl bg-sky-400 px-4 py-2.5 text-xs font-extrabold text-slate-950"
                >
                  Email ID
                </a>
                <button
                  onClick={() => setApprovingReq(null)}
                  className="rounded-xl border border-white/15 px-4 py-2.5 text-xs font-bold"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Activity Logs Modal */}
        {selectedLogs && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
            <div className="w-full max-w-lg rounded-3xl border border-white/15 bg-[#0F172A] p-6 space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="text-lg font-black">{selectedLogs.name} — Activity Logs</h2>
                <button onClick={() => setSelectedLogs(null)} className="text-xs text-slate-400">
                  Close
                </button>
              </div>
              <div className="max-h-80 overflow-y-auto space-y-2">
                {selectedLogs.logs.length === 0 ? (
                  <p className="text-xs text-slate-400">No activity logs yet.</p>
                ) : (
                  selectedLogs.logs.map((l) => (
                    <div key={l.id} className="rounded-xl bg-slate-900 px-4 py-2.5 text-xs flex justify-between">
                      <span className="font-bold text-sky-400">{l.action}</span>
                      <span className="text-slate-400">
                        {l.durationMinutes ? `${l.durationMinutes}m` : l.dispatchId || ""}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
