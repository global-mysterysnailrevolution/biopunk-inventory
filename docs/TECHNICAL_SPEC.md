# BioPunk Lab Inventory Management System — Technical Specification

**Codename**: BioPunk IMS
**Version**: 1.0.0
**Created**: 2026-03-13
**Target Deadline**: 2026-06-01
**Stakeholder**: Elliot (BioPunk Lab)
**Theme**: Crystal Glass & Brass

---

## 1. Executive Summary

BioPunk IMS is a purpose-built internal inventory management system for BioPunk Lab, a shared biotech coworking space in San Francisco. It replaces LabSpend and fragmented manual processes with a superior system that combines the best features from 15 analyzed competitors, full regulatory compliance across 22 frameworks, and an AI-native interface via Claude Code.

### Why Build Instead of Use LabSpend

| LabSpend Limitation | BioPunk IMS Solution |
|---|---|
| No public API | Full REST API + Claude Code skill |
| No mobile app | Responsive PWA |
| No SSO/SAML | Auth0/Clerk integration ready |
| Manual SDS upload | Auto-lookup by CAS number |
| US-only chemical search | Extensible vendor registry |
| Email-only notifications | Slack, Teams, webhooks, push |
| No barcode scanning in-app | Camera-based QR/barcode scanning |
| No visual freezer maps | Interactive SVG freezer maps (best-of Genemod + FreezerPro) |
| No AI features | Claude Code native integration |
| No compliance engine | 22-framework regulatory compliance |
| No hazmat reporting | Tier II, RCRA, DEA, NRC, DOT, OSHA auto-reporting |
| Blog as documentation | In-app help, SOPs, onboarding wizard |
| Credential-sharing for vendor data | OAuth or API-key based vendor integrations |
| No audit trail | Immutable 21 CFR Part 11 compliant audit log |
| Registration gate (days) | Instant self-service setup |

---

## 2. Architecture

### Stack

| Layer | Technology | Rationale |
|---|---|---|
| Frontend | Vite + React 19 + TypeScript | Fast, modern, matches team expertise |
| Routing | React Router v7 | File-based routing, nested layouts |
| Styling | Tailwind CSS v4 | Utility-first, glassmorphism support |
| State | Zustand v5 + TanStack Query v5 | Lightweight global state + server cache |
| Charts | Recharts | Consistent with existing projects |
| Flow/Maps | React Flow | Interactive freezer maps & location graphs |
| Backend | Fastify + TypeScript | Fast, schema-validated, plugin ecosystem |
| Database | SQLite (better-sqlite3) | Local-first, zero-config, migrate to Postgres later |
| Validation | Zod | Shared schemas frontend/backend |
| Auth | Session-based (expandable to OAuth) | Simple for pilot, upgradeable |
| Search | SQLite FTS5 | Full-text search, zero dependencies |
| Barcode | html5-qrcode | Camera-based scanning, no hardware needed |
| PDF | @react-pdf/renderer | Compliance report generation |
| PWA | vite-plugin-pwa | Offline inventory access |

### Deployment

- **Phase 1 (Pilot)**: Local dev server on BioPunk Lab network
- **Phase 2 (Rollout)**: Docker container on lab server or Railway/Fly.io
- **Phase 3 (Scale)**: Migrate SQLite → Postgres, add Redis for sessions

### Directory Structure

```
biopunk-inventory/
├── docs/                          # Specifications and compliance docs
│   ├── TECHNICAL_SPEC.md          # This document
│   ├── COMPLIANCE_MATRIX.md       # 22 regulatory frameworks
│   ├── DATA_MODEL.md              # Entity-relationship diagrams
│   └── SOP/                       # Standard operating procedures
├── src/
│   ├── app/                       # React frontend
│   │   ├── components/
│   │   │   ├── ui/                # Design system (Glass, Brass)
│   │   │   ├── inventory/         # Inventory-specific components
│   │   │   ├── locations/         # Location hierarchy + freezer maps
│   │   │   ├── procurement/       # Request → Order pipeline
│   │   │   ├── compliance/        # Regulatory dashboards + reports
│   │   │   ├── analytics/         # Spend analytics + charts
│   │   │   ├── onboarding/        # Setup wizard + training
│   │   │   ├── settings/          # Config, users, roles
│   │   │   └── layout/            # Shell, nav, header, footer
│   │   ├── pages/                 # Route pages
│   │   ├── hooks/                 # Custom React hooks
│   │   ├── stores/                # Zustand stores
│   │   └── lib/                   # Utilities, formatters, constants
│   ├── api/                       # Fastify backend
│   │   ├── routes/                # API route modules
│   │   ├── middleware/            # Auth, audit, validation
│   │   └── services/              # Business logic services
│   ├── db/                        # Database layer
│   │   ├── schema.sql             # SQLite schema
│   │   ├── migrations/            # Incremental migrations
│   │   └── seed.sql               # Demo/test data
│   └── shared/                    # Shared frontend/backend code
│       ├── types/                 # TypeScript interfaces
│       ├── schemas/               # Zod validation schemas
│       └── constants/             # Enums, regulatory lists
├── public/                        # Static assets
├── scripts/                       # CLI tools, import scripts
├── CLAUDE.md                      # Agent instructions
└── package.json
```

---

## 3. Design System — Crystal Glass & Brass

### Philosophy

The "Crystal Glass & Brass" theme evokes a steampunk-meets-biotech aesthetic: precision instruments viewed through frosted glass, held together with polished brass fittings. Dark backgrounds suggest a laboratory at night; glass panels let data glow through; brass accents convey permanence and craftsmanship.

### Color Palette

```
/* Base (Dark Lab) */
--bg-void:        #0A0E14        /* Deepest background */
--bg-surface:     #111820        /* Card/panel base */
--bg-elevated:    #1A2332        /* Elevated surfaces */
--bg-hover:       #243044        /* Hover states */

/* Glass */
--glass-bg:       rgba(255, 255, 255, 0.03)   /* Glass panel fill */
--glass-border:   rgba(255, 255, 255, 0.08)   /* Glass edge */
--glass-glow:     rgba(255, 255, 255, 0.12)   /* Glass highlight */
--glass-blur:     12px                          /* Backdrop blur */

/* Brass */
--brass-primary:  #C9A96E        /* Primary brass */
--brass-light:    #E2C992        /* Light brass / hover */
--brass-dark:     #8B7340        /* Dark brass / pressed */
--brass-glow:     rgba(201, 169, 110, 0.15)  /* Brass aura */
--brass-accent:   #D4AF37        /* Gold highlight */

/* BioPunk Green (from brand) */
--bio-green:      #4A7C59        /* Brand green */
--bio-green-light:#6B9B7A        /* Light green */
--bio-green-glow: rgba(74, 124, 89, 0.2)     /* Green aura */

/* Text */
--text-primary:   #E8E2D6        /* Warm white */
--text-secondary: #9B927F        /* Muted brass-tinted */
--text-tertiary:  #6B6358        /* Subtle */
--text-inverse:   #0A0E14        /* On brass buttons */

/* Status */
--status-ok:      #4ADE80        /* Green — in stock */
--status-warn:    #FBBF24        /* Amber — low stock / expiring */
--status-danger:  #F87171        /* Red — depleted / expired / hazard */
--status-info:    #60A5FA        /* Blue — informational */

/* Hazard (GHS-derived) */
--hazard-flammable:    #FF6B35
--hazard-toxic:        #DC2626
--hazard-corrosive:    #7C3AED
--hazard-oxidizer:     #F59E0B
--hazard-compressed:   #3B82F6
--hazard-biohazard:    #10B981
--hazard-radioactive:  #FBBF24
```

### Glass Card Component

```css
.glass-card {
  background: var(--glass-bg);
  backdrop-filter: blur(var(--glass-blur));
  -webkit-backdrop-filter: blur(var(--glass-blur));
  border: 1px solid var(--glass-border);
  border-radius: 12px;
  box-shadow:
    0 0 0 1px rgba(255, 255, 255, 0.05) inset,
    0 4px 24px rgba(0, 0, 0, 0.3);
}

.glass-card:hover {
  border-color: var(--glass-glow);
  box-shadow:
    0 0 0 1px rgba(255, 255, 255, 0.08) inset,
    0 8px 32px rgba(0, 0, 0, 0.4);
}
```

### Brass Button Component

```css
.brass-button {
  background: linear-gradient(135deg, var(--brass-primary), var(--brass-dark));
  color: var(--text-inverse);
  border: 1px solid var(--brass-light);
  border-radius: 8px;
  font-weight: 600;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
  box-shadow:
    0 1px 0 rgba(255, 255, 255, 0.15) inset,
    0 2px 8px rgba(0, 0, 0, 0.3);
  transition: all 0.2s ease;
}

.brass-button:hover {
  background: linear-gradient(135deg, var(--brass-light), var(--brass-primary));
  box-shadow:
    0 1px 0 rgba(255, 255, 255, 0.2) inset,
    0 4px 16px var(--brass-glow);
}
```

### Typography

- **Headings**: Inter (700) — clean, authoritative
- **Body**: Inter (400/500) — readable at all sizes
- **Monospace**: JetBrains Mono — CAS numbers, catalog numbers, codes
- **Scale**: 12 / 14 / 16 / 20 / 24 / 32 / 40px

### Component Library

| Component | Description |
|---|---|
| `GlassCard` | Frosted panel with configurable blur and border glow |
| `BrassButton` | Gold gradient button with pressed/hover states |
| `GlassModal` | Centered overlay with glass backdrop |
| `DataTable` | Sortable, filterable table with glass row hover |
| `MetricCard` | KPI display with icon, value, trend, glass bg |
| `StatusBadge` | Pill badge: ok/warn/danger/info with glow |
| `HazardBadge` | GHS pictogram badge with hazard-specific color |
| `LocationBreadcrumb` | Hierarchical path: Building > Room > Freezer > Box |
| `FreezerGrid` | Interactive SVG grid for box/rack visualization |
| `SearchBar` | Glass input with CAS/name/barcode auto-detect |
| `NotificationToast` | Slide-in toast with glass styling |
| `SideNav` | Dark nav with brass active indicators |
| `ChartCard` | Recharts wrapper in glass card container |
| `ComplianceGauge` | Radial gauge showing compliance score |
| `AuditTimeline` | Vertical timeline of audit trail entries |
| `FileDropzone` | SDS/CoA file upload with drag-and-drop |

---

## 4. Feature Specification

### 4.1 Inventory Core

**Supersedes**: LabSpend inventory + ChemInventory chemical tracking + SciNote auto-deduction

| Feature | Description | Improvement Over LabSpend |
|---|---|---|
| Item CRUD | Create, read, update, archive items with full metadata | Same baseline |
| 14+ required fields | Name, CAS, catalog #, vendor, qty, unit, location, storage conditions, dates, lot/batch, owner, regulatory flags, SDS, GHS | LabSpend has ~8 |
| Categories & Taxonomy | Hierarchical: Chemicals > Solvents > Organic Solvents | LabSpend uses flat tags |
| Ownership Model | Three tiers: Common (BioPunk), Team (startup), Individual | LabSpend basic workspaces |
| Auto-population | CAS lookup auto-fills: name, formula, MW, GHS, NFPA, SDS link | LabSpend has catalog autofill only |
| Batch/Lot Tracking | Per-container lot numbers, CoA links, expiry per lot | Not in LabSpend |
| Quantity Tracking | Current amount, min threshold, max capacity, unit conversion | LabSpend has basic toggle |
| Par Levels & Reorder | Auto-alert when qty < par level; one-click reorder request | Missing from LabSpend |
| Expiration Engine | Track manufacturer expiry + opened-date shelf life; quarantine workflow | LabSpend has basic alerts |
| Multi-container | One item entry, multiple containers with individual locations/quantities | LabSpend is per-card |
| Full-Text Search | FTS5: search across name, CAS, catalog#, tags, notes, vendor | LabSpend basic search |
| Barcode/QR Scanning | Camera-based scanning (html5-qrcode); generate printable labels | LabSpend proposed but unshipped |
| Bulk Operations | Select multiple items → move, tag, export, archive, print labels | Not in LabSpend |
| Import/Export | CSV, Excel, JSON import with column mapping wizard; export any view | LabSpend requires service assist |

### 4.2 Location Engine

**Supersedes**: LabSpend locations + Genemod virtual freezers + FreezerPro freezer maps

| Feature | Description | Best-of Source |
|---|---|---|
| Unlimited Hierarchy | Building > Floor > Room > Zone > Unit > Shelf > Rack > Box > Position | LabSpend (unlimited nesting) |
| Visual Freezer Maps | Interactive SVG: click-to-navigate freezer > shelf > rack > box > well | Genemod + FreezerPro |
| Box Grid Editor | Configurable grid (any NxM): drag items into positions, color-coded occupancy | FreezerPro |
| Floor Plan Upload | Upload lab floor plan image; pin storage locations onto it | LabSpend (mapping) |
| Occupancy Heatmap | Color gradient showing utilization: empty (dark) → full (brass glow) | Novel |
| Storage Conditions | Each location stores: temp range, humidity, ventilation, compatibility group | FreezerPro + compliance |
| Compatibility Validation | Warn when incompatible chemicals placed in same location (acids + bases) | Novel (compliance-driven) |
| Temperature Logging | Manual or IoT sensor integration for continuous temp monitoring | FreezerPro |
| Quick Transfer | Drag-and-drop or scan-to-move items between locations | Novel |
| Location QR Codes | Print QR labels for shelves/freezers/boxes; scan to view contents | Novel |

### 4.3 Procurement Pipeline

**Supersedes**: LabSpend ordering + Quartzy marketplace + ChemInventory order management

| Feature | Description | Improvement |
|---|---|---|
| Request Submission | Any user submits request with item, qty, urgency, grant code | Same as LabSpend |
| Duplicate Detection | Auto-check: "This item exists in Bay 2 Shelf 3 (qty: 12)" | LabSpend added 2023 |
| Approval Workflow | Configurable tiers: auto-approve < $X; require PI approval > $Y | LabSpend has basic approval |
| Multi-Vendor Compare | CAS/catalog lookup across vendor APIs for price comparison | LabSpend pricing engine |
| Order Tracking | 6-status pipeline: Requested → Approved → Ordered → Confirmed → Shipped → Received | Same as LabSpend |
| Split Orders | Divide one order into multiple lots with independent tracking | LabSpend has this |
| Auto-Inventory | Receiving an order auto-creates inventory entry with all metadata | LabSpend has this |
| Spend Codes | Project/Grant/Fund/PO tagging, persistent or single-use | LabSpend has this |
| Budget Tracking | Real-time spend vs. budget per grant code with alerts | Novel (LabSpend has analytics but no budgets) |
| Packing Slip Upload | Attach documents at receiving | LabSpend has this |
| Return/Cancel | Document returns with reason codes | LabSpend has this |

### 4.4 Spend Analytics

**Supersedes**: LabSpend analytics (best-in-class for this)

| Feature | Description |
|---|---|
| Spend by Supplier | Pie/bar chart: spending breakdown by vendor |
| Spend by Grant | Track spending against each grant/project code |
| Spend Over Time | Line chart: monthly/quarterly spend trends |
| Top Items | Most-purchased items by cost and frequency |
| Price History | Per-item price trend over time |
| Budget Burn | Grant budget remaining vs. time remaining |
| Savings Identified | Items where cheaper alternatives exist |
| Category Breakdown | Spend by inventory category (chemicals, consumables, equipment) |
| Forecast | Simple linear projection of spend rates |
| Export | PDF reports, CSV data export |

### 4.5 Pricing Intelligence

**Supersedes**: LabSpend pricing search engine

| Feature | Description |
|---|---|
| Price Lookup | Enter CAS or catalog # → see price distribution from known data |
| Historical Prices | Track what BioPunk has paid for each item over time |
| Vendor Comparison | Side-by-side pricing from multiple suppliers |
| Price Alerts | Notify when a frequently-purchased item drops in price |
| Manual Price Entry | Users contribute pricing data to internal database |

### 4.6 Chemical Intelligence

**Supersedes**: LabSpend chemical search + ChemInventory structure search

| Feature | Description |
|---|---|
| CAS Lookup | Enter CAS → auto-populate: name, formula, MW, density, BP, MP |
| GHS Auto-Classification | Auto-assign GHS pictograms, signal words, H/P statements from SDS |
| NFPA 704 Auto-Rating | Derive health/flammability/instability/special ratings |
| SDS Library | Per-item SDS storage with version tracking |
| SDS Auto-Fetch | Lookup SDS by CAS from public databases (MSDS Online, vendor sites) |
| Structure Display | Show 2D molecular structure from CAS (via PubChem API) |
| Incompatibility Matrix | Auto-flag storage conflicts based on chemical properties |
| Physical Properties | Density, boiling point, melting point, vapor pressure, solubility |

### 4.7 Safety Data Sheet (SDS) Management

| Feature | Description |
|---|---|
| SDS Upload | Drag-and-drop PDF upload, attached to item record |
| SDS Auto-Lookup | Query by CAS number against public SDS databases |
| SDS Version Control | Track SDS revisions; alert when manufacturer updates SDS |
| SDS Compliance Gap | Dashboard showing items without SDS attached |
| SDS Quick View | In-app PDF viewer without leaving inventory |
| SDS Bulk Export | Export all SDS as ZIP for EHS audits |
| 16-Section Parsing | Extract key sections: hazards, first aid, firefighting, handling |

---

## 5. Compliance Engine — 22 Regulatory Frameworks

### 5.1 Supported Regulations

| # | Regulation | Agency | Module |
|---|---|---|---|
| 1 | OSHA HCS / GHS (29 CFR 1910.1200) | OSHA | Chemical Intelligence |
| 2 | OSHA Lab Standard / CHP (29 CFR 1910.1450) | OSHA | Compliance Dashboard |
| 3 | EPCRA Section 302 — Emergency Planning | EPA | Threshold Monitor |
| 4 | EPCRA Section 304 — Emergency Release | EPA | Incident Reporting |
| 5 | EPCRA Sections 311/312 — Tier II | EPA | Report Generator |
| 6 | EPCRA Section 313 — TRI | EPA | Report Generator |
| 7 | RCRA Hazardous Waste (40 CFR 260-265) | EPA | Waste Management |
| 8 | TSCA Chemical Inventory (15 USC 2601) | EPA | Threshold Monitor |
| 9 | DEA Controlled Substances (21 CFR 1301-1321) | DEA | Controlled Substance Log |
| 10 | DEA Listed Chemicals (21 CFR 1310) | DEA | Precursor Tracking |
| 11 | NRC Radioactive Materials (10 CFR 20-39) | NRC | Radioactive Inventory |
| 12 | CDC/APHIS Select Agents (42 CFR 73) | CDC | Select Agent Registry |
| 13 | DOT Hazmat Transport (49 CFR 171-180) | DOT/PHMSA | Shipping Documents |
| 14 | DHS CFATS (6 CFR 27) | CISA | Threshold Monitor |
| 15 | NFPA 704 / Fire Code | Local Fire Marshal | Location Maps |
| 16 | FDA 21 CFR Part 11 | FDA | Audit Trail |
| 17 | GLP (21 CFR 58 / 40 CFR 160) | FDA/EPA | Chain of Custody |
| 18 | CLIA (42 CFR 493) | CMS/CDC | QC Tracking |
| 19 | ISO/IEC 17025 | Accreditation Bodies | Calibration/Traceability |
| 20 | CWC Schedule 1/2/3 | BIS/OPCW | Declaration Tracking |
| 21 | ATF Explosive Materials (27 CFR 555) | ATF | Explosive Inventory |
| 22 | FIFRA Pesticides (40 CFR 165) | EPA | Pesticide Tracking |

### 5.2 Compliance Modules

#### Threshold Monitor
- Real-time aggregate quantity tracking per chemical against ALL applicable thresholds
- Cross-references: EHS list, TRI list, TSCA inventory, CFATS Appendix A, CWC schedules, DEA schedules
- Visual dashboard: green (below threshold), amber (approaching), red (exceeded)
- Automatic classification changes (e.g., SQG → LQG when waste generation crosses 1000 kg/month)
- Alert system: email + in-app + Slack when quantities approach 80% of any threshold

#### Report Generator
- **Tier II Report** (EPCRA 312): Auto-generate annual Tier II forms from inventory data. Due March 1.
- **TRI Form R** (EPCRA 313): Pre-populate release/transfer data. Due July 1.
- **Biennial Report** (RCRA): Auto-generate for LQGs. Due March 1 even years.
- **DEA Biennial Inventory**: Auto-generate controlled substance inventory. Every 2 years.
- **HMMP/HMIS** (Fire Code): Auto-generate hazardous materials management plan.
- **Chemical Hygiene Plan**: Annual review checklist and documentation.

#### Waste Management Module
- Waste stream tracking with EPA waste codes (D/F/K/P/U)
- Generator status calculator (VSQG/SQG/LQG) based on monthly generation
- Accumulation timer: 90-day (LQG), 180-day (SQG), 270-day alerts
- Satellite accumulation area management
- e-Manifest integration prep (EPA RCRAInfo format)
- Waste disposal logging with manifest numbers

#### Controlled Substance Log (DEA)
- Per-substance running balance log
- Each entry: date, user, amount used, amount remaining, purpose
- Dual-signature verification for dispensing
- Separate tracking for Schedule I/II vs. III-V
- Biennial inventory scheduling and reminders
- Theft/loss incident reporting (DEA Form 106 prep)
- DEA Form 222 tracking for Schedule I/II orders

#### Audit Trail (21 CFR Part 11 Compliant)
- Immutable, computer-generated, time-stamped log
- Every record: who, what, when, old value, new value, reason for change
- Electronic signature with user authentication
- Cannot be edited or deleted by any user including admins
- Retention: configurable, minimum 3 years, up to permanent
- Export for FDA/DEA/NRC inspection

#### Incident Reporting
- Spill/release logging with RQ threshold lookup
- EPCRA 304 emergency notification form generation
- DOT incident report (Form F 5800.1) generation
- Select agent theft/loss/release reporting (FSAP Form 3)
- Timeline with status tracking and follow-up actions

### 5.3 Regulatory Reporting Calendar

Built-in calendar with automated reminders:

| Report | Due Date | Frequency | Auto-Generated |
|---|---|---|---|
| Tier II (EPCRA 312) | March 1 | Annual | Yes |
| TRI Form R (EPCRA 313) | July 1 | Annual | Yes |
| RCRA Biennial Report | March 1 (even years) | Biennial | Yes |
| DEA Biennial Inventory | Every 2 years from initial | Biennial | Yes |
| OSHA CHP Review | Annually | Annual | Checklist |
| NRC Dose Records | Annually | Annual | Template |
| Fire Code HMMP | Per jurisdiction | Variable | Yes |
| Select Agent Registration | Every 3 years | Triennial | Reminder |

---

## 6. User Management & Multi-Tenancy

### Ownership Model (from Project Charter)

BioPunk Lab operates as a shared biotech coworking space. The inventory system must support:

| Tier | Description | Example |
|---|---|---|
| **Common** | BioPunk-owned shared supplies | DI water, common reagents, PPE |
| **Team** | Startup or team-owned materials | Acme Bio's proprietary enzymes |
| **Individual** | Researcher's personal items | PhD student's cell lines |

### Roles & Permissions

| Role | View Own | View Team | View Common | Edit Own | Edit Team | Edit Common | Approve Orders | Admin |
|---|---|---|---|---|---|---|---|---|
| Admin | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| Lab Manager | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No |
| Team Lead | Yes | Yes | Yes | Yes | Yes | No | Team only | No |
| Researcher | Yes | Yes | Yes | Yes | No | No | No | No |
| Viewer | Yes | Yes | Yes | No | No | No | No | No |

### Workspace Segmentation

Each team/startup gets a logical workspace with:
- Own inventory items (only visible to team + admins)
- Own location assignments within shared physical spaces
- Own spend codes and budget tracking
- Shared view of common BioPunk inventory

---

## 7. Agent Interface

### Claude Code Skill: `/inventory`

A Claude Code command skill that provides conversational inventory management:

```
/inventory                    → Dashboard summary (KPIs, alerts, recent activity)
/inventory search <query>     → Search items by name, CAS, catalog#, location
/inventory add <details>      → Add new item via natural language
/inventory move <item> <loc>  → Transfer item to new location
/inventory checkout <item>    → Check out item for personal use
/inventory return <item>      → Return checked-out item
/inventory low-stock          → Show items below par level
/inventory expiring           → Show items expiring within 30 days
/inventory compliance         → Run compliance check, show gaps
/inventory report <type>      → Generate compliance report
/inventory locate <item>      → Show exact location with path
/inventory order <item>       → Create purchase request
/inventory status             → System health: total items, alerts, compliance score
```

### Agent-to-Agent Protocol

For Elliot's agent to communicate with the inventory system:

1. **Shared API endpoint** — The inventory system exposes a REST API
2. **Agent authentication** — API key per agent, scoped to their workspace
3. **Natural language bridge** — Agents can send natural language queries to the `/api/agent/query` endpoint, which processes them via Claude
4. **Webhook notifications** — Register webhooks for events (low stock, expiry, compliance alert)

---

## 8. Data Model (Key Entities)

### items
```
id, name, cas_number, catalog_number, vendor, manufacturer,
category_id, subcategory_id, description, notes,
quantity, unit, min_quantity (par level), max_quantity,
location_id, grid_position, container_type, container_size,
lot_number, batch_number, coa_file_id,
date_received, date_opened, expiration_date, shelf_life_days,
owner_type (common|team|individual), owner_id,
storage_temp_min, storage_temp_max, storage_conditions,
physical_state (solid|liquid|gas|mixture),
molecular_weight, molecular_formula, density,
sds_file_id, sds_version, sds_last_updated,
ghs_pictograms (JSON), ghs_signal_word, ghs_hazard_statements (JSON),
nfpa_health, nfpa_flammability, nfpa_instability, nfpa_special,
dea_schedule, is_ehs, is_tri_reportable, is_tsca_listed,
is_cfats_coi, cwc_schedule, is_select_agent, is_radioactive,
isotope, activity_amount, activity_unit, half_life,
rcra_waste_codes (JSON), dot_shipping_name, dot_un_number,
dot_hazard_class, dot_packing_group,
status (active|depleted|expired|quarantined|disposed),
tags (JSON), custom_fields (JSON),
created_by, updated_by, created_at, updated_at
```

### locations
```
id, name, parent_id, type (building|floor|room|zone|unit|shelf|rack|box|position),
description, floor_plan_image_id, grid_rows, grid_cols,
temp_min, temp_max, humidity_min, humidity_max,
compatibility_group, ventilation_required, access_restricted,
qr_code, status (active|inactive|maintenance),
created_at, updated_at
```

### orders
```
id, item_id, requested_by, approved_by, quantity, unit,
vendor, catalog_number, unit_price, total_price,
spend_code_id, grant_code, project_code,
status (requested|approved|rejected|ordered|confirmed|backordered|shipped|received|cancelled|returned),
tracking_number, estimated_delivery, actual_delivery,
return_reason, cancel_reason, packing_slip_file_id,
notes, created_at, updated_at
```

### audit_log (immutable)
```
id, entity_type, entity_id, action (create|update|delete|checkout|return|transfer|dispose),
field_name, old_value, new_value, reason,
user_id, user_name, ip_address,
signature_hash, timestamp
```

### compliance_reports
```
id, report_type (tier_ii|tri|rcra_biennial|dea_inventory|hmmp|chp|waste_manifest),
period_start, period_end, status (draft|submitted|accepted),
data (JSON), pdf_file_id, generated_by, generated_at,
submitted_by, submitted_at, notes
```

### waste_streams
```
id, item_id, waste_code, waste_description,
quantity, unit, generation_date, accumulation_start,
container_type, container_location_id,
status (accumulating|manifested|shipped|disposed),
manifest_number, transporter, receiving_facility,
disposal_method, disposal_date,
created_by, created_at
```

### controlled_substance_log
```
id, item_id, action (received|dispensed|transferred|disposed|inventoried),
quantity, balance_after, unit,
purpose, project, protocol,
performed_by, witnessed_by,
dea_form_number, notes, timestamp
```

---

## 9. Routes / Pages

| Route | Page | Description |
|---|---|---|
| `/` | Dashboard | KPIs, alerts, recent activity, compliance score |
| `/inventory` | Inventory List | Searchable, filterable item list with bulk actions |
| `/inventory/:id` | Item Detail | Full item view with all metadata, SDS, audit trail |
| `/inventory/add` | Add Item | Form with CAS auto-lookup, barcode scan |
| `/inventory/import` | Import Wizard | CSV/Excel column mapping and validation |
| `/inventory/scan` | Barcode Scanner | Camera view for scanning items |
| `/locations` | Location Tree | Hierarchical location browser |
| `/locations/:id` | Location Detail | Contents, map view, occupancy |
| `/locations/:id/grid` | Freezer Grid | Interactive box/rack grid editor |
| `/locations/map` | Floor Plan | Uploaded floor plan with pinned locations |
| `/procurement` | Order Dashboard | All requests/orders with status pipeline |
| `/procurement/request` | New Request | Create purchase request |
| `/procurement/:id` | Order Detail | Full order tracking with split/status |
| `/analytics` | Spend Analytics | Charts: by supplier, grant, time, category |
| `/analytics/pricing` | Price Intelligence | CAS/catalog price lookup and comparison |
| `/analytics/budget` | Budget Tracker | Grant budgets vs. actual spend |
| `/compliance` | Compliance Hub | Overall compliance score, gaps, alerts |
| `/compliance/thresholds` | Threshold Monitor | Chemical quantities vs. regulatory limits |
| `/compliance/reports` | Report Generator | Generate Tier II, TRI, RCRA, DEA reports |
| `/compliance/calendar` | Reporting Calendar | Upcoming deadlines with reminders |
| `/compliance/waste` | Waste Management | Waste streams, accumulation timers, manifests |
| `/compliance/controlled` | Controlled Substances | DEA log, balances, biennial inventory |
| `/compliance/audit` | Audit Trail | Immutable log viewer with filters |
| `/compliance/sds` | SDS Library | All SDS documents, gap analysis |
| `/compliance/incidents` | Incident Reports | Spill/release/theft reporting |
| `/settings` | Settings | System configuration |
| `/settings/users` | User Management | Roles, permissions, teams |
| `/settings/teams` | Team Management | Workspace segmentation |
| `/settings/categories` | Taxonomy Editor | Category hierarchy management |
| `/settings/spend-codes` | Spend Codes | Grant/project/fund code management |
| `/settings/notifications` | Notifications | Alert preferences per user |
| `/settings/integrations` | Integrations | Vendor APIs, webhooks, Slack |
| `/onboard` | Onboarding | Setup wizard for new users |
| `/help` | Help Center | SOPs, training materials, FAQ |

---

## 10. Implementation Roadmap (Aligned with Project Charter)

### Phase 1: Foundation (Mar 13 – Mar 20)
- [x] Technical specification (this document)
- [ ] Project scaffolding, configs, design system
- [ ] Database schema and seed data
- [ ] Core UI shell: layout, nav, routing
- [ ] Item CRUD + search
- [ ] Location hierarchy

### Phase 2: Core Features (Mar 23 – Apr 3)
- [ ] Procurement pipeline (request → receive)
- [ ] Spend codes and analytics
- [ ] SDS management
- [ ] GHS/NFPA auto-classification
- [ ] User roles and permissions
- [ ] Barcode scanning
- [ ] Import/export wizard

### Phase 3: Compliance Engine (Apr 6 – Apr 17)
- [ ] Threshold monitoring dashboard
- [ ] Waste management module
- [ ] Controlled substance log
- [ ] Audit trail (21 CFR Part 11)
- [ ] Report generator (Tier II, RCRA, DEA)
- [ ] Reporting calendar

### Phase 4: Pilot (Apr 20 – May 1)
- [ ] Deploy to BioPunk Lab network
- [ ] Load baseline inventory (priority areas)
- [ ] Pilot with representative users
- [ ] Issue logging and correction

### Phase 5: Refinement (May 4 – May 15)
- [ ] Fix pilot issues
- [ ] SOPs and training materials
- [ ] Claude Code `/inventory` skill
- [ ] Agent-to-agent API
- [ ] Performance optimization

### Phase 6: Rollout (May 18 – Jun 1)
- [ ] Broad user onboarding
- [ ] Full inventory loading
- [ ] Compliance baseline established
- [ ] Handoff documentation
- [ ] System ownership transition

---

## 11. KPIs (from Project Charter)

1. % of priority inventory areas configured by June 1
2. % of records loaded with valid location + minimum metadata
3. Pilot users can locate items without external help
4. % of pilot issues resolved before rollout
5. Number of active users during pilot and early rollout
6. Stewardship coverage across major inventory segments
7. Compliance score ≥ 80% across applicable regulations
8. Zero unresolved critical compliance gaps at rollout

---

## 12. Open Questions (from Project Charter)

1. Separate workspaces vs. one environment with segmented ownership? **→ Recommended: Single environment with team segmentation (simpler, supports cross-visibility)**
2. Long-term system owner? **→ Needs Elliot decision; system designed for easy handoff**
3. Sample tracking depth? **→ Start with basic metadata; expand per pilot feedback**
4. Purchasing functionality scope? **→ Full request pipeline; actual purchasing stays manual or through vendor sites**
5. Naming/storage enforcement level? **→ Soft enforcement (warnings, suggestions) not hard blocks**
