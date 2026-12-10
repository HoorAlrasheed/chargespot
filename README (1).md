<p align="center">
  <img src="docs/images/banner.png" alt="ChargeSpot — EV charging platform" width="100%">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-0b1f17?style=flat-square&logo=nextdotjs&logoColor=white" alt="Next.js">
  <img src="https://img.shields.io/badge/React-19-0b1f17?style=flat-square&logo=react&logoColor=61DAFB" alt="React">
  <img src="https://img.shields.io/badge/JavaScript-ES2023-0b1f17?style=flat-square&logo=javascript&logoColor=F7DF1E" alt="JavaScript">
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-0b1f17?style=flat-square&logo=tailwindcss&logoColor=38BDF8" alt="Tailwind CSS">
  <img src="https://img.shields.io/badge/Supabase-PostgreSQL-0b1f17?style=flat-square&logo=supabase&logoColor=3ECF8E" alt="Supabase">
  <img src="https://img.shields.io/badge/release-v1.0-10b981?style=flat-square" alt="Release v1.0">
</p>

<p align="center">
  <a href="#overview"><b>Overview</b></a> &nbsp;·&nbsp;
  <a href="#product-tour"><b>Product tour</b></a> &nbsp;·&nbsp;
  <a href="#features"><b>Features</b></a> &nbsp;·&nbsp;
  <a href="#architecture"><b>Architecture</b></a> &nbsp;·&nbsp;
  <a href="#quality-attributes"><b>Quality</b></a> &nbsp;·&nbsp;
  <a href="#development-process"><b>Process</b></a> &nbsp;·&nbsp;
  <a href="#getting-started"><b>Getting started</b></a> &nbsp;·&nbsp;
  <a href="#team"><b>Team</b></a>
</p>

<br>

## Overview

**ChargeSpot** is a centralized platform that makes electric vehicle charging predictable. Drivers locate nearby stations, check real-time charger availability, reserve a charging slot and pay before they arrive. A small administration team uses the same platform to run the network: registering stations and chargers, updating charger status, managing user accounts and tracking usage and revenue.

<p align="center">
  <img src="docs/images/stats.png" alt="14 use cases · 15 screens · 7 database tables · 2 user roles" width="100%">
</p>

### The problem and our solution

| The challenge | How ChargeSpot solves it |
|---|---|
| Drivers arrive at a station to find every charger occupied. | **Live availability** shows free chargers, and a **reservation** holds a slot before the driver sets off. |
| There is no way to know whether a charger actually works. | Chargers carry a **real-time status**, and drivers can **report a fault** directly from the app. |
| Paying at the station adds delay and uncertainty. | Drivers **pay in advance** and can retry instantly if a payment fails. |
| Operators have little visibility into how the network performs. | An **administrator dashboard** reports usage and revenue for any period, exportable as CSV. |

### Objectives

- Give drivers an accurate, real-time view of charger availability.
- Let drivers reserve and pay for a charging slot in a few steps.
- Prevent conflicts such as double bookings at the database level.
- Give administrators full control over stations, chargers, users and faults.
- Provide reliable usage and revenue reporting to support decisions.

### Users and roles

| Role | Who they are | What they can do |
|---|---|---|
| **Driver** | An EV owner and the platform's customer | Search stations, view live availability, reserve, modify or cancel, pay, review history, manage vehicles, report faults |
| **System administrator** | A member of the platform operations team | Manage stations and charger status, suspend or reactivate users, resolve flagged chargers, view dashboards and export reports |

### User journeys

<p align="center">
  <img src="docs/images/journey.png" alt="Driver and administrator journeys" width="100%">
</p>

### Scope of this release

| | Details |
|---|---|
| **Delivered** | The 14 use cases across the driver and administrator roles, live charger status, double-booking prevention, payment with retry, usage and revenue reports |
| **Simulated** | The payment gateway and the IoT charger sensors, as defined in the project requirements |
| **Planned next** | Driver mobile app, distance-based search on a map, automatic release of no-show reservations, check-in sessions billed by energy delivered, removing individual chargers from the admin panel |

<br>

## Product tour

<p align="center">
  <img src="docs/images/screen-dashboard.jpg" alt="Admin dashboard" width="100%">
  <br>
  <sub><b>Admin dashboard</b> — network totals, live availability and a usage and revenue report with CSV export.</sub>
</p>

<br>

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/images/screen-search.jpg" alt="Find stations">
      <br><sub><b>Find stations</b> — filter by city, connector, price and live availability.</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/images/screen-reservations.jpg" alt="My reservations">
      <br><sub><b>My reservations</b> — upcoming bookings, history and payment receipts.</sub>
    </td>
  </tr>
  <tr>
    <td colspan="2" align="center">
      <img src="docs/images/screen-chargers.jpg" alt="Manage chargers" width="70%">
      <br><sub><b>Manage chargers</b> — monitor every charger and change its status in real time.</sub>
    </td>
  </tr>
</table>

<br>

## Features

### Driver

| Capability | Description | Use case |
|---|---|:---:|
| **Account** | Register, log in and reset a forgotten password | UC-01 |
| **Search** | Find stations by city, connector type, price and availability | UC-02 |
| **Station details** | View a station's chargers, power and pricing | UC-03 |
| **Live availability** | See charger status and free time slots as they change | UC-04 |
| **Profile & vehicles** | Manage personal details and registered vehicles | UC-05 |
| **Reservation** | Reserve a charger for a specific time slot | UC-06 |
| **Modify & cancel** | Change or cancel an upcoming reservation | UC-07 |
| **Payment** | Pay for a reservation, with retry if the payment fails | UC-08 |
| **History** | Review past reservations and payment receipts | UC-09 |
| **Fault reporting** | Report a charger that is not working | — |

### System administrator

| Capability | Description | Use case |
|---|---|:---:|
| **Stations** | Add, edit and remove charging stations | UC-10 |
| **Chargers** | Add chargers to a station with type, power and status | UC-10 |
| **Users** | Suspend and reactivate driver accounts | UC-11 |
| **Charger status** | Monitor and update charger status (simulated IoT) | UC-12 |
| **Dashboard & reports** | Usage and revenue for any period, exportable as CSV | UC-13 |
| **Flagged chargers** | Review driver reports and take faulty chargers out of service | UC-14 |

> [!NOTE]
> The payment gateway and the IoT charger sensors are simulated in this release.

<br>

## Architecture

ChargeSpot follows a **client–server** architecture. The Next.js application runs in the browser and communicates directly with Supabase, which provides authentication, the PostgreSQL database and real-time updates.

```mermaid
flowchart LR
    subgraph Client["Browser · Next.js + React"]
        D["Driver pages"]
        A["Admin pages"]
        N["Navigation bar<br/>role check"]
    end
    subgraph Cloud["Supabase"]
        AU["Auth"]
        DB[("PostgreSQL<br/>Row Level Security")]
        RT["Realtime"]
    end
    D -- "search · reserve · pay" --> DB
    A -- "manage · monitor · report" --> DB
    N -- "session and role" --> AU
    DB -- "charger status changes" --> RT
    RT -- "live updates" --> D
```

### Reservation flow

```mermaid
sequenceDiagram
    actor Driver
    participant App as ChargeSpot
    participant DB as Supabase
    Driver->>App: Search stations
    App->>DB: Load stations and live charger status
    Driver->>App: Choose charger and time slot
    App->>DB: Create reservation (pending payment)
    Note over DB: Trigger rejects overlapping bookings<br/>and suspended accounts
    Driver->>App: Pay by card
    alt Payment succeeds
        App->>DB: Record payment and confirm reservation
        App-->>Driver: Reservation confirmed
    else Payment fails
        App-->>Driver: Retry payment
    end
```

### Security and data integrity

| Safeguard | How it works |
|---|---|
| **Row Level Security** | Drivers can only read and change their own data; only administrators can manage stations, chargers and users. |
| **No double booking** | A database trigger rejects any reservation that overlaps an active one on the same charger. |
| **Suspended accounts** | Blocked at the database level from creating new reservations. |
| **Card data** | Only the last four digits of a card are ever stored. |
| **Role-protected pages** | Drivers who open an administrator page are redirected to their own area. |

<br>

## Quality attributes

The non-functional requirements from the product backlog, and how this release meets them.

| Requirement | How it is met |
|---|---|
| **Secure authentication** | Supabase Auth with hashed passwords and HTTPS; sessions are verified on every protected page. |
| **Role-based access control** | Two roles, enforced twice: Row Level Security in the database and a role check in the navigation bar. |
| **Data validation and integrity** | Required fields and format checks in forms, plus database constraints and triggers that reject invalid or overlapping data. |
| **Payment data protection** | Card numbers are masked and only the last four digits are stored. |
| **Performance** | Stations and chargers load in a single query; charger status changes reach drivers instantly through Realtime. |
| **Availability and scalability** | The database, authentication and real-time services run on Supabase's managed cloud platform. |
| **Usability** | A consistent navigation bar, clear status labels and short, guided flows for reserving and paying. |

<br>

## Development process

ChargeSpot was built with **Agile Scrum** over three sprints, each ending with a reviewed deliverable.

| Sprint | Focus | Outcome |
|---|---|---|
| **Sprint 1** | Requirements | Product backlog, user stories, use cases and acceptance criteria |
| **Sprint 2** | Design | Use case, sequence, class and activity diagrams; client–server architecture with MVC; sprint plan |
| **Sprint 3** | Implementation | Working system on GitHub, test plan and execution, bug fixing and the v1.0 release |

Work was organised in feature branches and merged into `main` through reviewed pull requests.

<br>

## Getting started

**Prerequisites:** [Node.js](https://nodejs.org) (LTS), [Git](https://git-scm.com) and a code editor such as VS Code.

**1. Clone the repository**

```bash
git clone https://github.com/HoorAlrasheed/chargespot.git
cd chargespot
```

**2. Configure the environment**

Create a file named `.env.local` in the project root, next to `package.json`:

```env
NEXT_PUBLIC_SUPABASE_URL=<Supabase project URL>
NEXT_PUBLIC_SUPABASE_ANON_KEY=<Supabase publishable key>
```

> [!IMPORTANT]
> Both values are provided in the **Phase 3 report submitted on Blackboard** and are intentionally kept out of this public repository. Never commit `.env.local`; it is already listed in `.gitignore`.

**3. Install and run**

```bash
npm install
npm run dev
```

**4. Open the application** at **http://localhost:3000** and select **Log in**.

### Demo accounts

| Role | Email | Password | Opens on |
|---|---|---|---|
| Administrator | `admin@chargespot.test` | `Admin@1234` | Dashboard |
| Driver | `driver1@chargespot.test` | `Driver@1234` | Find stations |
| Driver | `driver2@chargespot.test` | `Driver@1234` | Find stations |

### Test cards

| Card number | Outcome |
|---|---|
| `4242 4242 4242 4242` | Payment succeeds |
| `4000 0000 0000 0002` | Payment fails, to demonstrate the retry path |

<details>
<summary><b>Suggested demonstration</b></summary>
<br>

1. Log in as **driver1**, search for *Riyadh* and open a station.
2. Reserve a free slot, pay with the failing card, then retry with the working card.
3. Open **My Reservations** to see the confirmed booking and its receipt.
4. Report a problem on a charger.
5. Log in as **admin** and review the **Dashboard**.
6. Open **Flagged Chargers** and take the reported charger out of service.
7. Open **Chargers**, change a status and watch the driver's search page update live.
8. Open **Users**, suspend **driver2**, then confirm that driver2 can no longer book.

</details>

<br>

## Database

The database is hosted on Supabase. The SQL that builds it is versioned in this repository.

| File | Contents |
|---|---|
| [`supabase/schema.sql`](supabase/schema.sql) | Tables matching the class diagram, Row Level Security policies, triggers, Realtime and sample stations |
| [`supabase/seed.sql`](supabase/seed.sql) | Test data: vehicles, reservations, payments and an open charger report |

**Tables:** `profiles` · `vehicles` · `charging_stations` · `chargers` · `reservations` · `payments` · `charger_reports`

<details>
<summary><b>Rebuild on a new Supabase project</b></summary>
<br>

1. Run `schema.sql` in the Supabase **SQL Editor**.
2. Turn off **Confirm email** under Authentication → Sign In / Providers → Email.
3. Create the three demo users under Authentication → Users → Add user, with **Auto Confirm User** ticked.
4. Run `seed.sql`.

</details>

<br>

## Project structure

```text
chargespot/
├── app/
│   ├── page.js                 Home page
│   ├── login/  register/  reset-password/
│   ├── driver/                 search · station · reserve · payment · reservations · profile
│   └── admin/                  dashboard · stations · chargers · users · flagged-chargers
├── components/
│   └── NavBar.js               Navigation bar and role check
├── lib/
│   ├── supabase.js             Supabase client
│   └── reservations.js         Booking logic
└── supabase/
    ├── schema.sql              Database structure and security
    └── seed.sql                Test data
```

<br>

## Team

<p align="center">
  <b>Hoor Alrasheed</b> &nbsp;·&nbsp;
  <b>Nour Almufdi</b> &nbsp;·&nbsp;
  <b>Jory Aldossri</b> &nbsp;·&nbsp;
  <b>Sham Albinni</b> &nbsp;·&nbsp;
  <b>Aedah Sharqan</b> &nbsp;·&nbsp;
  <b>Meznah Aljudaia</b>
</p>

<br>

<p align="center">
  <sub>Software Engineering 1 (CS1350) · Section 371 · Dr. Rawan Albusayli<br>Imam Mohammad Ibn Saud Islamic University · 2026</sub>
</p>
