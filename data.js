/* ════════════════════════════════════════════════════════════════════
   21T CLASS DATA — the only file maintainers need to edit.
   The site reads CLASS_DATA. Anything left empty shows a clear
   "not supplied yet" state on the page; nothing is invented.

   Rules (from the 21T brief):
   • Only add classmates who agreed to be listed; use their preferred name.
   • No student IDs, grades, GPAs, rankings, private contacts or private links.
   • Officers: list only roles that actually exist in the section.
   • Dates are local to CLASS_CONFIG.timezone. Format: "YYYY-MM-DD" or "YYYY-MM-DDTHH:MM".
   • Photos: add only consented photos, always with alt text.
   SAMPLE_DATA below is for previewing the design only. Delete it when going live.
   ════════════════════════════════════════════════════════════════════ */

window.CLASS_CONFIG = {
  timezone: "Asia/Manila",
  section: {
    name: "21T",
    program: "",          // e.g. the degree program — leave blank until confirmed
    university: "",       // full university name — leave blank until confirmed
    yearLevel: "",        // e.g. "2nd Year"
    academicYear: "",     // e.g. "AY 2026–2027"
    semester: "",         // e.g. "2nd Semester"
    chapter: ""           // optional campaign label for the current term, e.g. "Chapter 4"
  },
  contact: {
    channel: "",          // approved class contact channel (e.g. a class email or page) — text shown as-is
    channelUrl: "",       // optional link for the channel
    corrections: ""       // who to message for corrections or opting out
  },
  socials: [              // { label: "Facebook", url: "https://..." } — approved class pages only
  ],
  isOfficial: false,      // set true ONLY if the university explicitly authorized this site
  github: { owner: "vallecertobey17-coder", repo: "21T", branch: "main" }   // where the admin panel saves on GitHub Pages
};

window.CLASS_DATA = {
  chapters: [],       // { title, term, summary, status: "cleared" | "current" | "locked" }
  classmates: [],     // { name, pronouns?, interests: [], skills: [], quote?, photo?: "img/…", photoAlt? }
  officers: [],       // { name, role, responsibilities, photo?, photoAlt? }
  schedule: [],       // { day: "Mon"…"Sun", start: "08:00", end: "10:00", code, title, instructor?, room, modality }
  tasks: [],          // { title, subject, type: "Assignment"|"Quiz"|"Activity"|"Group project"|"Exam"|"Practical exam", due, details, link? }
  resources: [],      // { title, subject, category: "Notes"|"Reviewer"|"Slides"|"Reference"|"Link", url?, note? }
  announcements: [],  // { title, body, date, category, source, priority?: "critical"|"important", pinned?: true, action?: {label,url} }
  events: [],         // { title, date, end?, place?, details, category }
  achievements: [],   // { title, detail, date?, tier: "gold"|"class"|"special"|"cleared", unlocked: true|false }
  recognitions: [],   // ONLY with the student's permission. { name, title, category: "Dean's List"|"Award"|"Scholarship"|"Competition"|"Certification", term, date?, details? }
  memories: [],       // { title, caption, date, term, event, image: "img/…", alt }
  trivia: []          // { q, choices: [..], answer: index } — harmless class trivia for the arcade
};

/* ── SAMPLE PREVIEW (fictional, generic, safe to delete) ───────────────── */
(function () {
  const tz = window.CLASS_CONFIG.timezone;
  const now = new Date(new Date().toLocaleString("en-US", { timeZone: tz }));
  const pad = n => String(n).padStart(2, "0");
  const d = (days, time) => { const x = new Date(now); x.setDate(x.getDate() + days);
    return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}` + (time ? `T${time}` : ""); };
  const people = ["Classmate A","Classmate B","Classmate C","Classmate D","Classmate E","Classmate F",
                  "Classmate G","Classmate H","Classmate I","Classmate J","Classmate K","Classmate L"];
  const interests = [["Drawing","Music"],["Volleyball","Coffee runs"],["Coding","Puzzles"],["Photography"],["Dance","K-dramas"],
    ["Basketball","Cooking"],["Reading","Chess"],["Video editing"],["Running","Plants"],["Singing","Games"],["Writing","Film"],["Badminton","Baking"]];
  window.SAMPLE_DATA = {
    chapters: [
      { title: "The First Login", term: "Year 1 · Sem 1", summary: "A room full of strangers picks the same section. First group chat, first all-nighter, first inside joke.", status: "cleared" },
      { title: "Party Formed", term: "Year 1 · Sem 2", summary: "Seatmates turn into teammates. The first big group project gets shipped together.", status: "cleared" },
      { title: "Side by Side", term: "Year 2 · Sem 1", summary: "Harder subjects, longer nights, better reviewers. Everyone carries someone at some point.", status: "current" },
      { title: "Next Level", term: "Year 2 · Sem 2", summary: "Still loading. Write this chapter together.", status: "locked" }
    ],
    classmates: people.map((name, i) => ({ name, interests: interests[i], skills: i % 3 === 0 ? ["Great at slides"] : i % 3 === 1 ? ["Notes keeper"] : ["Calm under deadlines"],
      quote: i % 2 ? "Same party, new semester." : "" })),
    officers: [
      { name: "Classmate A", role: "Class President", responsibilities: "Coordinates with instructors and runs class meetings." },
      { name: "Classmate D", role: "Secretary", responsibilities: "Keeps the announcements and deadlines here up to date." },
      { name: "Classmate G", role: "Treasurer", responsibilities: "Handles class funds and contributions with receipts." }
    ],
    schedule: [
      { day: "Mon", start: "08:00", end: "09:30", code: "SUBJ 101", title: "Subject A", room: "Room TBA", modality: "Onsite" },
      { day: "Mon", start: "10:00", end: "11:30", code: "SUBJ 102", title: "Subject B", room: "Room TBA", modality: "Onsite" },
      { day: "Mon", start: "13:00", end: "16:00", code: "SUBJ 103L", title: "Subject C · Lab", room: "Lab TBA", modality: "Onsite" },
      { day: "Tue", start: "09:00", end: "10:30", code: "SUBJ 104", title: "Subject D", room: "—", modality: "Online" },
      { day: "Tue", start: "13:00", end: "14:30", code: "SUBJ 105", title: "Subject E", room: "Room TBA", modality: "Onsite" },
      { day: "Wed", start: "08:00", end: "09:30", code: "SUBJ 101", title: "Subject A", room: "Room TBA", modality: "Onsite" },
      { day: "Wed", start: "10:00", end: "11:30", code: "SUBJ 102", title: "Subject B", room: "Room TBA", modality: "Onsite" },
      { day: "Thu", start: "09:00", end: "10:30", code: "SUBJ 104", title: "Subject D", room: "—", modality: "Online" },
      { day: "Thu", start: "15:00", end: "17:00", code: "PE 2", title: "Physical Education", room: "Gym TBA", modality: "Onsite" },
      { day: "Fri", start: "08:00", end: "11:00", code: "SUBJ 106", title: "Subject F", room: "Room TBA", modality: "Onsite" },
      { day: "Sat", start: "09:00", end: "12:00", code: "SUBJ 107", title: "Subject G", room: "—", modality: "Online" }
    ],
    tasks: [
      { title: "Problem Set 3", subject: "Subject A", type: "Assignment", due: d(1, "23:59"), details: "Sample task. Real instructions go here, exactly as given by the instructor." },
      { title: "Lab Activity 5", subject: "Subject C · Lab", type: "Activity", due: d(3, "17:00"), details: "Sample task. Bring the materials listed by the instructor." },
      { title: "Quiz 2", subject: "Subject B", type: "Quiz", due: d(4, "10:00"), details: "Sample task. Coverage: as announced in class." },
      { title: "Midterm Exam", subject: "Subject D", type: "Exam", due: d(9, "09:00"), details: "Sample exam. Coverage, venue and allowed materials go here." },
      { title: "Group Project Proposal", subject: "Subject E", type: "Group project", due: d(12, "23:59"), details: "Sample task. One submission per group." },
      { title: "Practical Exam", subject: "Subject C · Lab", type: "Practical exam", due: d(16, "13:00"), details: "Sample exam. Practical, done in the lab." },
      { title: "Reflection Paper", subject: "Subject F", type: "Assignment", due: d(-2, "23:59"), details: "Sample task with a due date that has passed." }
    ],
    resources: [
      { title: "Week 1–4 shared notes", subject: "Subject A", category: "Notes", note: "Link not added yet" },
      { title: "Midterm reviewer (class-made)", subject: "Subject D", category: "Reviewer", note: "Link not added yet" },
      { title: "Group report slides", subject: "Subject E", category: "Slides", note: "Link not added yet" },
      { title: "Purdue OWL — citation guides", subject: "All subjects", category: "Reference", url: "https://owl.purdue.edu/owl/research_and_citation/resources.html" },
      { title: "Google Scholar", subject: "All subjects", category: "Reference", url: "https://scholar.google.com/" }
    ],
    announcements: [
      { title: "Welcome to the 21T class hub", body: "This is a sample pinned notice. Real announcements from officers go here with a date and source.", date: d(-1), category: "General", source: "Class officers (sample)", pinned: true, priority: "important" },
      { title: "Room change for Subject B", body: "Sample schedule change. Always include the date it applies to and who confirmed it.", date: d(-3), category: "Schedule change", source: "Subject B instructor via class rep (sample)" },
      { title: "Reminder: Quiz 2 this week", body: "Sample reminder. Coverage as announced in class.", date: d(-4), category: "Reminder", source: "Class secretary (sample)" },
      { title: "Org fair photos are in the Vault", body: "Sample community update.", date: d(-12), category: "Community", source: "Class officers (sample)" }
    ],
    events: [
      { title: "Class photo day", date: d(6, "14:00"), place: "Campus (TBA)", details: "Sample event. Wear the agreed outfit.", category: "Class" },
      { title: "Group presentations", date: d(13, "09:00"), place: "Room TBA", details: "Sample event. Presentation order posted by the instructor.", category: "Academic" },
      { title: "End-of-sem hangout", date: d(40, "17:00"), place: "Details shared in class chat", details: "Sample event. Private details stay in the class chat.", category: "Hangout" },
      { title: "Org fair", date: d(-12, "10:00"), place: "Campus grounds", details: "Sample past event.", category: "Campus" }
    ],
    recognitions: [
      { name: "Classmate B", title: "Dean's Lister", category: "Dean's List", term: "Year 1 · Sem 2", details: "Sample entry. Add only with the student's okay." },
      { name: "Classmate E", title: "Dean's Lister", category: "Dean's List", term: "Year 1 · Sem 2", details: "Sample entry." },
      { name: "Classmate C", title: "Best Capstone Pitch", category: "Award", term: "Year 2 · Sem 1", details: "Sample entry. Department-level award." },
      { name: "Classmate H", title: "Regional Hackathon Finalist", category: "Competition", term: "Year 2 · Sem 1", details: "Sample entry." },
      { name: "Classmate K", title: "Academic Scholar", category: "Scholarship", term: "Year 2 · Sem 1", details: "Sample entry." }
    ],
    achievements: [
      { title: "Party Formed", detail: "Everyone survived the first week together.", tier: "class", unlocked: true, date: "Year 1 · Sem 1" },
      { title: "First Group Project Shipped", detail: "Proposal to presentation, as one party.", tier: "gold", unlocked: true, date: "Year 1 · Sem 2" },
      { title: "Level Cleared: Year 1", detail: "Two semesters down.", tier: "cleared", unlocked: true, date: "Year 1" },
      { title: "Org Fair Crew", detail: "Showed up for the campus fair together.", tier: "special", unlocked: true, date: "Year 2 · Sem 1" },
      { title: "Boss Battle: Midterms", detail: "Unlocks after midterms week.", tier: "gold", unlocked: false },
      { title: "Graduation", detail: "The final level.", tier: "cleared", unlocked: false }
    ],
    memories: ["First day","Org fair","Lab day","Group project","Christmas party","Finals night","Field trip","Sem 1 recap"].map((t, i) => ({
      title: t, caption: "Sample memory card — replace with a consented class photo.", date: i < 4 ? "Year 2 · Sem 1" : "Year 1",
      term: i < 4 ? "Year 2 · Sem 1" : "Year 1", event: ["Class","Campus","Academic","Academic","Celebration","Academic","Trip","Class"][i], image: "", alt: "" })),
    trivia: [
      { q: "Sample: Which subject meets in the lab?", choices: ["Subject A", "Subject C", "Subject F"], answer: 1 },
      { q: "Sample: What does the class call midterms here?", choices: ["Boss battle", "Side quest", "Patch notes"], answer: 0 },
      { q: "Sample: What is the 21T supporting tagline?", choices: ["Game never over", "Different players. One party.", "Press start"], answer: 1 }
    ]
  };
})();
