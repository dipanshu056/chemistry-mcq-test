# Class 10 Chemistry Online MCQ Portal (Sunder Kiran Public School)
#Links:
- **Click on -** https://chemistry-mcq-test-awwo.vercel.app/.
- **Result on - ** https://docs.google.com/spreadsheets/d/1xHz_skrP-HsGKOxKV0FTVQlV0GBdf5fxlq14flD0T38/edit?gid=0#gid=0.

## Features Included
- **Registration Screen:** Student Name, Roll Number, Class & Section.
- **Mandatory Terms & Conditions Checkbox:** Exam starts only after reading and ticking the T&C box.
- **50 Board-Standard Chemistry MCQs:** Balanced across Chapters 1, 2, 3, and 4.
- **45-Second Per-Question Timer:** Automatically advances to the next question when 45 seconds expire; auto-submits after Q50.
- **No Negative Marking:** +1 for correct answers, 0 for wrong/unattempted.
- **Instant Score + Google Sheet Sync:** Students see their score & answer key immediately, and results are recorded in your Google Sheet.

## Setup Steps
1. Create a Google Sheet -> `Extensions` -> `Apps Script` -> paste `google-apps-script.gs` -> Deploy as **Web App** (Who has access: **Anyone**).
2. Copy the Web App URL and paste it in `src/App.jsx` at `GOOGLE_SCRIPT_URL` (or set `VITE_GOOGLE_SCRIPT_URL` in Vercel).
3. Run `npm install` and `npm run dev` locally, or push to GitHub and deploy on Vercel.
