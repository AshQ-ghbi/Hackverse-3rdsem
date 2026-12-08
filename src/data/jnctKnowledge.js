/**
 * Campus Connect – JNCT | Grounded Demo Knowledge Base
 * ---------------------------------------------------------------------------
 * Jai Narain College of Technology (JNCT), Bhopal.
 *
 * DATA NOTE: Only the address, affiliation, office hours and the three phone
 * numbers in `campusProfile` are real, supplied facts. Everything else
 * (notices, FAQs, events, tickets, room locations, dates, sources) is DEMO
 * DATA written for the HackVerse 2026 prototype. The AI layer must answer
 * ONLY from these records, cite `sourceTitle` / notice titles, and never
 * invent dates, contacts or procedures that are not present here.
 *
 * Date format: ISO "YYYY-MM-DD" (timestamps: ISO 8601 UTC).
 */

// ---------------------------------------------------------------------------
// 1. CAMPUS PROFILE
// ---------------------------------------------------------------------------
export const campusProfile = {
  id: "jnct-bhopal",
  name: "Jai Narain College of Technology",
  shortName: "JNCT",
  city: "Bhopal",
  state: "Madhya Pradesh",
  address:
    "New Chouksey Nagar, Lambakheda, Berasia Road, Bhopal – 462038, Madhya Pradesh",
  pincode: "462038",
  affiliation: "Rajiv Gandhi Proudyogiki Vishwavidyalaya (RGPV)",
  approval: "All India Council for Technical Education (AICTE)",
  officeHours: "8:45 AM – 3:30 PM",
  contacts: {
    office: "0755-6615600",
    admission: "7440777555",
    trainingAndPlacement: "9039697117",
  },
  dataDisclaimer:
    "Prototype demo data for HackVerse 2026. Verify critical details with the college office.",
};

// ---------------------------------------------------------------------------
// 2. DEPARTMENTS (6)
// ---------------------------------------------------------------------------
export const departments = [
  {
    id: "dept-cse",
    name: "Computer Science & Engineering (CSE)",
    location: "Academic Block, 2nd Floor (Demo)",
    officeHours: "8:45 AM – 3:30 PM",
    contact: "0755-6615600 (Main Office – ask for CSE Department)",
    services: [
      "Timetable and faculty availability queries",
      "Lab allocation and lab-slot requests",
      "Mini-project and major-project guidance",
      "Department-level attendance corrections",
    ],
  },
  {
    id: "dept-aids",
    name: "Artificial Intelligence & Data Science (AI & DS)",
    location: "Academic Block, 3rd Floor (Demo)",
    officeHours: "8:45 AM – 3:30 PM",
    contact: "0755-6615600 (Main Office – ask for AI & DS Department)",
    services: [
      "Timetable and faculty availability queries",
      "AI/ML lab access and slot requests",
      "Project and hackathon mentoring",
      "Department-level attendance corrections",
    ],
  },
  {
    id: "dept-exam",
    name: "Examination Cell",
    location: "Administrative Block, Ground Floor (Demo)",
    officeHours: "8:45 AM – 3:30 PM",
    contact: "0755-6615600 (Main Office – ask for Examination Cell)",
    services: [
      "Mid-semester exam schedules and seating information",
      "RGPV exam form guidance and admit-card help",
      "Marksheet and result-related queries",
      "Re-evaluation and photocopy form guidance",
    ],
  },
  {
    id: "dept-accounts",
    name: "Accounts & Fees",
    location: "Administrative Block, Ground Floor (Demo)",
    officeHours: "8:45 AM – 3:30 PM",
    contact: "0755-6615600 (Main Office – ask for Accounts & Fees)",
    services: [
      "Fee payment and duplicate fee receipts",
      "Bonafide certificate requests",
      "Scholarship document verification",
      "Fee-related clearance and no-dues entries",
    ],
  },
  {
    id: "dept-library",
    name: "Digital Library",
    location: "Library Building, 1st Floor (Demo)",
    officeHours: "8:45 AM – 3:30 PM",
    contact: "0755-6615600 (Main Office – ask for Library)",
    services: [
      "Library card issue and renewal",
      "Book Bank scheme for eligible students",
      "E-journals and digital resource access",
      "Library no-dues clearance",
    ],
  },
  {
    id: "dept-it",
    name: "IT & Portal Support",
    location: "Computer Centre, Ground Floor (Demo)",
    officeHours: "8:45 AM – 3:30 PM",
    contact: "0755-6615600 (Main Office – ask for IT & Portal Support)",
    services: [
      "Student portal login and password reset",
      "ID card reprint and replacement",
      "Campus Wi-Fi and college email access issues",
      "Computer-lab software and account problems",
    ],
  },
];

// ---------------------------------------------------------------------------
// 3. INITIAL NOTICES (6)
// ---------------------------------------------------------------------------
export const initialNotices = [
  {
    id: "notice-001",
    title: "Scholarship Renewal – Document Submission",
    category: "Scholarship",
    date: "2026-12-02",
    deadline: "2026-12-20",
    targetAudience: "All scholarship-holding students",
    content:
      "Students receiving a scholarship must submit their renewal documents at the Accounts & Fees desk by 20 December 2026. Carry the previous semester marksheet, the latest fee receipt, a copy of the college ID card and the scholarship acknowledgement slip. Incomplete files will not be forwarded for verification.",
  },
  {
    id: "notice-002",
    title: "3rd Semester Mid-Sem Examination Schedule",
    category: "Examination",
    date: "2026-12-03",
    deadline: "2026-12-12",
    targetAudience: "3rd Semester students (CSE and AI & DS)",
    content:
      "Mid-Semester examinations for 3rd Semester run from 15 December 2026 to 19 December 2026. Students must collect their seating slip from the Examination Cell and complete ID verification by 12 December 2026. Students without a valid college ID card must first request a reprint from IT & Portal Support.",
  },
  {
    id: "notice-003",
    title: "HackVerse 2026 – Solo Hackathon Registration",
    category: "Event",
    date: "2026-11-28",
    deadline: "2026-12-05",
    targetAudience: "All students",
    content:
      "HackVerse 2026, a 5-hour solo hackathon, is scheduled for 8 December 2026. Registration closed on 5 December 2026. Participants should bring their own laptops and build a working prototype within the time limit. Mentors from CSE and AI & DS will be available during the event.",
  },
  {
    id: "notice-004",
    title: "Library Book Bank – Semester Issue",
    category: "Library",
    date: "2026-12-04",
    deadline: "2026-12-18",
    targetAudience: "Eligible students applying for the Book Bank scheme",
    content:
      "The Digital Library is accepting Book Bank applications for the current semester until 18 December 2026. Apply at the Library with a valid library card and college ID. Books are issued for the semester and must be returned before the no-dues process.",
  },
  {
    id: "notice-005",
    title: "Bonafide Certificate & ID Card Drive",
    category: "Administration",
    date: "2026-12-05",
    deadline: "2026-12-16",
    targetAudience: "All students",
    content:
      "A special drive for bonafide certificates and ID card reprints will run until 16 December 2026. Bonafide requests go to the Accounts & Fees desk; ID card reprints go to IT & Portal Support. Bring your fee receipt and one valid photo ID. Requests made after the drive follow the normal office process.",
  },
  {
    id: "notice-006",
    title: "T&P Pre-Placement Talk",
    category: "Placement",
    date: "2026-12-06",
    deadline: "2026-12-11",
    targetAudience: "Final-year and pre-final-year students",
    content:
      "The Training & Placement Cell will hold a pre-placement talk on 12 December 2026 covering preparation, resume expectations and the upcoming recruitment calendar. Interested students must register with the T&P Cell by 11 December 2026. For queries, contact the T&P Cell at 9039697117.",
  },
];

// ---------------------------------------------------------------------------
// 4. CAMPUS FAQS (12)
// ---------------------------------------------------------------------------
export const campusFaqs = [
  {
    id: "faq-001",
    question: "How do I get a bonafide certificate?",
    answer:
      "Submit a written request at the Accounts & Fees desk along with your college ID card and your latest fee receipt. The certificate is issued after the office verifies your enrolment. Processing usually takes 2 to 3 working days, and the Bonafide Certificate & ID Card Drive notice runs until 16 December 2026.",
    category: "Certificates",
    departmentId: "dept-accounts",
    sourceTitle: "Student Services Guide – Certificates (Demo)",
  },
  {
    id: "faq-002",
    question: "I lost my ID card. What should I do?",
    answer:
      "Report the loss to IT & Portal Support at the Computer Centre and request a reprint. Carry a valid photo ID and your latest fee receipt. A replacement card is printed after verification. Until then, ask the Examination Cell about a temporary verification if you have an exam.",
    category: "ID Card",
    departmentId: "dept-it",
    sourceTitle: "Student Services Guide – ID Cards (Demo)",
  },
  {
    id: "faq-003",
    question: "How do I reset my student portal login or password?",
    answer:
      "Visit IT & Portal Support at the Computer Centre with your college ID card and roll number. The desk verifies your identity and resets your portal credentials. Do not share your password with anyone, including classmates.",
    category: "Portal",
    departmentId: "dept-it",
    sourceTitle: "IT & Portal Support Help Sheet (Demo)",
  },
  {
    id: "faq-004",
    question: "What is the attendance policy?",
    answer:
      "Students are expected to maintain at least 75% attendance in each semester, in line with RGPV norms. Attendance shortfalls or errors in the records should be raised with your department office, supported by any proof such as a medical or event participation letter.",
    category: "Attendance",
    departmentId: "dept-cse",
    sourceTitle: "Student Handbook – Attendance Rules (Demo)",
  },
  {
    id: "faq-005",
    question: "Which documents are needed for scholarship renewal?",
    answer:
      "You need the previous semester marksheet, the latest fee receipt, a copy of your college ID card and the scholarship acknowledgement slip. Submit them at the Accounts & Fees desk by 20 December 2026. Incomplete files will not be forwarded for verification.",
    category: "Scholarship",
    departmentId: "dept-accounts",
    sourceTitle: "Notice: Scholarship Renewal – Document Submission (Demo)",
  },
  {
    id: "faq-006",
    question: "How can I get a duplicate fee receipt?",
    answer:
      "Request a duplicate at the Accounts & Fees desk with your college ID card and roll number. The desk checks the payment record and issues a copy. Keep your receipts safe, as they are needed for the bonafide certificate and scholarship renewal.",
    category: "Fees",
    departmentId: "dept-accounts",
    sourceTitle: "Accounts & Fees Desk Guide (Demo)",
  },
  {
    id: "faq-007",
    question: "How do I get a library card?",
    answer:
      "Apply at the Digital Library with your college ID card and one passport-size photo. The Library issues the card after checking your enrolment. The card is required to borrow books and to apply for the Book Bank scheme.",
    category: "Library",
    departmentId: "dept-library",
    sourceTitle: "Digital Library Rules (Demo)",
  },
  {
    id: "faq-008",
    question: "How do I fill the exam form and get my admit card?",
    answer:
      "Exam forms for RGPV examinations are submitted through the official process announced by the Examination Cell. Check with the Examination Cell for the current form window. Admit-card and seating-slip help is also provided there; keep your ID card and fee receipt ready.",
    category: "Examination",
    departmentId: "dept-exam",
    sourceTitle: "Examination Cell Guidelines (Demo)",
  },
  {
    id: "faq-009",
    question: "When are the 3rd semester mid-sem exams?",
    answer:
      "3rd Semester mid-sem examinations run from 15 December 2026 to 19 December 2026. Collect your seating slip from the Examination Cell and complete ID verification by 12 December 2026.",
    category: "Examination",
    departmentId: "dept-exam",
    sourceTitle: "Notice: 3rd Semester Mid-Sem Examination Schedule (Demo)",
  },
  {
    id: "faq-010",
    question: "How does the Book Bank scheme work?",
    answer:
      "Eligible students can apply at the Digital Library with a valid library card and college ID until 18 December 2026. Books are issued for the semester and must be returned before the no-dues process.",
    category: "Library",
    departmentId: "dept-library",
    sourceTitle: "Notice: Library Book Bank – Semester Issue (Demo)",
  },
  {
    id: "faq-011",
    question: "What are the college office hours and main contact numbers?",
    answer:
      "The college office hours are 8:45 AM to 3:30 PM. The Office number is 0755-6615600, the Admission helpline is 7440777555 and the Training & Placement Cell number is 9039697117. The campus is at New Chouksey Nagar, Lambakheda, Berasia Road, Bhopal – 462038.",
    category: "General",
    departmentId: "dept-accounts",
    sourceTitle: "JNCT Campus Profile",
  },
  {
    id: "faq-012",
    question: "How do I register for the T&P pre-placement talk?",
    answer:
      "Final-year and pre-final-year students should register with the Training & Placement Cell by 11 December 2026. The talk is on 12 December 2026. For queries, call the T&P Cell at 9039697117.",
    category: "Placement",
    departmentId: "dept-cse",
    sourceTitle: "Notice: T&P Pre-Placement Talk (Demo)",
  },
];

// ---------------------------------------------------------------------------
// 5. UPCOMING EVENTS (4)
// ---------------------------------------------------------------------------
export const upcomingEvents = [
  {
    id: "event-001",
    title: "HackVerse 2026 – Solo Hackathon",
    date: "2026-12-08",
    category: "Technical",
    venue: "Computer Lab Complex (Demo)",
    description:
      "A 5-hour solo hackathon where students build a working prototype. Mentors from CSE and AI & DS will be available.",
  },
  {
    id: "event-002",
    title: "T&P Pre-Placement Talk",
    date: "2026-12-12",
    category: "Placement",
    venue: "Seminar Hall (Demo)",
    description:
      "Preparation guidance, resume expectations and the upcoming recruitment calendar for final-year and pre-final-year students.",
  },
  {
    id: "event-003",
    title: "Bonafide & ID Card Drive – Final Day",
    date: "2026-12-16",
    category: "Administration",
    venue: "Administrative Block (Demo)",
    description:
      "Last day of the special drive for bonafide certificates (Accounts & Fees) and ID card reprints (IT & Portal Support).",
  },
  {
    id: "event-004",
    title: "Library Book Bank – Application Closes",
    date: "2026-12-18",
    category: "Library",
    venue: "Digital Library (Demo)",
    description:
      "Final day to apply for the semester Book Bank scheme at the Digital Library.",
  },
];

// ---------------------------------------------------------------------------
// 6. INITIAL TICKETS (3)
// ---------------------------------------------------------------------------
export const initialTickets = [
  {
    id: "TKT-1001",
    studentName: "Aarav Sharma",
    rollNo: "CS23-0045",
    title: "Cannot log in to student portal",
    category: "Portal",
    priority: "High",
    summary:
      "Student gets an invalid password error on the portal before the mid-sem seating slip deadline.",
    assignedDepartment: "dept-it",
    status: "Open",
    createdAt: "2026-12-07T09:30:00.000Z",
  },
  {
    id: "TKT-1002",
    studentName: "Priya Verma",
    rollNo: "AD23-0112",
    title: "Scholarship renewal document check",
    category: "Scholarship",
    priority: "Medium",
    summary:
      "Student wants to confirm whether the fee receipt copy is enough for scholarship renewal.",
    assignedDepartment: "dept-accounts",
    status: "In Progress",
    createdAt: "2026-12-06T11:15:00.000Z",
  },
  {
    id: "TKT-1003",
    studentName: "Rohan Meena",
    rollNo: "CS23-0078",
    title: "Lost ID card before exams",
    category: "ID Card",
    priority: "High",
    summary:
      "ID card lost; student needs a reprint before ID verification for the 3rd semester mid-sem exams.",
    assignedDepartment: "dept-it",
    status: "Resolved",
    createdAt: "2026-12-05T14:00:00.000Z",
  },
];

// ---------------------------------------------------------------------------
// 7. QUICK SAMPLE PROMPTS (4) – English + Hinglish
// ---------------------------------------------------------------------------
export const quickSamplePrompts = [
  {
    id: "prompt-001",
    label: "Bonafide certificate",
    prompt: "How do I apply for a bonafide certificate and how long does it take?",
    category: "Certificates",
  },
  {
    id: "prompt-002",
    label: "ID card kho gaya",
    prompt: "Mera ID card kho gaya hai, ab kya karna hoga aur kahan jana hai?",
    category: "ID Card",
  },
  {
    id: "prompt-003",
    label: "Mid-sem exam dates",
    prompt: "3rd semester ke mid-sem exams kab hain aur seating slip kahan se milegi?",
    category: "Examination",
  },
  {
    id: "prompt-004",
    label: "Scholarship documents",
    prompt: "Which documents do I need for scholarship renewal and what is the last date?",
    category: "Scholarship",
  },
];
