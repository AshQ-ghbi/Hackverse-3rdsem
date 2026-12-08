# Campus Connect – JNCT



**HackVerse 2026 · Smart Campus AI Ecosystem**

An AI-powered campus companion for JNCT (Bhopal, Madhya Pradesh). Students get instant answers, plain-language notices and routed support tickets. Admins publish notices and run the ticket queue. All of it sits on one editorial-light web app powered by the Gemini API.

\---

## 1\. Problem statement



On a typical campus, the information a student needs is scattered and slow to reach:

* **Answers are hard to find.** Which department handles my scholarship? Where is the exam cell and when is it open? Students walk between offices or ask seniors.
* **Notices are dense and easy to miss.** Circulars arrive as long paragraphs or WhatsApp screenshots. Deadlines, eligibility and required documents are buried inside.
* **Support requests get lost.** Complaints go to the wrong desk, have no priority, and students have no visibility into progress.



## 2\. Smart Campus alignment

|Smart Campus pillar|How Campus Connect delivers it|
|-|-|
|Intelligent information access|Intent-aware assistant answers in English or Hindi and points to the exact department, location and office hours.|
|Digital administration|Admins publish categorized notices and manage tickets from one console.|
|Student-centric services|Notices become action checklists. Tickets are auto-classified, prioritized and tracked.|
|Inclusive and accessible|Hindi support, screenshot and photo input, mobile-first layout.|
|Data-driven operations|Ticket counts by status (Total, Open, In Progress, Resolved) give admins a live picture of campus issues.|

## 

## 3\. Gemini API features



1. **Intent-to-Action assistant (`/api/chat`).** A student's question is classified by intent and category. The response carries a grounded answer, the owning department, step-by-step guidance, sources and a **suggested action** (visit department, call office, open notices, raise ticket) that the UI turns into a one-tap button.
2. **Multimodal Notice Extractor (`/api/notices?action=analyze`).** Paste text, press Ctrl+V on a screenshot, or upload a photo of a notice board. Images are compressed in the browser (3 MB or less) and Gemini returns a structured breakdown: summary, target audience, eligibility, deadline, required documents and an interactive action checklist.
3. **AI Ticket Classifier (`/api/tickets`).** A free-text complaint is converted into a titled ticket with category, priority, one-line summary and an assigned department.
4. **Fallbacks and transparency.** Every AI response reports the `modelUsed`, and the UI shows it. When the AI service is unavailable the API returns a typed error (`502` or `503`) and the UI shows a friendly retry banner instead of failing silently. Chat answers are grounded on the curated campus knowledge base in `src/data/jnctKnowledge.js`.

## 

## 4\. Roles and demo access



The app opens on a two-role sign-in screen.

|Role|What they can do|Demo login|
|-|-|-|
|**Student**|Ask the assistant, browse and analyze notices, raise and track their own tickets, browse the department directory.|**1-Click Demo Student Login**: Aarav Sharma, `CS23-0045`, B.Tech CSE • 3rd Sem|
|**Admin**|Everything above, plus publish notices and manage the ticket queue (Open → In Progress → Resolved).|**1-Click Demo Admin Login**: passcode `jnct2026`|



Session state is kept in `sessionStorage` (`cc\_user`, and the admin passcode under `cc\_admin\_passcode`). Closing the tab signs you out. The passcode is checked by the API through the `x-admin-passcode` header on every admin action.

> The demo passcode is for the hackathon only. Set your own `ADMIN\_PASSCODE` before any real deployment.

## 

## 5\. Tech stack

React 19 · Vite 8 · Tailwind CSS v4 (`@tailwindcss/vite`, no config file) · Lucide React · Vercel serverless functions (`/api`) · Google Gemini API

**Design system:** editorial light theme. Canvas `#FAF9F6`, cards `#FFFFFF`, borders `#E4E4E0`, ink `#18181B`, single accent `#EA580C`. Plus Jakarta Sans for bold uppercase headings and JetBrains Mono for tracked eyebrow labels.

## 

## 6\. Folder structure

```
.
├── api/                      # Vercel serverless functions
│   ├── chat.js               # POST /api/chat
│   ├── notices.js            # GET list · POST ?action=analyze | create
│   ├── tickets.js            # GET list · POST create · PATCH status
│   └── (geminiClient.js)     # Shared Gemini client used by the functions
├── src/
│   ├── data/
│   │   └── jnctKnowledge.js  # campusProfile, departments, quickSamplePrompts
│   ├── lib/
│   │   ├── api.js            # Typed fetch client for every endpoint
│   │   ├── image.js          # Client-side image compression (<= 3 MB)
│   │   ├── format.js         # Date, contact and text helpers
│   │   └── cn.js
│   ├── components/
│   │   ├── auth/LoginGate.jsx        # Student / Admin sign-in
│   │   ├── layout/Navbar.jsx         # Floating pill navbar + role badge
│   │   ├── assistant/ResultPanel.jsx
│   │   └── ui/                       # Button, Badge, Card, Eyebrow, PageHeader,
│   │                                 # Spinner, ErrorBanner, EmptyState
│   ├── pages/
│   │   ├── AssistantPage.jsx         # 01. Live Assistant
│   │   ├── NoticesPage.jsx           # 02. Notices
│   │   └── TicketsPage.jsx           # 03. Tickets \& Support
│   ├── App.jsx                       # Session state, routing, layout
│   ├── main.jsx
│   └── index.css                     # Tailwind v4 @theme tokens
├── index.html
└── README.md
```

## 

## 7\. Local setup



**Prerequisites:** Node.js 18+, a Gemini API key, and the [Vercel CLI](https://vercel.com/docs/cli) (`npm i -g vercel`).

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
#    Create .env.local in the project root. Use the exact variable names your
#    api/ functions read (typically the Gemini key and the admin passcode):
#    GEMINI\_API\_KEY=your-gemini-key
#    ADMIN\_PASSCODE=jnct2026

# 3. Run the frontend and the /api functions together
vercel dev
```

Open the URL printed by `vercel dev` (usually `http://localhost:3000`).

Running `npm run dev` alone serves only the frontend, so `/api/\*` calls will fail. If your API is hosted elsewhere, set `VITE\_API\_BASE=https://your-api-origin` in `.env` and the client will use it.

## 

## 8\. Deploy to Vercel



1. Push the repository to GitHub.
2. In Vercel choose **Add New → Project** and import the repository.
3. Framework preset: **Vite**. Build command `npm run build`, output directory `dist` (both are the defaults).
4. Under **Settings → Environment Variables** add the same variables as in `.env.local` (Gemini key and admin passcode) for Production and Preview.
5. Click **Deploy**. The files in `/api` are deployed automatically as serverless functions on the same domain, so no `VITE\_API\_BASE` is needed.
6. Open the live URL and use the two demo logins to walk through both roles.



## 9\. 2-minute demo script



1. **Student demo login**, then ask: *"Where do I submit my scholarship form?"* Show the department card and the suggested action button.
2. Switch the language to **HI** and ask again.
3. **Notices:** open a scholarship notice and click **Analyze with Gemini**. Tick off the checklist.
4. Paste a notice **screenshot** with Ctrl+V and analyze it.
5. **Tickets:** submit a complaint and watch it get classified and routed.
6. **Switch role → Admin demo login.** Publish a notice and move the ticket from Open to In Progress to Resolved.



## 10\. Data disclaimer

Campus data in `src/data/jnctKnowledge.js` is curated for this hackathon demo. Always confirm critical details with the respective JNCT office.

