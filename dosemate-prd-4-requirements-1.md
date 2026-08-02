# DoseMate PRD — Part 4: Requirements

---

## Functional Requirements Summary

- App must support adding, editing, and deleting medicines with full metadata (name, brand, generic name, type, strength, dosage, color, photo, notes)
- App must support configurable reminder schedules (daily, twice/three-times daily, weekly, monthly, custom intervals)
- App must send local notifications with inline Taken/Snooze/Skip actions
- App must log every dose event with a status (Taken, Skipped, Missed, Late) and timestamp
- App must support course-based medicines that auto-stop reminders after a defined duration
- App must track stock levels per medicine and decrement automatically on each taken dose
- App must support user-configurable low-stock and refill thresholds
- App must support storing prescriptions with associated doctor, hospital, date, diagnosis, and image
- App must support multiple family member profiles, each with independent medicines and history
- App must generate adherence reports (daily/weekly/monthly) with charts
- App must support a searchable calendar view of medicine history
- App must support global search across medicines, doctors, prescriptions, and notes
- App must store emergency information (blood group, contacts, allergies, conditions)
- App must support Light/Dark/System theming

---

## Non-Functional Requirements

- **Offline-first:** Full core functionality (reminders, tracking, stock) must work with no internet connection.
- **Privacy:** No account required to get started; data stored locally by default.
- **Reliability:** Notifications must fire consistently even under OS-level battery-optimization restrictions.
- **Accessibility:** Must support large text and high-contrast modes throughout, not just in select screens.
- **Performance:** Dashboard and history views should load instantly from local storage with no perceptible lag, even with years of accumulated history.

---

## Data Requirements

Suggested data entities:
- **Family Profiles** — one per household member
- **Medicines** — linked to a profile
- **Reminders** — linked to a medicine, with schedule type and time(s)
- **Dose Logs** — linked to a reminder occurrence, with status and timestamp
- **Prescriptions** — linked to a profile
- **Stock** — linked to a medicine, with current count and refill threshold

---

## Out of Scope (for initial build)

- Cloud sync/backup (planned for a future release)
- Smartwatch integration
- Medication interaction checker
- Barcode scanning
- Pharmacy locator
- Multi-language support
- Doctor appointment tracker
- Shared caregiver access

---

## Risks & Open Questions

- **Notification reliability:** Aggressive battery optimization on some Android OEMs (e.g., Xiaomi, Oppo) can suppress local notifications — needs explicit handling and/or user education.
- **Data loss risk:** Since data is local-only by default, device loss or reset before backup is enabled could wipe history — consider prompting backup setup early once that feature exists.
- **Multi-profile complexity:** Needs a UX decision on how switching between family profiles works without adding friction for single-user households.
- **Voice reminder scope:** Not yet decided whether this uses on-device text-to-speech or a cloud service — affects the offline-first guarantee if cloud-based.
