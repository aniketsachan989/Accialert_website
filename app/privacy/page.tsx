import Link from "next/link";

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-[#070B14] text-slate-200 px-6 py-14">
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="flex items-center justify-between border-b border-slate-800 pb-6">
          <div>
            <p className="text-xs uppercase tracking-widest text-cyan-400 font-semibold">
              AcciAlert Ecosystem
            </p>
            <h1 className="text-3xl font-bold text-white mt-1">
              Privacy Policy &amp; Data Safety
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Last updated: December 2026
            </p>
          </div>
          <Link
            href="/"
            className="text-sm px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition"
          >
            Back to Home
          </Link>
        </div>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-white">1. Overview</h2>
          <p className="text-slate-300 leading-relaxed">
            This Privacy Policy applies to the <strong>AcciAlert</strong> and{" "}
            <strong>AcciAlert Companion</strong> Android applications and the
            AcciAlert web portal. We collect only the minimum data required to
            detect emergencies, dispatch nearby hospitals, ambulances, and blood
            banks, and notify trusted guardians.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-white">
            2. Information We Collect
          </h2>
          <ul className="list-disc pl-6 space-y-2 text-slate-300">
            <li>
              <strong>Account &amp; Responder Identity:</strong> Name, email
              address, phone number, organization type (Hospital, Ambulance,
              Trauma Center, or Blood Bank), and service radius.
            </li>
            <li>
              <strong>Location Data:</strong> GPS coordinates used solely to
              route emergency dispatches to the nearest available responders and
              share live accident coordinates during active SOS events.
            </li>
            <li>
              <strong>Medical &amp; Blood Inventory Data:</strong> Optional
              blood group/medical directives (Victim App) and blood unit
              availability (Blood Bank Companion).
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-white">
            3. Permissions &amp; Full-Screen Emergency Alarms
          </h2>
          <p className="text-slate-300 leading-relaxed">
            AcciAlert Companion uses{" "}
            <code className="text-cyan-300">USE_FULL_SCREEN_INTENT</code> and
            notification/DND-bypass permissions strictly to wake on-duty
            emergency responders and display critical accident alerts. We do not
            sell personal data or use it for advertising.
          </p>
        </section>

        <section id="delete-account" className="space-y-3">
          <h2 className="text-xl font-semibold text-white">
            4. Account &amp; Data Deletion
          </h2>
          <p className="text-slate-300 leading-relaxed">
            Responders, blood banks, and users can request permanent deletion of
            their Firebase Authentication account and associated Firestore
            records at any time by emailing{" "}
            <a
              href="mailto:support@accialert.com"
              className="text-cyan-400 underline"
            >
              support@accialert.com
            </a>{" "}
            from their registered email address. Deletion requests are processed
            within 7 business days.
          </p>
        </section>
      </div>
    </main>
  );
}
