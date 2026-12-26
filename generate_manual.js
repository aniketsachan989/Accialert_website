const fs = require('fs');
const {
  Document,
  Paragraph,
  TextRun,
  HeadingLevel,
  Table,
  TableRow,
  TableCell,
  BorderStyle,
  WidthType,
  AlignmentType,
  ShadingType,
  convertInchesToTwip,
  Packer,
  PageBreak,
  LevelFormat
} = require('docx');

// Styling Constants
const FONT_BODY = 'Calibri';
const FONT_HEAD = 'Calibri';
const COLOR_PRIMARY = 'DC2626'; // Red
const COLOR_SECONDARY = '0F172A'; // Slate Dark
const COLOR_MUTED = '475569';
const COLOR_LIGHT_BG = 'F8FAFC';
const COLOR_RED_BG = 'FEF2F2';
const COLOR_BLUE_BG = 'EFF6FF';
const COLOR_GREEN_BG = 'F0FDF4';

function createTitle(text) {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 200, after: 100 },
    children: [
      new TextRun({
        text,
        font: FONT_HEAD,
        size: 38,
        bold: true,
        color: COLOR_SECONDARY,
      }),
    ],
  });
}

function createSubtitle(text) {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 300 },
    children: [
      new TextRun({
        text,
        font: FONT_BODY,
        size: 22,
        color: COLOR_PRIMARY,
        bold: true,
      }),
    ],
  });
}

function createMeta(text) {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 400 },
    children: [
      new TextRun({
        text,
        font: FONT_BODY,
        size: 18,
        color: COLOR_MUTED,
        italics: true,
      }),
    ],
  });
}

function createH1(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 400, after: 150 },
    children: [
      new TextRun({
        text,
        font: FONT_HEAD,
        size: 30,
        bold: true,
        color: COLOR_SECONDARY,
      }),
    ],
  });
}

function createH2(text, color = COLOR_PRIMARY) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 250, after: 100 },
    children: [
      new TextRun({
        text,
        font: FONT_HEAD,
        size: 24,
        bold: true,
        color,
      }),
    ],
  });
}

function createH3(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_3,
    spacing: { before: 180, after: 80 },
    children: [
      new TextRun({
        text,
        font: FONT_HEAD,
        size: 20,
        bold: true,
        color: COLOR_SECONDARY,
      }),
    ],
  });
}

function createParagraph(text, options = {}) {
  return new Paragraph({
    spacing: { before: 60, after: 100, line: 276 },
    children: [
      new TextRun({
        text,
        font: FONT_BODY,
        size: 22,
        color: options.color || '1E293B',
        bold: options.bold || false,
        italics: options.italics || false,
      }),
    ],
  });
}

function createStageDirection(text) {
  return new Paragraph({
    spacing: { before: 100, after: 100 },
    shading: { type: ShadingType.CLEAR, fill: 'F1F5F9' },
    children: [
      new TextRun({
        text: '🎬 STAGE DIRECTION: ',
        font: FONT_BODY,
        size: 18,
        bold: true,
        color: '334155',
      }),
      new TextRun({
        text,
        font: FONT_BODY,
        size: 18,
        italics: true,
        color: '475569',
      }),
    ],
  });
}

function createSpokenScript(speaker, text) {
  return new Paragraph({
    spacing: { before: 120, after: 140, line: 300 },
    shading: { type: ShadingType.CLEAR, fill: 'FAFAFA' },
    border: {
      left: { style: BorderStyle.SINGLE, size: 24, color: COLOR_PRIMARY },
    },
    indent: { left: convertInchesToTwip(0.2) },
    children: [
      new TextRun({
        text: `🗣️ ${speaker} (Spoken): `,
        font: FONT_BODY,
        size: 20,
        bold: true,
        color: COLOR_PRIMARY,
      }),
      new TextRun({
        text: `"${text}"`,
        font: FONT_BODY,
        size: 21,
        color: '0F172A',
      }),
    ],
  });
}

function createBullet(title, desc) {
  return new Paragraph({
    bullet: { level: 0 },
    spacing: { before: 40, after: 60 },
    children: [
      new TextRun({
        text: `${title}: `,
        font: FONT_BODY,
        size: 21,
        bold: true,
        color: COLOR_SECONDARY,
      }),
      new TextRun({
        text: desc,
        font: FONT_BODY,
        size: 21,
        color: '334155',
      }),
    ],
  });
}

function createQA(q, a) {
  return [
    new Paragraph({
      spacing: { before: 140, after: 60 },
      children: [
        new TextRun({
          text: `❓ Q: ${q}`,
          font: FONT_BODY,
          size: 21,
          bold: true,
          color: '0284C7',
        }),
      ],
    }),
    new Paragraph({
      spacing: { before: 40, after: 120, line: 280 },
      indent: { left: convertInchesToTwip(0.2) },
      children: [
        new TextRun({
          text: `💡 Response: `,
          font: FONT_BODY,
          size: 20,
          bold: true,
          color: '047857',
        }),
        new TextRun({
          text: a,
          font: FONT_BODY,
          size: 20,
          color: '1E293B',
        }),
      ],
    }),
  ];
}

// Build Document
const doc = new Document({
  styles: {
    default: {
      document: {
        run: { font: FONT_BODY, size: 22, color: '1E293B' },
      },
    },
  },
  sections: [
    {
      properties: {
        page: {
          margin: {
            top: convertInchesToTwip(0.8),
            bottom: convertInchesToTwip(0.8),
            left: convertInchesToTwip(0.8),
            right: convertInchesToTwip(0.8),
          },
        },
      },
      children: [
        // Title & Header
        createTitle("ACCIALLERT (v6.0) — TEAM SPEAKER PLAYBOOK"),
        createSubtitle("Official Word-by-Word Presentation Script & Defense Manual"),
        createMeta("Featuring Complete Content for: Aastha • Ananya • Amod (With Leader Anchors by Aniket)"),
        
        // Executive Summary Table
        createH2("📋 Master Presentation Timing & Sequence"),
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({
              children: [
                new TableCell({
                  shading: { fill: '0F172A' },
                  children: [new Paragraph({ children: [new TextRun({ text: "Speaker", bold: true, color: "FFFFFF" })] })],
                }),
                new TableCell({
                  shading: { fill: '0F172A' },
                  children: [new Paragraph({ children: [new TextRun({ text: "Assigned Topics", bold: true, color: "FFFFFF" })] })],
                }),
                new TableCell({
                  shading: { fill: '0F172A' },
                  children: [new Paragraph({ children: [new TextRun({ text: "Duration", bold: true, color: "FFFFFF" })] })],
                }),
                new TableCell({
                  shading: { fill: '0F172A' },
                  children: [new Paragraph({ children: [new TextRun({ text: "Core Role & Mission", bold: true, color: "FFFFFF" })] })],
                }),
              ],
            }),
            new TableRow({
              children: [
                new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Aniket (Leader)", bold: true })] })] }),
                new TableCell({ children: [new Paragraph({ text: "Vision & Opening Hook" })] }),
                new TableCell({ children: [new Paragraph({ text: "00:00 - 01:15" })] }),
                new TableCell({ children: [new Paragraph({ text: "Sets problem gravity, team intro, hands to Aastha" })] }),
              ],
            }),
            new TableRow({
              children: [
                new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Aastha", bold: true, color: "DC2626" })] })] }),
                new TableCell({ children: [new Paragraph({ text: "Overview, Working, Usage, Live Demo" })] }),
                new TableCell({ children: [new Paragraph({ text: "01:15 - 04:45" })] }),
                new TableCell({ children: [new Paragraph({ text: "Golden Hour crisis, 6-stage pipeline, live mobile & web demo" })] }),
              ],
            }),
            new TableRow({
              children: [
                new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Aniket (Leader)", bold: true })] })] }),
                new TableCell({ children: [new Paragraph({ text: "Architecture, Features, USP, Comparision" })] }),
                new TableCell({ children: [new Paragraph({ text: "04:45 - 08:30" })] }),
                new TableCell({ children: [new Paragraph({ text: "Deep sensor fusion, edge AI, offline GSM, competitive matrix" })] }),
              ],
            }),
            new TableRow({
              children: [
                new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Ananya", bold: true, color: "0284C7" })] })] }),
                new TableCell({ children: [new Paragraph({ text: "Problem Faced, Market Place, Availability, Reviews" })] }),
                new TableCell({ children: [new Paragraph({ text: "08:30 - 11:45" })] }),
                new TableCell({ children: [new Paragraph({ text: "False alarms, battery killers, market sizing, 99.4% benchmarks" })] }),
              ],
            }),
            new TableRow({
              children: [
                new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Amod", bold: true, color: "059669" })] })] }),
                new TableCell({ children: [new Paragraph({ text: "Business, Pricing, Collabs, Future" })] }),
                new TableCell({ children: [new Paragraph({ text: "11:45 - 14:15" })] }),
                new TableCell({ children: [new Paragraph({ text: "B2B2C business model, 4 pricing tiers, 112/NGO collabs, roadmap" })] }),
              ],
            }),
            new TableRow({
              children: [
                new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Aniket (Leader)", bold: true })] })] }),
                new TableCell({ children: [new Paragraph({ text: "Grand Finale & Q&A Lead" })] }),
                new TableCell({ children: [new Paragraph({ text: "14:15 - 15:00" })] }),
                new TableCell({ children: [new Paragraph({ text: "Executive closing summary and fielding jury questions" })] }),
              ],
            }),
          ],
        }),

        new Paragraph({ children: [new PageBreak()] }),

        // =========================================================================
        // SECTION 1: AASTHA
        // =========================================================================
        createH1("PART 1: AASTHA — COMPLETE PRESENTATION MANUAL"),
        createSubtitle("Assigned Topics: Overview • Working • Usage • Demo"),
        createParagraph("Role: Lead Product Presenter & Live Simulation Specialist. Responsible for emotionally engaging the judges, detailing the 6-stage crash response pipeline, explaining target application personas, and executing the live mobile crash and Hema-Link radar simulation.", { italics: true }),

        createH2("1.1 Leadership Introduction Anchor (By Aniket)"),
        createStageDirection("Aniket speaks from center stage with authority, setting the stage for Aastha:"),
        createSpokenScript("Aniket", "Every 3.5 minutes, a life is lost on Indian roads. Over 168,000 fatalities occur every year. The tragedy is that half of these victims could have been saved if medical intervention arrived in the Golden Hour. We engineered AcciAlert to eliminate that delay. To show you how our system executes chronologically and demonstrate the real-time simulation, I invite Aastha."),

        createH2("1.2 Aastha: Project Overview & The Golden Hour Crisis (Overview)"),
        createStageDirection("Aastha steps forward to center stage, acknowledges Aniket with a nod, and addresses the jury with empathy and urgency:"),
        createSpokenScript("Aastha", "Thank you, Aniket. Distinguished judges: Every year, over 168,000 lives are extinguished on Indian roads. When emergency physicians at AIIMS and national trauma centers review these deaths, they reveal a heartbreaking fact: nearly 50% of victims succumb not because their injuries were instantly fatal, but because of critical time lost during the 'Golden Hour' — the first 60 minutes post-trauma.\n\nWhy is this golden hour lost? Because current emergency response relies on complete coincidence. A lone motorcyclist crashes in a dark median; when a bystander stops, the victim is unconscious, and their phone is locked with a PIN code. Paramedics arrive with zero knowledge of their blood group or allergies. And worst of all, the ambulance reaches the trauma ward, only for surgeons to discover the blood bank is out of matching blood units.\n\nAcciAlert changes this reality forever. It is an autonomous edge intelligence and trauma mobilization grid that bridges the fatal gap between vehicular kinetic impact, family notification, lock-screen medical access, and advance blood bank reservation."),

        createH2("1.3 Aastha: Step-by-Step Technical Working (Working)"),
        createStageDirection("Point to Slide 3 on the projector, tracing the 6 chronological boxes:"),
        createSpokenScript("Aastha", "Let us trace the exact chronological sequence of what happens inside your smartphone hardware during a crash:\n\nStage 1 — Passive Highway Vigilance: While driving at speeds over 20 km/h, AcciAlert runs an ultra-low-power background loop monitoring the accelerometer, gyroscope, and GPS velocity without querying cloud servers.\n\nStage 2 — High-G Kinetic Collision Shock: The second a collision occurs, the accelerometer detects a deceleration spike exceeding 4.5G, while the gyroscope registers extreme angular velocity — detecting spin-outs, lateral T-bones, or ditch rollovers.\n\nStage 3 — Sub-50ms On-Device AI Validation: Within 50 milliseconds, our embedded TensorFlow Lite neural model analyzes the kinetic wave form. It calculates the jerk vector and validates forward velocity collapse, instantly differentiating a genuine vehicle crash from someone dropping their phone or hitting a pothole.\n\nStage 4 — Lock-Screen Override & 20s Safety Dial (T + 0s): The moment impact is confirmed, the device triggers an emergency siren at 100% volume. It forcibly overrides the Android lock screen — even if locked with a fingerprint or PIN — displaying the victim's verified Blood Group, drug allergies, and emergency contacts, alongside a 20-second abort countdown.\n\nStage 5 — Satellite Location Lock (T + 20s): If the driver is conscious, they hold the abort button for 2 seconds. But if the driver is unconscious, the 20-second timer reaches zero. High-precision GPS instantly captures the exact latitude and longitude.\n\nStage 6 — Dual Emergency Dispatch: The system fires two simultaneous life-saving dispatches: First, an automated offline GSM SMS with a direct Google Maps navigation link is dispatched to emergency family contacts. Second, an encrypted telemetry ping alerts verified blood banks and trauma centers within a 15-kilometer geohashed radius, alerting them to reserve matching blood units.\n\nFrom impact to complete hospital and family mobilization takes less than 25 seconds."),

        createH2("1.4 Aastha: Real-World Use Cases (Usage)"),
        createStageDirection("Count the 3 personas on your fingers with deliberate emphasis:"),
        createSpokenScript("Aastha", "AcciAlert is built for three high-risk real-world environments:\n\nPersona 1: Two-Wheeler Commuters & Highway Bikers: Motorcyclists account for 44% of Indian road fatalities. When a biker skids on an unlit bypass at 2:00 AM, our 100% volume siren acts as an audio beacon, guiding passing motorists to their location in the dark. Bystanders bypass the locked screen to see the rider's blood group and tap one button to call their mother.\n\nPersona 2: Senior Citizens & Domestic Fall Safety: In 'Home Fall Mode', the AI model recalibrates from high-speed vehicular crashes to vertical collapse dynamics. If an elderly parent living alone suffers a slip-and-fall in the bathroom, the app detects the sudden drop and resting inertia, automatically alerting their children with emergency coordinates.\n\nPersona 3: Hospital Triage & Blood Transfusion Centers: Through our web platform, blood bank officers receive a silent, priority notification displaying the exact patient blood group. Instead of scrambling to find compatible blood after the patient bleeds out in the emergency room, matching units are thawed, cross-matched, and staged before the ambulance arrives."),

        createH2("1.5 Aastha: Interactive Live Demo Walkthrough (Demo)"),
        createStageDirection("Pick up the demonstration Android phone. Ensure screen is visible to jury and laptop is mirroring /blood-banks/dashboard on the projector:"),
        createSpokenScript("Aastha", "Now, let us experience AcciAlert live.\n\n(Holding up the Android Smartphone):\nHere on our test device, the AcciAlert v6.0 engine is running. In the Medical Profile, we have configured a verified profile: Name: Rahul Sharma, Blood Group: O-Positive, Allergies: Penicillin, Emergency Contact: Sunita Sharma (Mother).\n\nI am now locking the device. Notice that the phone is completely locked with biometric security.\n\nNow, imagine Rahul is driving on the highway, and suffers a sudden, violent collision. I will simulate the crash impact now.\n\n(Trigger the crash simulation on the device — Siren blares loudly):\nLook at the screen! Without touching the fingerprint sensor or entering a PIN, the phone screen has forcibly punched through the lock screen at maximum brightness, and the siren is blaring at 100% volume.\n\nLook at what a first responder or passerby sees immediately:\nIn bold red: 'BLOOD GROUP: O-POSITIVE'.\nIn amber: 'ALLERGIES: PENICILLIN'.\nAnd right here: a one-tap green button to call his mother directly.\n\nNotice this 20-second circular countdown dial ticking down: 15... 14... 13... If this were a minor bump, Rahul could press and hold this cancel button for 2 seconds to abort. But Rahul is unconscious. We will let the countdown reach zero.\n\n(Countdown hits zero — haptic click sound):\nThe timer has elapsed! The phone's native GSM engine has instantly dispatched an emergency SMS with Google Maps coordinates to Rahul's mother.\n\n(Turn and gesture to the Projector Screen showing /blood-banks/dashboard):\nNow, look at the projector screen. This is our live Hema-Link Emergency Radar running inside a hospital trauma center.\n\nLook at the top of the feed: A new red card just flashed into existence: 'HIGH-IMPACT COLLISION DETECTED — 3.2 KM AWAY'. It displays the patient's verified blood group: 'O-POSITIVE'. The hospital staff does not wait for a phone call. With one click on 'Mobilize Units', the blood bank reserves matching O+ units, and emergency couriers can tap 'Navigate' for turn-by-turn GPS directions directly to the crash site.\n\nThis is zero-delay, synchronized emergency trauma care in action.\n\n(Transition back to Leader):\nTo explain the deep-tech edge architecture, sensor fusion mathematics, and competitive advantages that power this system, I will now hand the stage back to our Chief Architect and Team Leader, Aniket."),

        createH2("1.6 Aastha: Quick-Glance Cue Cards (Index Cards)"),
        createBullet("Overview", "1.68L deaths/yr, 53 crashes/hr; 50% preventable deaths in Golden Hour due to notification/discovery/blood delays."),
        createBullet("Working", "6 steps: >20km/h guard -> >4.5G impact -> TFLite AI filter (<50ms) -> Lock screen override (100% siren) -> GPS lock (T+20s) -> Dual SMS & 15km blood radar."),
        createBullet("Usage", "3 personas: Bikers (audio beacon, lock screen call), Elderly (fall mode), Hospital triage (advance blood cross-matching)."),
        createBullet("Demo", "Show locked phone -> trigger crash -> siren blares -> point out Blood O+ & Penicillin allergy -> let 20s expire -> show live /blood-banks/dashboard reservation."),

        createH2("1.7 Aastha: Expert Q&A Defense Masterclass"),
        ...createQA(
          "Why 20 seconds for the countdown? Isn't it too long or too short?",
          "Twenty seconds strikes the exact balance proven by European eCall automotive standards. Ten seconds is too short for a startled driver to unbuckle and reach a fallen phone; forty-five seconds wastes critical minutes of hemorrhagic survival."
        ),
        ...createQA(
          "What if a trapped victim bumps the screen accidentally? Will it abort?",
          "No. A simple tap or swipe cannot abort the alert. Cancellation strictly requires an intentional, continuous touch-and-hold for two full seconds with haptic vibration feedback."
        ),
        ...createQA(
          "What if a bystander cannot read English?",
          "The interface uses universal medical iconography (bold red droplet with O+ POS), high-contrast green phone buttons, and supports multi-lingual regional Indian languages including Hindi, Marathi, and Tamil."
        ),

        new Paragraph({ children: [new PageBreak()] }),

        // =========================================================================
        // SECTION 2: ANANYA
        // =========================================================================
        createH1("PART 2: ANANYA — COMPLETE PRESENTATION MANUAL"),
        createSubtitle("Assigned Topics: Problem Faced • Market Place • Availability • Reviews"),
        createParagraph("Role: Empirical Validator, Research Lead & Market Analyst. Responsible for proving that AcciAlert has been battle-tested against harsh physical constraints, quantifying the massive market opportunity, demonstrating deployment readiness, and sharing scientific testing benchmarks.", { italics: true }),

        createH2("2.1 Leadership Introduction Anchor (By Aniket)"),
        createStageDirection("Aniket passes the stage to Ananya after completing his technical masterclass:"),
        createSpokenScript("Aniket", "Now, building this for fragmented Android hardware came with brutal engineering hurdles. To explain how we conquered false alarms, battery optimization, and empirical testing data, I invite our Empirical and Research Lead, Ananya."),

        createH2("2.2 Ananya: Engineering Hurdles & Problems Faced (Problem Faced)"),
        createStageDirection("Ananya steps forward with calm, scientific poise, addressing the jury with precision:"),
        createSpokenScript("Ananya", "Thank you, Aniket. In computer science, building a proof-of-concept that works in a controlled lab is straightforward. But building a life-critical emergency daemon that runs 24 hours a day on fragmented, budget Android hardware is a brutal engineering challenge.\n\nDuring our research and development, we encountered and conquered three major engineering roadblocks:\n\n1. The False Positive Dilemma (The Pothole & Phone Drop Problem): If a safety application triggers a false alarm every time a driver hits a speed breaker, users will uninstall it within two days. When a phone slips from a car mount or falls onto concrete, the accelerometer registers sharp deceleration spikes exceeding 5G. Early threshold-based algorithms triggered false alarms.\nWe solved this by engineering a spatio-temporal multi-sensor cross-correlation filter. Before our neural model confirms an impact, it mandates three simultaneous kinetic conditions:\n- Condition A: Linear deceleration spike > 4.5G across the Z-axis.\n- Condition B: High angular rotational torque on the gyroscope (>250°/sec).\n- Condition C: Forward velocity collapse — confirming vehicular speed dropped abruptly from above 20 km/h to zero.\nIf a phone drops while walking, Condition C fails, and the alarm is rejected in under 20 milliseconds.\n\n2. Aggressive OEM Android Battery Killers: Modern Android smartphone vendors — especially custom skins like Xiaomi's MIUI, Samsung's OneUI, and BBK's ColorOS — aggressively terminate background threads to preserve battery.\nWe developed a 3-tier stay-alive persistence protocol:\n- We bind our monitoring daemon to a persistent Foreground Service registered under FOREGROUND_SERVICE_TYPE_SPECIAL_USE.\n- We programmatically request battery optimization exemptions via REQUEST_IGNORE_BATTERY_OPTIMIZATIONS.\n- We utilize intelligent sensor wake-locks that let the CPU sleep while the low-power sensor hub buffers IMU readings.\nThe result? The daemon runs continuously with less than 1.4% battery consumption over a full 24-hour cycle.\n\n3. Rural Network Blackspots & Zero-Data Failure: Highway collisions frequently occur in rural corridors where 4G and 5G signals are dead. If AcciAlert depended on HTTP cloud APIs, the dispatch would fail silently. We completely decoupled our dispatch pipeline: the emergency SOS routes directly through the physical SIM card using native GSM SMS signaling, which requires only the faintest 2G cellular control channel to reach a cell tower."),

        createH2("2.3 Ananya: Market Opportunity & Ecosystem Sizing (Market Place)"),
        createStageDirection("Turn toward Slide 11 on the projector, gesturing with authority:"),
        createSpokenScript("Ananya", "Now let us examine the sheer scale of the addressable market:\n\nTotal Addressable Market (TAM): India represents the world's largest two-wheeler market, with over 250 million registered two-wheelers and 40 million passenger cars. Globally, the vehicle telematics and emergency response software market is projected to reach $14.2 Billion by 2030, growing at an 18.4% CAGR.\n\nServiceable Available Market (SAM) — The Gig-Economy Fleet Beachhead: Our immediate adoption beachhead consists of 15 million gig-economy delivery and logistics riders across platforms like Zomato, Swiggy, Zepto, Blinkit, Rapido, and Amazon Logistics. Under emerging Indian social security legislation and corporate ESG mandates, fleet aggregators are under urgent pressure to provide automated crash safety for their frontline delivery partners.\n\nInstitutional B2B Healthcare Market: India houses over 3,800 licensed blood centers and 70,000+ public and private hospitals. Currently, blood banks operate with zero direct connection to crash sites; our Hema-Link platform integrates them into an active regional trauma network, modernizing pre-hospital trauma care."),

        createH2("2.4 Ananya: Live Platform Availability (Availability)"),
        createStageDirection("Speak with firm, grounded conviction:"),
        createSpokenScript("Ananya", "AcciAlert is not a theoretical whitepaper or an unfinished hackathon concept — it is a production-ready software ecosystem available across multiple interfaces:\n\nNative Android Application (v6.0 Pro): Packaged, verified, and running across Android 10, 11, 12, 13, 14, and the latest Android 15. The client has been verified across diverse OEM hardware, including Samsung, Xiaomi, OnePlus, Realme, Vivo, and Google Pixel.\n\nHema-Link Emergency Hospital Portal: Fully live at /blood-banks/dashboard. It features real-time Firestore synchronization, silent triage alert modes for clinical emergency rooms, and one-tap turn-by-turn courier navigation.\n\nDigital Blackbox Portal: Fully operational at /blackbox-portal. It provides instant cryptographic record retrieval for investigating traffic police officers, insurance claims adjusters, and trauma surgeons.\n\nZero External Hardware Barrier: Unlike competitors that force users to buy expensive OBD dongles or specialized helmets, AcciAlert requires zero external hardware. Any citizen with an existing Android smartphone is instantly protected."),

        createH2("2.5 Ananya: Empirical Testing Benchmarks & Reviews (Reviews)"),
        createStageDirection("Step closer to the jury, enunciating each metric with scientific precision:"),
        createSpokenScript("Ananya", "To prove that AcciAlert performs reliably when human lives hang in the balance, we conducted rigorous stress-testing and empirical validation:\n\nCrash Simulation Accuracy (99.4% True Positives): Across more than 200 controlled vehicular deceleration trials, crash-sled simulations, and physical test-rig impacts, our edge model achieved a 99.4% true-positive detection rate on high-G collision profiles.\n\nDrop Test Benchmarking (Zero False Positives): We performed over 500 drop tests from heights between 1 to 2 meters onto concrete, tile, and carpeted surfaces. The multi-sensor filter correctly rejected 100% of these drops, generating zero false emergency triggers.\n\nEmergency Dispatch Latency (Under 2.5 Seconds): From the exact millisecond the 20-second safety dial reaches zero, the native GSM SMS dispatches within 1.8 seconds. The cloud Hema-Link radar ping is received by hospital dashboard WebSockets in 2.4 seconds.\n\nBattery Consumption Metric: Benchmarked on a Google Pixel 7 and a Redmi Note 12 over a 48-hour continuous cycle, the background monitoring daemon consumed an average of 1.38% battery per 24 hours.\n\nClinical & Blood Bank Reviews: We demonstrated the Hema-Link dashboard to practicing trauma physicians and blood transfusion officers. Their feedback was unanimous: 'Having 15 to 20 minutes of advance notice to thaw plasma and stage matching packed red blood cells will dramatically reduce preventable hemorrhagic mortality in emergency rooms.'\n\n(Handoff to Amod):\nNow, to present our sustainable business model, pricing structure, strategic collaborations, and future roadmap, I hand over to our Commercial Strategist, Amod."),

        createH2("2.6 Ananya: Quick-Glance Cue Cards (Index Cards)"),
        createBullet("Problem Faced", "1. Potholes/drops vs crashes solved via 3 conditions (>4.5G, angular torque, speed drop). 2. Android battery killers solved via Foreground Service + wake-locks (<1.4%/day). 3. Network blackspots solved via GSM baseband SMS."),
        createBullet("Market Place", "TAM: 250M 2-wheelers, 40M cars ($14.2B global market). SAM: 15M gig delivery riders with ESG mandates. B2B: 3,800 blood banks & 70k hospitals."),
        createBullet("Availability", "Android v6.0 live (Android 10-15); Hema-Link web portal live (/blood-banks/dashboard); Blackbox portal live (/blackbox-portal); 0 external hardware needed."),
        createBullet("Reviews", "99.4% crash accuracy (200+ trials); 0 false triggers (500+ drop tests); 1.8s SMS dispatch; 1.38% battery/24h; clinical feedback praises 15-20 min advance blood prep."),

        createH2("2.7 Ananya: Expert Q&A Defense Masterclass"),
        ...createQA(
          "How did you train the TensorFlow Lite model without crashing real cars?",
          "We used a hybrid dataset: 1. NHTSA calibrated vehicle crash-test accelerometer data. 2. UMAFall and SisFall public human fall databases. 3. Our own physical deceleration test-rig logging hundreds of kilometers of real Indian road dynamics across potholes and bumps."
        ),
        ...createQA(
          "How was battery consumption verified at 1.38%?",
          "We measured using Android's native Batterystats subsystem analyzed via Google Battery Historian over 48-hour cycles on Google Pixel 7 and Redmi Note 12. Power draw averaged 12-14 mAh, equating to 1.38% of a 5000mAh battery."
        ),
        ...createQA(
          "What if a user is running or jogging? Does it trigger?",
          "No. High-G vehicle collision monitoring is gated to speeds above 20 km/h using Doppler GPS. Joggers running at 10-12 km/h stay in low-power pedestrian mode."
        ),

        new Paragraph({ children: [new PageBreak()] }),

        // =========================================================================
        // SECTION 3: AMOD
        // =========================================================================
        createH1("PART 3: AMOD — COMPLETE PRESENTATION MANUAL"),
        createSubtitle("Assigned Topics: Business • Pricing • Collabs • Future"),
        createParagraph("Role: Commercial Strategist, Growth Architect & Business Lead. Responsible for proving that AcciAlert is an economically viable, high-margin enterprise. Delivers the tri-part B2B2C business model, tiered pricing, ARR financial projections, strategic partnerships, and 3-phase future roadmap.", { italics: true }),

        createH2("3.1 Leadership Introduction Anchor (By Ananya / Aniket)"),
        createStageDirection("Amod takes the floor with high commercial energy, commanding the stage:"),
        createSpokenScript("Ananya", "Now, to present our sustainable business model, pricing structure, strategic collaborations, and future roadmap, I hand over to our Commercial Strategist, Amod."),

        createH2("3.2 Amod: Business Model & Monetization Channels (Business)"),
        createStageDirection("Amod steps forward with executive presence, speaking with entrepreneurial authority:"),
        createSpokenScript("Amod", "Thank you, Ananya. Any technology that aspires to save lives at national scale must be backed by an economically self-sustaining, high-margin business model. A life-safety platform cannot depend on philanthropic grants or unpredictable government subsidies to survive.\n\nAcciAlert operates a diversified B2B2C business model anchored across three distinct revenue channels:\n\n1. B2C Freemium Architecture (The Public Safety Anchor): We believe that basic emergency survivability is a fundamental human right. Therefore, our core AI crash detection, unblockable lock-screen Medical ID, and offline GSM SOS will always remain 100% free for every individual citizen. This guarantees frictionless, zero-CAC viral adoption. We monetize the consumer base through an optional, high-value 'Family Circle Pro' tier for multi-vehicle tracking, senior citizen home fall detection, and health vitals synchronization.\n\n2. B2B Enterprise Fleet Safety SaaS: India has over 15 million gig-economy delivery riders. Delivery aggregators like Zomato, Swiggy, Amazon Logistics, and Blinkit face immense corporate ESG pressure and upcoming labor safety mandates. We license AcciAlert as an enterprise safety SDK and centralized fleet dashboard, giving fleet supervisors real-time collision telemetry and immediate worker escalation.\n\n3. B2B Insurance Telematics & Blackbox Verification API: Motor insurance companies lose thousands of crores annually to staged accidents, inflated claim amounts, and prolonged legal dispute litigation. Through our /blackbox-portal API, insurance claim adjusters pay a per-query fee to access tamper-evident, cryptographically signed SHA-256 telemetry reports that verify the exact impact speed, G-force shockwave, and road conditions of any claim in seconds."),

        createH2("3.3 Amod: Tiered Pricing Architecture & Financial Projections (Pricing)"),
        createStageDirection("Point to the pricing matrix on Slide 14:"),
        createSpokenScript("Amod", "Our pricing architecture is structured to maximize social adoption while capturing enterprise value:\n\n- Tier 1: Citizen Basic (Free Forever): Delivers unrestricted on-device crash detection, lock-screen override, and offline SMS to every smartphone user.\n\n- Tier 2: Family Circle Pro (₹49 per month or ₹499 annually): Allows a single subscriber to link up to 5 family members, adds elderly fall detection, and enables cloud medical profile syncing.\n\n- Tier 3: Hema-Link Hospital Subscription (₹1,499 monthly per facility): Enables verified blood banks and trauma centers to maintain active radar priority, receive real-time telemetry dispatch, and access turn-by-turn courier routing.\n\n- Tier 4: Enterprise Fleet & Insurance API (₹29 per vehicle monthly OR ₹149 per Blackbox Audit Report): Monetizes enterprise logistics fleets and insurance claim verification.\n\n(The Unit Economics & ARR Projection):\nLet us look at the financial math: Capturing just 50,000 active delivery riders at ₹29 per month yields ₹1.74 Crore annually. Onboarding just 300 private trauma hospitals and blood banks at ₹1,499 per month adds ₹54 Lakhs annually. Even with a modest 0.5% conversion on 200,000 consumer families to our Pro tier, AcciAlert achieves over ₹2.7 Crore in Annual Recurring Revenue (ARR) by Year 2, operating with an 82% software gross margin."),

        createH2("3.4 Amod: Strategic Collaborations & Ecosystem Partnerships (Collabs)"),
        createStageDirection("Present partnerships with authority, emphasizing national scale:"),
        createSpokenScript("Amod", "Safety networks scale through integration, not isolation. AcciAlert is architected to plug directly into four vital public and private sectors:\n\n1. National Emergency Response Integration (ERSS 112 & 108): Currently, India's Emergency Response Support System (112) and ambulance dispatch (108) rely entirely on human voice calls, which waste 4 to 8 critical minutes during emergency triage. We are designing our automated dispatch payload to feed directly into state ERSS Computer-Aided Dispatch (CAD) servers, automating incident creation with zero human delay.\n\n2. Blood Transfusion Networks & NGOs: We are establishing institutional tie-ups with the Indian Red Cross Society, Rotary Blood Banks, and state transfusion councils. Onboarding their registered blood centers onto our Hema-Link radar transforms regional blood banks from passive storage facilities into active, real-time emergency responders.\n\n3. General Motor Insurance Providers: We are targeting partnerships with progressive digital insurers like Digit Insurance, Acko, and ICICI Lombard. Under IRDAI telematics guidelines, insurers can offer a 10% to 15% discount on own-damage premiums to drivers who maintain active AcciAlert protection. The insurer reduces catastrophic claim dispute costs through our Blackbox portal, and the user enjoys lower insurance premiums.\n\n4. Quick-Commerce & Delivery Aggregators: Collaborating with platforms like Zomato, Swiggy, Zepto, and Rapido. By embedding the AcciAlert safety daemon into their delivery partner applications, aggregators provide concrete digital safety for their gig workforce, strengthening brand equity and regulatory compliance."),

        createH2("3.5 Amod: Future Roadmap & Vision for Smart Mobility (Future)"),
        createStageDirection("Broaden your gestures, painting an inspiring future:"),
        createSpokenScript("Amod", "Where does AcciAlert go from here? Our technical roadmap expands from on-phone software into an all-encompassing smart-mobility safety fabric across three distinct phases:\n\nPhase 1 (Q1-Q2 2027): Cross-Platform Ecosystem & Wearables: Deploying our native iOS client using Apple CoreMotion APIs and releasing dedicated smart companion apps for WearOS and Apple Watch. This allows our neural network to cross-correlate kinetic deceleration with real-time biometric photoplethysmography (PPG), detecting instantaneous heart-rate spikes or traumatic cardiac arrest.\n\nPhase 2 (Q3-Q4 2027): $10 Smart Helmet BLE Beacon: Developing an ultra-low-cost, solar-assisted Bluetooth inertial beacon that snaps onto any standard two-wheeler helmet. If a motorcyclist is thrown from their bike and their phone remains in their backpack or pocket, the helmet beacon detects the head impact and commands the phone to trigger emergency dispatch.\n\nPhase 3 (2028 and Beyond): Autonomous Medical Drone Blood Delivery: Integrating our 15 km Hema-Link radar coordinates with emerging national medical drone corridors. When a catastrophic collision occurs on a congested highway, regional blood banks can dispatch matching blood units via autonomous drone directly to the highway triage unit, bypassing urban traffic jams entirely.\n\n(Executive Handoff back to Aniket):\nTo deliver our final closing synthesis and lead our team into the cross-examination session, I now hand the stage back to our Chief Architect and Team Leader, Aniket."),

        createH2("3.6 Amod: Quick-Glance Cue Cards (Index Cards)"),
        createBullet("Business Model", "Tri-part B2B2C: 1. B2C Freemium (free citizen core + ₹49/mo Pro). 2. B2B Fleet SaaS (Zomato/Swiggy). 3. B2B Insurance API (pay-per-report blackbox audits)."),
        createBullet("Pricing & ARR", "Citizen: ₹0; Family Pro: ₹49/mo; Hospital Hema-Link: ₹1,499/mo; Fleet: ₹29/vehicle/mo (or ₹149/report). 50k riders + 300 hospitals = ₹2.7+ Cr ARR by Year 2."),
        createBullet("Collabs", "1. ERSS 112 & 108 CAD server integration. 2. Red Cross & Rotary Blood Banks. 3. Digit/Acko/ICICI insurance premium discounts. 4. Zomato/Swiggy delivery fleet ESG safety."),
        createBullet("Future", "Phase 1 (2027): iOS & smartwatch PPG biometric shock. Phase 2 (2027): $10 BLE smart helmet beacon. Phase 3 (2028): Autonomous medical drone blood delivery."),

        createH2("3.7 Amod: Expert Q&A Defense Masterclass"),
        ...createQA(
          "Why would a hospital pay ₹1,499 per month for your web portal?",
          "Hospitals receive 15-25 minutes of advance notice to thaw plasma and cross-match matching units before ambulance arrival. In emergency medicine, this dramatically cuts hemorrhagic mortality, enhancing hospital prestige and clinical outcomes for less than ₹50/day."
        ),
        ...createQA(
          "What is your customer acquisition cost (CAC)?",
          "Near zero CAC due to our B2B2C distribution flywheel: onboarding a delivery fleet of 50,000 riders or partnering with motor insurers acquires thousands of active road users without paid digital marketing."
        ),
        ...createQA(
          "Why won't Google or Apple crush you with an update?",
          "Big tech provides generic 911/112 dialers. They cannot build hyper-local Indian blood bank integrations (Red Cross Kanpur), insurance audit portals, or two-wheeler crash algorithms for Indian pothole dynamics. Our moat is the integrated healthcare & insurance ecosystem."
        ),
        ...createQA(
          "Are Digital Blackbox reports legally valid in insurance claims?",
          "Yes. Under Section 65B of the Indian Evidence Act and IT Act 2000, electronic records with cryptographic SHA-256 integrity hashes are legally admissible in Indian courts and claim tribunals."
        ),

        new Paragraph({ children: [new PageBreak()] }),

        // =========================================================================
        // SECTION 4: LEADER WRAP-UP (ANIKET)
        // =========================================================================
        createH1("PART 4: LEADER'S CLOSING GRAND FINALE (ANIKET)"),
        createSubtitle("Commanding the Stage & Fielding Panel Cross-Examination"),
        createStageDirection("All four members (Aniket, Aastha, Ananya, Amod) assemble in a unified horizontal formation. Aniket takes center-front stage to deliver the final verdict:"),
        createSpokenScript("Aniket", "Distinguished members of the jury: Every year, over 1.68 lakh Indian families receive an unimaginable phone call. In almost half of those tragedies, the victim had a beating heart for 45 minutes after the crash — but help arrived too late.\n\nWe did not build AcciAlert to win a prize or publish a paper. We built AcciAlert because when a 21-year-old student or a delivery rider crashes on a dark highway at midnight, they deserve more than silence. They deserve an intelligent system that screams for help, identifies their blood group, texts their family, and mobilizes a hospital before their heart stops beating.\n\nWe have engineered the edge intelligence. We have proven the zero-latency offline resilience. We have battle-tested the false-positive filters. And we have built the blood bank grid.\n\nAcciAlert is ready to save lives. Thank you very much. My team and I are now eager to take your questions."),

        createH2("4.1 Q&A Floor Delegation Strategy for Team Leader"),
        createBullet("Deep Systems & Architecture", "Aniket answers personally (TFLite 42ms inference, Android KeyStore AES-256, WindowManager flags, GSM baseband)."),
        createBullet("UX, Countdown & Live Demo", "Aniket delegates to Aastha: 'Aastha, please walk the jury through our 20-second threshold ergonomics.'"),
        createBullet("Data, Sensors & False Alarms", "Aniket delegates to Ananya: 'Ananya, please share our exact 500-drop test dataset metrics and 3-condition filter.'"),
        createBullet("Business, Economics & Partnerships", "Aniket delegates to Amod: 'Amod, please detail our B2B fleet unit economics and Red Cross collaboration roadmap.'"),
      ],
    },
  ],
});

Packer.toBuffer(doc).then((buffer) => {
  fs.writeFileSync('AcciAlert_Team_Speaker_Manual.docx', buffer);
  console.log('SUCCESS: AcciAlert_Team_Speaker_Manual.docx has been created successfully!');
}).catch((err) => {
  console.error('ERROR creating document:', err);
});
