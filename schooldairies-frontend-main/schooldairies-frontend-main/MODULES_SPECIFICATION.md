# School ERP - Detailed Module Specifications

This document provides detailed specifications for all 24 modules in the School ERP system. Use this as a reference when building each module.

---

## Table of Contents

1. [Module 1: Smart Dashboard](#module-1-smart-dashboard)
2. [Module 2: Student Management](#module-2-student-management)
3. [Module 3: Teacher Management](#module-3-teacher-management)
4. [Module 4: Attendance Management](#module-4-attendance-management)
5. [Module 5: Fees Management](#module-5-fees-management)
6. [Module 6: Examination Module](#module-6-examination-module)
7. [Module 7: Timetable Module](#module-7-timetable-module)
8. [Module 8: HR & Payroll](#module-8-hr--payroll)
9. [Module 9: Accounts Module](#module-9-accounts-module)
10. [Module 10: Communication Module](#module-10-communication-module)
11. [Module 11: Library Management](#module-11-library-management)
12. [Module 12: Transport Management](#module-12-transport-management)
13. [Modules 13-24: Quick Specifications](#modules-13-24-quick-specifications)

---

## Module 1: Smart Dashboard

### Overview
Role-aware personalized dashboard with KPIs, charts, and AI-generated insights.

### Features by Role

#### Principal Dashboard (✅ Implemented)
**Components:**
- 4 stat cards: Total Students, Present Today, Fee Collected, Total Teachers
- Weekly attendance bar chart
- Fee collection line chart
- At-risk students list (AI-flagged)
- Recent activity timeline

**Data Requirements:**
```typescript
GET /api/dashboard/principal
Returns: {
  stats: {
    totalStudents: number,
    presentToday: number,
    feeCollected: number,
    totalTeachers: number
  },
  weeklyAttendance: Array<{ day, present, absent }>,
  feeCollection: Array<{ month, collected, pending }>,
  atRiskStudents: Array<{ id, name, class, issue, severity }>,
  recentActivity: Array<{ id, action, user, time }>
}
```

#### Teacher Dashboard (✅ Implemented)
**Components:**
- 4 stat cards: Classes Today, Total Students, Attendance Rate, Pending Tasks
- Today's schedule with period-wise classes
- Pending tasks list (grading, lesson plans, attendance)
- My classes quick overview

#### Student Dashboard (✅ Implemented)
**Components:**
- 4 stat cards: Overall Attendance, Average Marks, Class Rank, Books Issued
- Today's class schedule
- Recent exam results
- Attendance by subject with progress bars

#### Parent Dashboard (🚧 To Build)
**Components:**
- Ward selection dropdown (if multiple children)
- Ward attendance overview
- Recent results
- Fee payment status
- Upcoming events
- Teacher communication history

---

## Module 2: Student Management

### Priority: HIGH | Phase 2 Week 3-4

### Features

#### 1. Student Admission Form (Multi-step)

**Step 1: Personal Information**
```typescript
Fields:
- firstName, middleName, lastName
- dateOfBirth (date picker)
- gender (radio: Male/Female/Other)
- bloodGroup (select)
- aadhaarNumber (masked input, validation)
- photo (file upload with preview)
```

**Step 2: Academic Information**
```typescript
Fields:
- admissionNumber (auto-generated or manual)
- classId (select from available classes)
- section
- rollNumber
- academicYear
- previousSchool (optional)
- previousClass (optional)
```

**Step 3: Guardian Information**
```typescript
Fields:
- fatherName, fatherPhone, fatherOccupation
- motherName, motherPhone, motherOccupation
- guardianEmail
- emergencyContact
```

**Step 4: Address & Documents**
```typescript
Fields:
- address, city, state, pincode
- Documents upload:
  - Birth Certificate (required)
  - Aadhaar Card (required)
  - Transfer Certificate (if applicable)
  - Photo (required)
  - Other documents
```

**Step 5: Review & Submit**
- Summary of all entered data
- AI duplicate detection check
- Confirm & Submit button

**API Endpoints:**
```
POST /api/students
  Body: Complete student object
  Returns: { id, admissionNumber }

POST /api/students/check-duplicate
  Body: { name, dateOfBirth, aadhaarNumber }
  Returns: { isDuplicate: boolean, matches: Student[] }
```

#### 2. Student List Page

**Components:**
- Search bar (name, admission number, roll number)
- Filters: Class, Section, Status, Gender
- TanStack Table with columns:
  - Photo + Name
  - Admission Number
  - Class & Section
  - Roll Number
  - Attendance %
  - Fee Status
  - Actions (View, Edit, Delete)
- Pagination (10/25/50 per page)
- Export buttons (CSV, Excel, PDF)
- Bulk actions (Promote, Transfer, Generate ID Cards)

**API Endpoints:**
```
GET /api/students?page=1&limit=25&search=&classId=&section=&status=
  Returns: {
    data: Student[],
    total: number,
    page: number,
    pageSize: number
  }
```

#### 3. Student Profile Page

**Layout:**
- Left sidebar: Photo, Basic Info, QR Code
- Main content tabs:
  - Overview (personal, academic, guardian info)
  - Attendance (calendar heatmap + statistics)
  - Fees (payment history + pending)
  - Results (all exams with charts)
  - Documents (uploaded files with preview)
  - Timeline (admission → present, all major events)

**API Endpoints:**
```
GET /api/students/:id
GET /api/students/:id/attendance
GET /api/students/:id/fees
GET /api/students/:id/results
GET /api/students/:id/documents
GET /api/students/:id/timeline
```

#### 4. Bulk Operations

**CSV Import:**
- Download template button
- File upload with drag & drop
- Preview grid showing all rows with validation errors
- Bulk insert with progress bar

**ID Card Generation:**
- Select students (individual or bulk)
- Choose template (portrait/landscape)
- Generate QR code with student data
- Print or download PDF

---

## Module 3: Teacher Management

### Priority: MEDIUM | Phase 3

### Features

#### 1. Teacher Directory
- List view with search and filters
- Department-wise grouping
- Subject assignment view
- Contact information

#### 2. Teacher Profile
- Personal information
- Assigned subjects and classes
- Teaching load (periods per week)
- Performance reviews
- Documents

#### 3. Attendance Tracking
- Biometric integration placeholder
- Manual attendance marking
- Leave requests
- Monthly attendance report

#### 4. Recruitment Pipeline
- Job posting
- Application tracking
- Interview scheduling
- Document verification
- Offer letter generation

---

## Module 4: Attendance Management

### Priority: HIGH | Phase 2 Week 4-5

### Features

#### 1. Mark Attendance (Period-wise)

**UI Components:**
- Class & Section selector
- Date picker (defaults to today)
- Period selector (1-8)
- Subject selector
- Student list with checkboxes:
  - Present (green)
  - Absent (red)
  - Late (yellow)
  - Half Day (orange)
  - On Leave (blue)
- Quick actions: Mark All Present, Mark All Absent
- Remarks field (optional)
- Submit button with optimistic update

**Offline Support:**
- Cache attendance in IndexedDB if offline
- Show "Offline Mode" indicator
- Queue pending submissions
- Auto-sync when back online with Background Sync API

**API Endpoints:**
```
POST /api/attendance/mark
  Body: {
    classId,
    date,
    period,
    subjectId,
    attendance: [{ studentId, status, remarks }]
  }

GET /api/attendance/sync-queue
  Returns: Array of pending attendance records

POST /api/attendance/batch-sync
  Body: Array of queued attendance records
```

#### 2. Attendance Register

**Views:**
- Daily view (all classes)
- Class-wise view (date range)
- Student-wise view (individual attendance history)

**Components:**
- Date range picker
- Class filter
- Attendance grid/table
- Export to Excel/PDF

#### 3. Attendance Analytics

**Charts:**
- Calendar heatmap (monthly view)
- Attendance trend line chart
- Class-wise comparison bar chart
- Time-series analysis

**AI Features:**
- At-risk student detection (< 75% or 3+ consecutive absences)
- Attendance pattern analysis
- Predictive alerts

#### 4. Absence Notifications

**Features:**
- Auto SMS on marking absent
- Parent notification via app
- Email digest (daily/weekly)
- WhatsApp integration (future)

---

## Module 5: Fees Management

### Priority: HIGH | Phase 2 Week 5-6

### Features

#### 1. Fee Structure Builder

**Components:**
- Academic year selector
- Class & section selector
- Fee heads (Add/Remove):
  - Name (e.g., Tuition Fee, Lab Fee, Library Fee)
  - Amount
  - Due date
  - Mandatory (Yes/No)
  - Applicable terms (Annual/Quarterly/Monthly)
- Total calculation
- Save as template

**API Endpoints:**
```
POST /api/fees/structure
GET /api/fees/structure?classId=&academicYear=
PUT /api/fees/structure/:id
```

#### 2. Fee Payment Interface

**Student Fee Page:**
- Student selector (autocomplete)
- Fee structure display with breakdown
- Payment amount input
- Payment method selector:
  - Cash
  - Card
  - Online (Razorpay/Stripe)
  - Cheque (number + bank)
- Apply discount (optional)
- Late fee calculation
- Generate receipt button

**Payment Gateway Integration:**
```typescript
// Razorpay
import Razorpay from 'razorpay';

const options = {
  key: process.env.RAZORPAY_KEY,
  amount: amount * 100, // in paise
  currency: 'INR',
  name: 'School Name',
  description: 'Fee Payment',
  order_id: orderId,
  handler: (response) => {
    // Verify payment on backend
  }
};
```

#### 3. Fee Receipts

**PDF Generation (React PDF):**
```typescript
import { Document, Page, View, Text, Image } from '@react-pdf/renderer';

const Receipt = ({ payment }) => (
  <Document>
    <Page size="A4">
      <View style={styles.header}>
        <Image src={schoolLogo} style={styles.logo} />
        <Text>Fee Receipt</Text>
      </View>
      {/* Receipt content */}
    </Page>
  </Document>
);
```

**Features:**
- School letterhead
- Receipt number (auto-generated)
- Student details
- Payment breakdown
- Amount in words
- Digital signature
- QR code for verification
- Print button
- Email button

#### 4. Fee Defaulters Report

**Components:**
- Filter by class, section, due date
- Sortable table:
  - Student name
  - Class
  - Total fee
  - Paid amount
  - Pending amount
  - Days overdue
  - AI risk score (High/Medium/Low)
- Bulk actions:
  - Send reminder SMS
  - Send email
  - Generate demand letter
- Export to Excel

#### 5. Fee Analytics

**Charts:**
- Monthly collection vs target (bar chart)
- Payment method distribution (pie chart)
- Class-wise collection status (stacked bar)
- Daily collection trend (line chart)

**AI Features:**
- Late payment prediction
- Collection forecast
- Optimal reminder timing

---

## Module 6: Examination Module

### Priority: MEDIUM | Phase 3 Week 7-8

### Features

#### 1. Exam Scheduling

**Form Fields:**
- Exam name
- Exam type (Unit Test, Mid Term, Final, etc.)
- Start date & end date
- Classes (multi-select)
- Exam timetable builder:
  - Date, Subject, Start time, End time, Max marks

#### 2. Marks Entry

**Interface:**
- Exam selector
- Class & Subject selector
- Student list grid:
  - Student name, Roll number
  - Theory marks (input)
  - Practical marks (input)
  - Total (calculated)
  - Grade (auto-calculated)
- Bulk Excel import with validation
- Submit all button

#### 3. Result Generation

**Report Card Components:**
- Student details
- Exam name & date
- Subject-wise marks table
- Total & percentage
- Grade
- Class average comparison
- Attendance %
- Remarks from teacher
- Principal signature
- AI-generated performance insights

#### 4. Result Analytics

**Charts:**
- Student performance trend (line chart)
- Subject-wise analysis (radar chart)
- Class toppers (leaderboard)
- Pass/fail distribution (pie chart)
- Comparative analysis (student vs class vs school average)

---

## Module 7: Timetable Module

### Priority: MEDIUM | Phase 3 Week 8-9

### Features

#### 1. Timetable Builder (Drag & Drop)

**UI Components:**
- Class & Section selector
- Academic year & effective date
- Grid layout:
  - Rows: Periods (1-8)
  - Columns: Days (Mon-Sat)
- Subject cards (draggable):
  - Subject name
  - Teacher name
  - Room number
- Drag & drop to assign
- Conflict detection:
  - Teacher double-booked
  - Room collision
  - Subject exceeds weekly quota

**Tech Stack:**
- react-dnd for drag & drop
- Conflict checking algorithm

**API Endpoints:**
```
POST /api/timetable
GET /api/timetable?classId=&academicYear=
PUT /api/timetable/:id
GET /api/timetable/conflicts?data=
```

#### 2. View Timetable

**Views:**
- Class-wise view
- Teacher-wise view (my schedule)
- Student-wise view
- Room-wise utilization

#### 3. Substitute Teacher

**Features:**
- Select absent teacher
- Select date & period
- Assign substitute teacher
- Notify substitute via SMS/email
- Update timetable temporarily

#### 4. Timetable Export

**Formats:**
- PDF (printable for students)
- Excel (editable for teachers)
- Shareable link (public/private)

---

## Module 8: HR & Payroll

### Priority: MEDIUM | Phase 3 Week 9-10

### Features

#### 1. Employee Management

**Employee Profile:**
- Personal information
- Employment details (joining date, designation, department)
- Salary structure
- Bank details
- Documents

#### 2. Payroll Processing

**Salary Components:**
- Basic salary
- Allowances (HRA, DA, TA, etc.)
- Deductions (PF, ESI, TDS, Professional Tax)
- Net salary calculation

**Payslip Generation:**
- PDF template with school letterhead
- Earnings & deductions breakdown
- Year-to-date totals
- Email dispatch

#### 3. Leave Management

**Leave Types:**
- Casual Leave (CL)
- Sick Leave (SL)
- Earned Leave (EL)
- Maternity/Paternity Leave

**Workflow:**
- Teacher applies for leave
- Notification to HOD/Principal
- Approve/Reject with remarks
- Auto-update leave balance
- Substitute teacher assignment

#### 4. Performance Appraisal

**Features:**
- Appraisal cycle setup
- Self-assessment form
- Manager review
- Final rating
- Salary increment calculator

---

## Module 9: Accounts Module

### Priority: LOW | Phase 4

### Features

#### 1. Income & Expense Ledger

**Transaction Entry:**
- Date
- Category (Income/Expense)
- Sub-category (Fee, Salary, Utilities, etc.)
- Amount
- Payment method
- Receipt/Invoice number
- Remarks

#### 2. Bank Reconciliation

**Features:**
- Upload bank statement (CSV)
- Match transactions
- Mark reconciled
- Identify discrepancies

#### 3. Financial Reports

**Reports:**
- Income statement (P&L)
- Balance sheet
- Cash flow statement
- Budget vs actual
- GST report

---

## Module 10: Communication Module

### Priority: MEDIUM | Phase 4 Week 11-12

### Features

#### 1. Announcements

**Rich Text Editor (Tiptap):**
- Bold, italic, underline
- Bullet points, numbering
- Insert images
- Insert links
- Emoji picker

**Publishing:**
- Target audience (All, Class-wise, Role-wise)
- Publish immediately or schedule
- Pin to top
- Send notification (Yes/No)

#### 2. SMS Blast

**Features:**
- SMS template library
- Variable substitution ({{studentName}}, {{class}}, etc.)
- Preview before send
- Schedule SMS
- Delivery report

**Integration:**
- Twilio or MSG91 API

#### 3. Email Campaigns

**Features:**
- Email composer with templates
- Recipient selection
- Attachment support
- Send test email
- Track open rate (optional)

#### 4. Parent-Teacher Chat

**Real-time Chat (Socket.io):**
- One-on-one messaging
- File attachments
- Read receipts
- Message history
- Notification on new message

---

## Module 11: Library Management

### Priority: LOW | Phase 4 Week 12-13

### Features

#### 1. Book Management

**Add Book:**
- ISBN (auto-fetch details from Open Library API)
- Title, Author, Publisher
- Category, Language
- Quantity
- Barcode number
- Shelf location

#### 2. Issue & Return

**Issue Book:**
- Scan barcode or enter manually
- Student search
- Check eligibility (max 3 books)
- Due date (default 14 days)
- Issue

**Return Book:**
- Scan barcode
- Calculate fine if overdue
- Mark as returned

#### 3. Overdue Tracking

**Features:**
- Overdue books list
- Auto-calculate fine
- Send reminders
- Block new issues if fine pending

#### 4. Reading Analytics

**Student-wise:**
- Books issued count
- Reading frequency
- Favorite genres

**Book-wise:**
- Most issued books
- Least issued books

---

## Module 12: Transport Management

### Priority: LOW | Phase 4 Week 13-14

### Features

#### 1. Route Management

**Route Builder:**
- Route name
- Bus number
- Driver details
- Stops with ETA
- Assigned students

#### 2. Live GPS Tracking

**Google Maps Integration:**
- Real-time bus location
- Route overlay
- ETA to next stop
- Parent view (public link)

#### 3. RFID Boarding Log

**Placeholder UI:**
- Student scans RFID card on boarding
- Auto-log time & location
- Parent notification: "Child boarded bus at 7:45 AM"

---

## Modules 13-24: Quick Specifications

### Module 13: Hostel Management
- Room allocation
- Mess menu
- Hostel fee billing
- Warden reports

### Module 14: Inventory & Assets
- QR/Barcode asset tagging
- Purchase requests
- Stock management
- Depreciation tracking

### Module 15: Reports & Analytics
- Report builder (drag-drop columns)
- Saved report templates
- Scheduled email dispatch
- Export (PDF, Excel, CSV)

### Module 16: Learning Management System (LMS)
- Course builder
- Video lessons
- Quizzes & assignments
- Progress tracking
- Gradebook

### Module 17: Virtual Classroom
- Zoom/Google Meet integration
- Schedule classes
- Attendance from meeting
- Recording repository

### Module 18: Health & Medical Records
- Student health profile
- Vaccination tracking
- Infirmary visit log
- Medical leave integration

### Module 19: Alumni Management
- Alumni directory
- Achievement wall
- Event invitations
- Donation tracker

### Module 20: Canteen Management
- Digital menu
- Pre-order system
- Smart card balance
- Allergy flags

### Module 21: Visitor Management
- Pre-registration
- QR entry pass
- Real-time log
- Access control

### Module 22: Sports & Activities
- Team rosters
- Event calendar
- Achievement tracking
- Coach assignment

### Module 23: Grievance Management
- Anonymous complaints
- Ticket lifecycle
- Escalation matrix
- Compliance reports

### Module 24: School Store
- Uniform & stationery inventory
- Parent ordering portal
- Stock alerts
- Billing integration

---

## Common Components to Build

### 1. DataTable Component (TanStack Table)

**Features:**
- Sort, filter, pagination
- Column visibility toggle
- Row selection
- Export (CSV, Excel, PDF)
- Column resizing
- Global search

**Usage:**
```typescript
<DataTable
  columns={studentColumns}
  data={students}
  searchKey="name"
  filters={[
    { key: 'classId', label: 'Class', options: classes },
    { key: 'status', label: 'Status', options: statuses }
  ]}
  actions={[
    { label: 'Export CSV', onClick: exportCSV },
    { label: 'Print', onClick: print }
  ]}
/>
```

### 2. FormWizard Component

**Features:**
- Multi-step navigation
- Progress indicator
- Validation per step
- Back/Next buttons
- Review & Submit
- Save draft

### 3. PDFGenerator Component

**Templates:**
- Receipt template
- Report card template
- Payslip template
- ID card template
- Certificate template

### 4. FileUpload Component

**Features:**
- Drag & drop
- Preview (images, PDFs)
- Multiple files
- File type validation
- Size limit
- Upload progress

### 5. ChartWrapper Components

**Wrappers for Recharts:**
- BarChartCard
- LineChartCard
- PieChartCard
- AreaChartCard
- RadarChartCard

---

## AI Integration Points

### 1. Duplicate Detection (Students)
```
POST /api/ai/check-duplicate
Body: { name, dateOfBirth, aadhaarNumber, address }
Returns: { isDuplicate: boolean, confidence: number, matches: [] }
```

### 2. Attendance Risk Prediction
```
POST /api/ai/attendance-risk
Body: { studentId }
Returns: { isAtRisk: boolean, riskLevel: 'high' | 'medium' | 'low', prediction: string }
```

### 3. Fee Defaulter Prediction
```
POST /api/ai/fee-risk
Body: { studentId }
Returns: { riskLevel: 'high' | 'medium' | 'low', likelihood: number, suggestedAction: string }
```

### 4. Report Summary Generation
```
POST /api/ai/summarize-report
Body: { reportType, data }
Returns: { summary: string }
```

### 5. Timetable Optimizer
```
POST /api/ai/optimize-timetable
Body: { classId, constraints: { teacherAvailability, roomCapacity, subjectRequirements } }
Returns: { optimizedTimetable: [], conflicts: [] }
```

---

## Performance Optimization Tips

### 1. Code Splitting
```typescript
// Lazy load heavy modules
const StudentsPage = lazy(() => import('./pages/students/StudentsPage'));
const FeesPage = lazy(() => import('./pages/fees/FeesPage'));
```

### 2. Virtualization
```typescript
// For large lists (1000+ items)
import { useVirtualizer } from '@tanstack/react-virtual';
```

### 3. Image Optimization
- Use WebP format
- Lazy load images
- Responsive images with srcset

### 4. Bundle Size
- Analyze with `vite-bundle-visualizer`
- Tree-shake unused code
- Use dynamic imports

---

## Security Checklist

- [ ] Input validation on all forms
- [ ] SQL injection prevention (parameterized queries)
- [ ] XSS prevention (sanitize HTML)
- [ ] CSRF tokens on state-changing requests
- [ ] Rate limiting on APIs
- [ ] Secure password storage (bcrypt)
- [ ] JWT token expiry & refresh
- [ ] HTTPS only in production
- [ ] Content Security Policy headers
- [ ] API authentication on all endpoints

---

## Accessibility Checklist

- [ ] All images have alt text
- [ ] Form inputs have labels
- [ ] Keyboard navigation works
- [ ] Focus indicators are visible
- [ ] ARIA labels on icons
- [ ] Color contrast ratio > 4.5:1
- [ ] Screen reader tested
- [ ] Error messages are clear
- [ ] Success messages announced
- [ ] Skip to main content link

---

**Document Version:** 1.0  
**Last Updated:** May 26, 2026  
**Next Review:** June 26, 2026
