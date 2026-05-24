# Design Documentation
## Courier & Package Management System

---

## Overview

This document defines the UI/UX design system, screen layouts, component patterns, and interaction guidelines for the Courier & Package Management System. The system is **web browser only**, serving three user roles: **Driver**, **Supervisor**, and **Manager** — each with a tailored interface.

---

## Design Principles

| Principle | Description |
|---|---|
| **Clarity** | Every screen shows only what the user needs for their role — no clutter |
| **Speed** | Drivers need to register packages fast — minimal taps, no friction |
| **Accountability** | Every action is visible — status, timestamps, and names always shown |
| **Role-Awareness** | UI adapts by role — drivers see actions, managers see data |
| **Real-Time Feel** | Live status indicators and instant feedback on every action |

---

## Design System

### Color Palette

```
Primary Background    #0F1117   (Dark navy — main surface)
Secondary Surface     #1A1D26   (Cards, panels)
Border / Divider      #252A38   (Subtle separations)

Accent Blue           #2D7EF8   (Primary CTAs, active states)
Accent Blue Light     #5B9EFF   (Hover, highlights)

Status — Registered   #6B7280   (Gray)
Status — In Transit   #F59E0B   (Amber)
Status — Delivered    #10B981   (Green)
Status — Issue        #EF4444   (Red)

Text Primary          #F1F5F9
Text Secondary        #94A3B8
Text Muted            #4B5563

Success               #10B981
Warning               #F59E0B
Error                 #EF4444
Info                  #2D7EF8
```

### Typography

```
Display / Headings    Syne, 800 weight         (Page titles, table names)
Body / UI             Inter, 400 / 600 weight  (Labels, body text, buttons)
Monospace / Code      JetBrains Mono, 400      (Package codes, IDs, timestamps)
```

Font Scale:
```
xs    0.65rem   (Field labels, tags)
sm    0.75rem   (Table rows, secondary text)
base  0.875rem  (Body, buttons, inputs)
lg    1rem      (Card titles, section headers)
xl    1.25rem   (Page headings)
2xl   1.75rem   (Dashboard stats)
3xl   2.5rem    (Hero metrics)
```

### Spacing Scale

```
4px   — tight gaps between inline elements
8px   — internal padding in compact components
12px  — standard inner padding
16px  — default element spacing
24px  — section spacing
32px  — card/panel padding
48px  — major section gaps
64px  — page-level top padding
```

### Border Radius

```
4px   — tags, badges, small chips
8px   — inputs, buttons
12px  — cards, modals
16px  — large panels, drawers
```

### Shadows

```
Card shadow       0 2px 16px rgba(0, 0, 0, 0.4)
Elevated modal    0 8px 48px rgba(0, 0, 0, 0.6)
Glow accent       0 0 0 2px #2D7EF8 (focus ring)
```

---

## Components

### Buttons

```
Primary     Solid blue (#2D7EF8), white text, 8px radius
Secondary   Transparent with blue border, blue text
Danger      Solid red (#EF4444), white text
Ghost       No border, muted text — secondary actions
Icon Button Square, 36px, ghost style — for table row actions
```

### Status Badge

Pill-shaped badge with colored dot:

```
● Registered   Gray    #6B7280
● In Transit   Amber   #F59E0B
● Delivered    Green   #10B981
● Issue        Red     #EF4444
```

### Input Fields

- Background: `#1A1D26`
- Border: `#252A38`, turns `#2D7EF8` on focus
- Height: 40px (standard), 48px (large forms)
- Placeholder text: muted (`#4B5563`)
- Error state: red border + small error message below

### Data Table

```
Header row      Uppercase, 0.65rem, muted color, sticky on scroll
Body rows       48px height, hover state (#1E2230), subtle border
Column sorts    Arrow icon appears on hover
Pagination      Compact, bottom right — prev / next / page count
Empty state     Centered illustration + message
```

### Package Card (Mobile-style compact view for drivers)

```
┌──────────────────────────────────────────┐
│  PKG-20250523-001              ● In Transit │
│  Alice Mutoni → Bob Nkusi                 │
│  Kigali Branch A  →  Huye District        │
│  Picked up: 09:41 AM                      │
│  [Update Status]              [View Detail]│
└──────────────────────────────────────────┘
```

### Notification Toast

- Appears top-right, auto-dismiss after 4s
- Types: success (green), error (red), info (blue), warning (amber)
- Stacks vertically if multiple appear

---

## Navigation Structure

### Sidebar (Persistent — all roles)

```
┌─────────────────┐
│  🚚 CourierOS   │
├─────────────────┤
│  Dashboard      │
│  Packages       │
│  ─────────────  │
│  [Role-based]   │  → Drivers: My Deliveries
│                 │  → Supervisors: My Team
│                 │  → Managers: Users / Branches
│  ─────────────  │
│  Profile        │
│  Logout         │
└─────────────────┘
```

Sidebar is collapsible to icon-only mode on smaller screens.

### Top Bar

- Current user name + role badge (right side)
- Branch name (left, next to logo)
- Notification bell icon with unread count

---

## Screen Layouts by Role

---

### DRIVER SCREENS

#### 1. Driver Dashboard
```
┌──────────────────────────────────────────────────────────┐
│  Good morning, Jean 👋          [+ Register Package]      │
├──────────────────────────────────────────────────────────┤
│  ┌──────────┐  ┌──────────┐  ┌──────────┐               │
│  │ Active   │  │ Delivered│  │ Issues   │               │
│  │    4     │  │   12     │  │    1     │               │
│  └──────────┘  └──────────┘  └──────────┘               │
├──────────────────────────────────────────────────────────┤
│  MY ACTIVE PACKAGES                                       │
│  ┌──────────────────────────────────────────────────┐    │
│  │ PKG-001  Alice → Bob   ● In Transit  [Update]    │    │
│  │ PKG-002  Diane → Eric  ● Registered  [Update]    │    │
│  └──────────────────────────────────────────────────┘    │
└──────────────────────────────────────────────────────────┘
```

#### 2. Package Registration Form
```
Register New Package
─────────────────────────────────────────────────

SENDER
  Full Name          [                    ]
  Location / Branch  [                    ]
  Contact Number     [                    ]

RECIPIENT
  Full Name          [                    ]
  Delivery Address   [                    ]

PACKAGE DETAILS
  Package Code       [  Auto-generated ↻  ]
  Payment Status     [ Paid ▾             ]

                          [Cancel]  [Register Package]
```

#### 3. Package Detail + Status Update
- Full package info (sender, recipient, code, branch)
- Current status badge
- Timeline of past status changes with timestamps
- "Update Status" button opens a modal:
  - Select new status from dropdown
  - Optional notes field
  - Confirm button

---

### SUPERVISOR SCREENS

#### 1. Supervisor Dashboard
```
┌──────────────────────────────────────────────────────────┐
│  Team Overview — Kigali Branch A                          │
├──────────────────────────────────────────────────────────┤
│  ┌──────────┐  ┌──────────┐  ┌──────────┐               │
│  │ Drivers  │  │ Active   │  │ Issues   │               │
│  │    8     │  │   31     │  │    2     │               │
│  └──────────┘  └──────────┘  └──────────┘               │
├──────────────────────────────────────────────────────────┤
│  DRIVER ACTIVITY                          [Filter ▾]      │
│  ┌────────────────────────────────────────────────────┐  │
│  │ Jean Mutoni    5 active   2 delivered   0 issues   │  │
│  │ Alice Ingabire 3 active   8 delivered   1 issue    │  │
│  └────────────────────────────────────────────────────┘  │
├──────────────────────────────────────────────────────────┤
│  FLAGGED PACKAGES                                         │
│  PKG-019  ● Issue  Assigned to: Alice  —  Since 2h ago   │
└──────────────────────────────────────────────────────────┘
```

#### 2. All Packages Table (filtered by their branch)

Columns: Code | Sender | Recipient | Driver | Status | Last Updated | Actions

Filters: Status, Driver, Date Range

#### 3. Package Audit Log View
- Full timeline showing every status change and every handoff
- Who did it, when, and any notes added

---

### MANAGER SCREENS

#### 1. Manager Dashboard
```
┌──────────────────────────────────────────────────────────┐
│  Operations Overview — All Branches                       │
├──────────────────────────────────────────────────────────┤
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌─────────┐ │
│  │ Packages │  │Delivered │  │ Drivers  │  │ Issues  │ │
│  │   128    │  │   94     │  │   24     │  │    5    │ │
│  └──────────┘  └──────────┘  └──────────┘  └─────────┘ │
├──────────────────────────────────────────────────────────┤
│  BRANCH PERFORMANCE               [Export CSV]            │
│  ┌────────────────────────────────────────────────────┐  │
│  │ Branch A — Kigali     54 packages   2 issues       │  │
│  │ Branch B — Huye       41 packages   1 issue        │  │
│  │ Branch C — Musanze    33 packages   2 issues       │  │
│  └────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────┘
```

#### 2. User Management
- Table of all users — name, email, role, branch, status (active/inactive)
- Actions: Edit, Deactivate, Reset Password
- "Add User" button opens a form

#### 3. Branch Management
- Table of all branches — name, location, driver count, package count
- "Add Branch" button

#### 4. Full Package Table (all branches, all drivers)
- Same as supervisor table but with branch column added
- Additional filters: Branch

---

## Page States

Every data screen must handle these states:

| State | UI Treatment |
|---|---|
| **Loading** | Skeleton loader (animated placeholder rows) |
| **Empty** | Centered icon + message + action button |
| **Error** | Red alert banner with retry button |
| **Success** | Toast notification, data refreshes inline |
| **No Permission** | Redirect to dashboard with access denied toast |

---

## Forms — Validation Rules

| Field | Rule |
|---|---|
| Email | Valid email format, required |
| Password | Min 8 characters, at least 1 number |
| Package Code | Auto-generated; editable but must be unique |
| Full Name | Required, min 2 characters |
| Delivery Address | Required, min 10 characters |
| Payment Status | Must be one of: paid / unpaid / cod |

Errors appear inline below the relevant field in red.

---

## Responsive Behaviour

The system targets **web browser only** across desktop and tablet:

| Breakpoint | Behaviour |
|---|---|
| > 1280px | Full sidebar expanded, multi-column layout |
| 1024–1280px | Sidebar collapsed to icons, single-column cards |
| 768–1024px | Sidebar hidden, hamburger menu, stacked layout |
| < 768px | Not officially supported (mobile app future phase) |

---

*Design Documentation v1.0 — shaft*
