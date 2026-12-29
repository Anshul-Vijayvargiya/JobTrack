# JobTrack — Personal Job Application Tracker

A clean, beginner-friendly full-stack personal job application management system built with **React + Vite**, **React Router**, **Recharts**, **Axios**, **Node.js + Express**, and **MongoDB Atlas (Mongoose)**.

## Features

1. **Dashboard**: Total Applications, Applied, Shortlisted, Interviews Scheduled, Selected, Rejected, On Hold / Pending counts, plus Next Actions, Upcoming Interviews, Pending Follow-ups, and Recent Applications.
2. **My Applications**: Full CRUD for job applications (company, role, location, job type, experience level, salary/CTC, applied date, job source, application link, description, resume used, status, notes) with search, status filter, and date sorting.
3. **Application Status**: Supports `Applied`, `Shortlisted`, `Assessment`, `Interview`, `Selected`, `Rejected`, and `On Hold` with colored status labels.
4. **Interview Tracker**: Track upcoming and completed interviews (HR / Technical / Managerial, date, time, Online / Offline mode, meeting link, prep notes, feedback, result).
5. **Follow-up Reminders**: Track overdue, upcoming, and completed HR follow-up reminders with one-click completion toggle.
6. **Resume Tracker**: Upload multiple resume PDFs (stored via Cloudinary or local disk fallback), track skills & upload dates, see which applications used each resume, and view/download PDFs.
7. **Analytics**: Recharts visualizations for applications per month, interview conversion rate, selection rate, rejection rate, applications by job source, and company-wise application status.
8. **Next Actions**: Automatically derives prioritized next steps from scheduled interviews, pending/overdue follow-ups, and application statuses.

## Project Structure

```text
d:\JobTracker
├── index.html
├── package.json
├── vite.config.js
├── src/
│   ├── components/
│   │   ├── Analytics.jsx
│   │   ├── ApplicationDetails.jsx
│   │   ├── ApplicationForm.jsx
│   │   ├── ApplicationTable.jsx
│   │   ├── Dashboard.jsx
│   │   ├── FollowUpForm.jsx
│   │   ├── FollowUpTracker.jsx
│   │   ├── InterviewForm.jsx
│   │   ├── InterviewTracker.jsx
│   │   ├── Modal.jsx
│   │   ├── NextActions.jsx
│   │   ├── ResumeForm.jsx
│   │   ├── ResumeTracker.jsx
│   │   ├── SearchFilterBar.jsx
│   │   ├── Sidebar.jsx
│   │   └── StatusBadge.jsx
│   ├── data/
│   │   └── constants.js
│   ├── services/
│   │   └── api.js
│   ├── utils/
│   │   └── nextActions.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
└── server/
    ├── config/
    │   ├── cloudinary.js
    │   └── db.js
    ├── middleware/
    │   ├── errorHandler.js
    │   └── upload.js
    ├── models/
    │   ├── Application.js
    │   ├── FollowUp.js
    │   ├── Interview.js
    │   └── Resume.js
    ├── routes/
    │   ├── authRoutes.js
    │   ├── applicationRoutes.js
    │   ├── gmailRoutes.js
    │   ├── followUpRoutes.js
    │   ├── interviewRoutes.js
    │   └── resumeRoutes.js
    ├── .env
    ├── .env.example
    ├── index.js
    └── package.json
```

## Setup & Run Locally

### 1. Configure Backend Environment

Edit `server/.env` and add your MongoDB Atlas connection string, a strong JWT secret, an email provider for verification, and Google OAuth credentials:

```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/careertrack?retryWrites=true&w=majority
CLIENT_URL=http://localhost:5173
JWT_SECRET=<long-random-secret>
BREVO_API_KEY=<brevo-api-key>
EMAIL_FROM=JobTrack <verified-sender@example.com>
# SMTP fallback for hosts that permit outbound SMTP:
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=<smtp-username>
SMTP_PASS=<smtp-password>
GOOGLE_CLIENT_ID=<google-oauth-client-id>
GOOGLE_CLIENT_SECRET=<google-oauth-client-secret>
GOOGLE_REDIRECT_URI=http://localhost:5000/api/gmail/callback
GMAIL_TOKEN_ENCRYPTION_KEY=<64-hex-character-random-key>
GMAIL_SYNC_DAYS=60
GMAIL_SYNC_MAX_PAGES=4
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

> If Cloudinary keys are left blank, uploaded resume PDFs are stored locally under `server/uploads/resumes`.

New accounts are created only after the user enters the one-time code sent to their email. Configure Brevo's HTTPS API key and a verified sender for Render Free, or SMTP credentials on a host that permits outbound SMTP. Verification codes expire after 10 minutes and allow up to 5 attempts.

### Gmail OAuth setup

1. In Google Cloud Console, create/select a project and enable the Gmail API.
2. Configure the OAuth consent screen. While the app is in Testing, add your Google account as a test user.
3. Create an OAuth Client ID of type **Web application**. Add `http://localhost:5000/api/gmail/callback` as an authorized redirect URI.
4. Put its client ID and secret in `server/.env`. Generate the token encryption key with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` and set it as `GMAIL_TOKEN_ENCRYPTION_KEY`.
5. Restart the backend and frontend. Open **Settings → Connect Gmail**, approve read-only Gmail access, then use **Sync Now**.

OAuth tokens remain on the server and are encrypted at rest. JobTrack requests only `gmail.readonly`; message bodies are processed in memory and not retained. Sync checks a configurable recent date window and page limit. Detections stay in **Email Detections** until you edit and approve them. Approval creates the existing Application record with source `Gmail` and status `Applied`.

### Gmail feature checks

Run `npm test` from `server` for sent-email detection unit checks. To exercise OAuth, sync, and review end to end, configure a Google OAuth client and MongoDB, connect a test Gmail account, and test a job-application email plus an unrelated sent message. Then verify editing, duplicate warnings, approve, discard, disconnect, and revoked access handling from the UI.

### 2. Install & Start Backend

```bash
cd server
npm install
npm run dev
```

### 3. Install & Start Frontend

```bash
npm install
npm run dev
```
