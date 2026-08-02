# DoseMate PRD — Part 2: Features

---

## User Stories

- As a user, I want reminders for each dose so I don't forget to take my medicine.
- As a user, I want to mark a dose as taken/skipped directly from the notification without opening the app.
- As a caregiver, I want separate profiles for each family member so I can manage everyone's medicines in one place.
- As a user, I want to see how much medicine I have left so I can refill before running out.
- As a user, I want to track a medicine course (e.g., 7-day antibiotic) so reminders stop automatically when it ends.
- As a user, I want to store my prescriptions and doctor details so I don't need paper records.
- As a caregiver of an elderly parent, I want large text and simple navigation so the app is easy for them to use.
- As a user, I want to see adherence reports so I can share progress with my doctor.

---

## Feature List

### Dashboard (Home)
Shows today's medicines, next upcoming reminder, missed doses, remaining stock, and daily progress.
Progress summary format: Taken / Remaining / Missed counts (e.g., ✓ 3 Taken, ○ 2 Remaining, ✗ 1 Missed).

### Medicine Management
Add/edit medicine with fields:
- Name, brand, generic name
- Type: Tablet, Capsule, Syrup, Injection, Cream, Drops
- Strength, dosage, color (optional), photo, notes

### Reminder System
- Frequencies: Daily, Twice daily, Three times daily, Weekly, Monthly, Custom
- Custom scheduling supports specific times (e.g., 8:00 AM), alternate days, specific weekdays, and interval-based (e.g., every 8 hours)

### Smart Notifications
- Notification shows medicine name and dosage
- Inline action buttons: ✅ Taken, ⏰ Snooze, ❌ Skip
- All actions completable without opening the app

### Medicine History
- Logs status per dose: Taken, Skipped, Missed, Late
- Filterable by week, month, medicine, or family member

### Medicine Course Tracker
- Tracks progress (e.g., "Day 4 of 7", "3 Days Remaining")
- Automatically ends reminders when course completes

### Stock Manager
- Tracks current stock (e.g., "40 Tablets")
- Each taken dose decrements stock
- Low-stock warning at user-defined threshold (e.g., "⚠ Only 10 tablets left. Need refill?")

### Refill Reminder
- User sets a minimum stock threshold
- App proactively reminds before medicine runs out

### Prescription Storage
- Stores doctor name, hospital, prescription image, date, diagnosis, and associated medicine list

### Family Profiles
- Multiple profiles per account (e.g., Father, Mother, Child, Grandmother)
- Each profile has independent reminders and history

### Reports
- Daily, weekly, and monthly adherence reports with graphs
- Medicine-wise breakdown

### Calendar View
- Shows taken, missed, and upcoming medicines by date
- Tapping a date opens that day's history

### Search
- Search across medicines, doctors, prescriptions, and notes

### Emergency Information
- Stores blood group, emergency contact, allergies, medical conditions, and doctor contact

### Data Backup (Future)
- Google Drive / Dropbox sync
- JSON export and restore

### PDF Export
- Generates medicine history, doctor visit reports, and prescription summaries

### Widgets
- Upcoming medicine, today's progress, quick "mark as taken" action

### Voice Reminder (Optional)
- Spoken reminder: "Time to take your medicine."

### Gamification
- Streak tracking (e.g., "🔥 15 Days without missing medicine")
- Badges: Perfect Week, 30-Day Streak, 100 Medicines Taken

---

## App Flow

Splash → Home → Today's Medicines → Reminder → Taken/Skip → History Updated → Stock Updated
