# DoseMate PRD — Part 3: UI/UX

---

## Design Direction

Clean, minimal visual style with a dark-mode-first design approach. Large touch targets throughout. Prioritize legibility and simplicity over density — the app needs to work well for elderly users as a primary audience.

---

## Navigation

Bottom navigation with five tabs:
- 🏠 Home
- 💊 Medicines
- 📅 Calendar
- 📊 Reports
- ⚙ Settings

---

## Screens

1. **Home/Dashboard** — today's medicines, next reminder, missed doses, remaining stock, daily progress summary
2. **Medicines** — list view + add/edit medicine form
3. **Calendar** — monthly view with taken/missed/upcoming markers; tap a date to see that day's history
4. **Reports** — adherence charts and medicine-wise breakdown
5. **Settings** — theme toggle, family profiles management, emergency info, accessibility options

---

## Theming

- Light mode
- Dark mode
- System theme (follows device setting)

---

## Accessibility

- Large text mode
- High contrast mode
- Simple, uncluttered navigation
- Big, easy-to-tap buttons
- Designed to be genuinely usable for elderly users, not just cosmetic accommodations

---

## Notification UX

- Notifications show medicine name + dosage at a glance
- Three inline action buttons: ✅ Taken, ⏰ Snooze, ❌ Skip
- No need to open the app to log a dose

---

## Widgets

- Upcoming medicine widget
- Today's progress widget
- Quick "mark as taken" widget action

---

## Gamification UI

- Visible streak counter (e.g., "🔥 15 Days without missing medicine")
- Badge showcase: Perfect Week, 30-Day Streak, 100 Medicines Taken

---

## Key UX Principles

- Zero-friction dose logging — the fastest path from notification to "marked taken" should require no more than one tap
- Family profile switching should be immediately obvious but not intrusive for single-user households
- Low-stock and refill warnings should be visible without being alarming
- Calendar and history views should make it easy to spot patterns (e.g., repeated missed doses) at a glance
