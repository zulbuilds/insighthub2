# InsightHub — Collaborative Training & Development Platform

**Author:** Zul Suriya | Senior ERP Consultant  
**Backend:** Google Sheets API v4 (collaborative, multi-user)  
**Hosting:** Static files — GitHub Pages, Netlify, or any web server

---

## Quick Start

### 1. Deploy to GitHub Pages
1. Create a new GitHub repository
2. Upload all files from the `InsightHub/` folder
3. Go to **Settings → Pages → Source: main branch → /(root)**
4. Your site will be live at `https://yourusername.github.io/InsightHub/`

### 2. First Load
- The app auto-creates all required sheets and seeds demo data on first load
- This takes ~10-15 seconds — you'll see a loading spinner
- After initial setup, subsequent loads are fast

### 3. Share with Team
- Admin dashboard: `your-url/index.html`
- Survey links: Click "Share" on any survey card to copy the link

---

## Features

| Feature | Description |
|---------|-------------|
| **Employee Management** | Full CRUD with tags, skills, links, notes |
| **Status Tags** | Color-coded: High Performer, Flight Risk, New Hire, Promotion Ready, custom |
| **Skills Tracking** | Per-employee with Beginner/Intermediate/Expert levels |
| **Surveys** | Create, distribute, collect responses, view analytics |
| **Training Plans** | Track skill gaps and recommended training |
| **Next Review Dates** | Dashboard alerts for upcoming and overdue reviews |
| **Activity Feed** | Real-time log of all platform actions |
| **Department Dashboard** | Visual department breakdown with click-to-filter |
| **Search & Filters** | Search by name, filter by department/tag/skill |
| **Export to CSV** | One-click download of all employee data |
| **Dashboard Charts** | Department overview with Chart.js |
| **Notes/Comments** | Timestamped activity log per employee |
| **Links/Attachments** | Add URLs per employee profile |
| **Mobile Responsive** | Full touch-friendly mobile experience |
| **Print-Friendly** | Clean print CSS for profiles and reports |

---

## Google Sheets Structure

The app automatically creates these sheets:

| Sheet | Purpose |
|-------|---------|
| `employees` | Employee records |
| `surveys` | Survey definitions |
| `survey_questions` | Questions per survey |
| `survey_responses` | Collected responses |
| `training_plans` | Training assignments |
| `employee_links` | URLs attached to profiles |
| `employee_skills` | Skills with proficiency levels |
| `employee_notes` | Timestamped notes |
| `employee_tags` | Status tags per employee |
| `activity_log` | Platform activity feed |

---

## Troubleshooting

### "Connection Error" on load
- Check browser console (F12) for specific error
- Ensure the Google Sheet is shared with the service account email
- Service account: `insighthub-app@insighthub-486917.iam.gserviceaccount.com`

### Slow loading
- First load creates sheets + seeds data (15-20 seconds is normal)
- Subsequent loads use caching (~2-3 seconds)
- Google Sheets API has rate limits — the app handles retries automatically

### Survey link not working
- Ensure `survey.html` is in the same directory as `index.html`
- The link format is: `your-url/survey.html?survey=1`

### Data not updating
- The app caches data for 5 seconds
- Click to another page and back, or refresh
- Use "Reset Demo" to restore default data

### CORS errors
- The app uses the Google Sheets API directly (no CORS issues)
- If you see CORS errors, check if your hosting serves files correctly

---

## File Structure

```
InsightHub/
├── index.html          # Admin dashboard
├── survey.html         # Employee survey page
├── css/
│   └── style.css       # All styles, mobile responsive
├── js/
│   ├── database.js     # Google Sheets API integration
│   └── app.js          # Main application logic
└── README.md           # This file
```

---

## Tech Stack
- **Frontend:** Vanilla JavaScript (ES6+), HTML5, CSS3
- **Backend:** Google Sheets API v4 via Service Account
- **Charts:** Chart.js 4.4
- **Auth:** JWT signed with Web Crypto API (browser-native)
- **Hosting:** Any static file server

---

Built with ❤️ as a weekend project to make T&D management accessible.
