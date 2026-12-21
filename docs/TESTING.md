# Testing plan

## 1. Automated end-to-end test

`npm test` starts from an empty local database. It drives real browsers against a local Supabase, including real confirmation and reset emails, and checks:

1. An outside email can register and confirm, but waits for approval and sees no data.
2. The NPD head confirms his email and is admin at once.
3. A new user confirms by email, waits for approval and sees no project data.
4. The NPD head approves them; they get in without reloading.
5. A PPC user is approved.
6. A fire-safe project is created.
7. A status change appears live on another user's screen.
8. An Excel attachment uploads and downloads with its name; a PDF opens in a new tab.
9. The QC inspection sheet downloads as `.xlsx` with the project name.
10. The database refuses the following from a normal user, even outside the app:
    - setting stage times;
    - resetting the ageing clock;
    - deleting a project;
    - creating a project with times already set.
11. The tech sheet is completed and passed with a QC remark.
12. Production stages run in sequence and the other stages run in parallel.
13. The costing sheet is visible to the NPD head and PPC only, for both the table and the file.
14. Notifications show in the bell.
15. A disabled user loses access at once.
16. Password reset by email works.
17. Phone and desktop layouts render without errors.

It runs on every push in GitHub Actions (`.github/workflows/test.yml`).

## 2. User acceptance test (each person, on a dummy project)

Use a project named "UAT – dummy". Tick each item and note anything unclear.

**Manish (admin):**
- [ ] Approve two people; disable and re-enable one.
- [ ] Create a fire-safe project; set the tech sheet and design times.
- [ ] Set the three BOP department times; set a time for certification after adding the stage.
- [ ] Mark one stage not applicable and restore it.
- [ ] Approve an edit request on a locked stage.
- [ ] Upload a costing sheet; check that Ashish sees it and Ajay doesn't.
- [ ] Download the JSON backup.

**Ganesh:**
- [ ] Start and complete the tech sheet; upload the technical and kit specification sheets in the Data Center.
- [ ] Upload images, leaflets and the launch date sheet in the pre-launch stage.

**Shashi / Rajat (design):**
- [ ] Complete design; upload the BOMs, DXF, bending and fabrication drawings and the infill sheet.
- [ ] Share a part drawing with Purchase and answer a query.

**Purchase, Tool room and Import:**
- [ ] Each starts their department, replies on a part, marks a part received, and completes the department.

**Ashish (PPC):**
- [ ] Complete material issue; see the costing sheet.

**Ramesh, Sanju, Honey, Padam:**
- [ ] Start, hold (with a reason) and complete your stages; attach photos.
- [ ] Try to edit a stage more than 3 hours after completing it: it should ask for approval.

**Ajay (QC):**
- [ ] Download the QC sheet for laser cutting, fill it, upload it and pass the gate.
- [ ] Reject one stage with a reason and check that it goes back to the owner.

**Everyone:**
- [ ] Use it on your phone.
- [ ] Turn on desktop alerts.
- [ ] Find your work in **My queue**.

## 3. Pilot

Run 1–2 real projects for 3–4 weeks alongside the current Excel tracker. Each week compare the dates, delays and gate results, and list fixes. Go live once a full project has moved through without needing the Excel tracker.
