// ═══════════════════════════════════════════════
// BioPunk IMS — Seed Database Script
// Realistic BioPunk Lab data
// ═══════════════════════════════════════════════

import { readFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID, createHash } from 'node:crypto';
import Database from 'better-sqlite3';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const DB_PATH = resolve(__dirname, '../data/biopunk.db');
const SCHEMA_PATH = resolve(__dirname, '../src/db/schema.sql');

// Ensure data directory
const dataDir = dirname(DB_PATH);
if (!existsSync(dataDir)) {
  mkdirSync(dataDir, { recursive: true });
}

// Open DB and run schema
const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

const schema = readFileSync(SCHEMA_PATH, 'utf-8');
db.exec(schema);

// ── Helpers ─────────────────────────────────────

function id(): string { return randomUUID(); }
function now(): string { return new Date().toISOString().replace('T', ' ').slice(0, 19); }
function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().replace('T', ' ').slice(0, 19);
}
function daysFromNow(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().split('T')[0];
}
function signatureHash(data: string): string {
  return createHash('sha256').update(data).digest('hex');
}

// ── IDs ─────────────────────────────────────────

// Teams
const teamAcme = id();
const teamNova = id();

// Users
const userAdmin = id();
const userDrChen = id();
const userMarcus = id();
const userSarah = id();
const userJamal = id();

// Categories
const catChemicals = id();
const catSolvents = id();
const catAcids = id();
const catBases = id();
const catReagents = id();
const catEnzymes = id();
const catNucleotides = id();
const catConsumables = id();
const catPPE = id();
const catPlasticware = id();
const catBiological = id();
const catCellLines = id();
const catCompetentCells = id();

// Locations
const locBuilding = id();
const locMainLab = id();
const locFumeHood = id();
const locChemCabinet = id();
const locFreezer20 = id();
const locFreezer80 = id();
const locShelfA = id();
const locShelfB = id();
const locStorageRoom = id();
const locFlammableCabinet = id();
const locGeneralStorage = id();

// Items
const itemEthanol = id();
const itemAcetone = id();
const itemNaOH = id();
const itemHCl = id();
const itemDMSO = id();
const itemMethanol = id();
const itemIsopropanol = id();
const itemChloroform = id();
const itemFormaldehyde = id();
const itemAceticAcid = id();
const itemTaq = id();
const itemDNTPs = id();
const itemRestrictionEnzyme = id();
const itemNitrileGloves = id();
const itemPipetteTips = id();
const itemMicrotubes = id();
const itemHeLaCells = id();
const itemBL21Cells = id();
const itemAgarose = id();
const itemPBSBuffer = id();

// Spend codes
const spendNIH = id();
const spendInternal = id();

// Orders
const order1 = id();
const order2 = id();
const order3 = id();
const order4 = id();
const order5 = id();

// ── Seed Data ───────────────────────────────────

console.log('Seeding BioPunk IMS database...\n');

// Clear existing data (order matters for foreign keys)
db.exec(`
  DELETE FROM controlled_substance_log;
  DELETE FROM waste_streams;
  DELETE FROM compliance_reports;
  DELETE FROM checkouts;
  DELETE FROM notifications;
  DELETE FROM files;
`);
// Audit log has delete trigger protection - we need to drop and recreate
db.exec(`
  DROP TRIGGER IF EXISTS audit_no_delete;
  DROP TRIGGER IF EXISTS audit_no_update;
  DELETE FROM audit_log;
`);
db.exec(`
  DELETE FROM orders;
  DELETE FROM items;
  DELETE FROM spend_codes;
  DELETE FROM locations;
  DELETE FROM categories;
  DELETE FROM users;
  DELETE FROM teams;
`);
// Recreate audit protections
db.exec(`
  CREATE TRIGGER IF NOT EXISTS audit_no_update BEFORE UPDATE ON audit_log BEGIN
    SELECT RAISE(ABORT, 'Audit log entries cannot be modified');
  END;
  CREATE TRIGGER IF NOT EXISTS audit_no_delete BEFORE DELETE ON audit_log BEGIN
    SELECT RAISE(ABORT, 'Audit log entries cannot be deleted');
  END;
`);

// ── Teams ─────────────────────────────────────

db.prepare('INSERT INTO teams (id, name, description, created_at) VALUES (?, ?, ?, ?)')
  .run(teamAcme, 'Acme Biotech', 'Protein engineering and synthetic biology team', daysAgo(180));
db.prepare('INSERT INTO teams (id, name, description, lead_id, created_at) VALUES (?, ?, ?, ?, ?)')
  .run(teamNova, 'NovaSynth', 'Small molecule synthesis and medicinal chemistry', null, daysAgo(150));
console.log('  Teams: 2');

// ── Users ─────────────────────────────────────

const insertUser = db.prepare(
  'INSERT INTO users (id, name, email, password_hash, role, team_id, is_active, created_at) VALUES (?, ?, ?, ?, ?, ?, 1, ?)'
);
insertUser.run(userAdmin, 'Lab Admin', 'admin@biopunk.lab', '$2b$10$placeholder', 'admin', null, daysAgo(180));
insertUser.run(userDrChen, 'Dr. Wei Chen', 'wchen@biopunk.lab', '$2b$10$placeholder', 'lab_manager', teamAcme, daysAgo(180));
insertUser.run(userMarcus, 'Marcus Rivera', 'mrivera@biopunk.lab', '$2b$10$placeholder', 'team_lead', teamNova, daysAgo(150));
insertUser.run(userSarah, 'Sarah Kim', 'skim@biopunk.lab', '$2b$10$placeholder', 'researcher', teamAcme, daysAgo(120));
insertUser.run(userJamal, 'Jamal Osei', 'josei@biopunk.lab', '$2b$10$placeholder', 'researcher', teamNova, daysAgo(90));

// Update team leads
db.prepare('UPDATE teams SET lead_id = ? WHERE id = ?').run(userDrChen, teamAcme);
db.prepare('UPDATE teams SET lead_id = ? WHERE id = ?').run(userMarcus, teamNova);
console.log('  Users: 5');

// ── Categories ────────────────────────────────

const insertCat = db.prepare(
  'INSERT INTO categories (id, name, parent_id, description, icon, sort_order) VALUES (?, ?, ?, ?, ?, ?)'
);
insertCat.run(catChemicals, 'Chemicals', null, 'Chemical reagents and solvents', 'flask-conical', 1);
insertCat.run(catSolvents, 'Solvents', catChemicals, 'Organic and inorganic solvents', 'droplets', 1);
insertCat.run(catAcids, 'Acids', catChemicals, 'Inorganic and organic acids', 'droplets', 2);
insertCat.run(catBases, 'Bases', catChemicals, 'Alkaline solutions and solids', 'droplets', 3);
insertCat.run(catReagents, 'Reagents', null, 'Molecular biology and biochemistry reagents', 'test-tubes', 2);
insertCat.run(catEnzymes, 'Enzymes', catReagents, 'Restriction enzymes, polymerases, ligases', 'dna', 1);
insertCat.run(catNucleotides, 'Nucleotides', catReagents, 'dNTPs, NTPs, primers', 'dna', 2);
insertCat.run(catConsumables, 'Consumables', null, 'Lab consumables and disposables', 'package', 3);
insertCat.run(catPPE, 'PPE', catConsumables, 'Personal protective equipment', 'shield', 1);
insertCat.run(catPlasticware, 'Plasticware', catConsumables, 'Tubes, tips, plates', 'box', 2);
insertCat.run(catBiological, 'Biological', null, 'Cell lines, competent cells, antibodies', 'microscope', 4);
insertCat.run(catCellLines, 'Cell Lines', catBiological, 'Mammalian and insect cell lines', 'microscope', 1);
insertCat.run(catCompetentCells, 'Competent Cells', catBiological, 'Chemically and electrocompetent bacteria', 'microscope', 2);
console.log('  Categories: 13');

// ── Locations ─────────────────────────────────

const insertLoc = db.prepare(`
  INSERT INTO locations (id, name, parent_id, type, description, grid_rows, grid_cols,
    temp_min, temp_max, ventilation_required, access_restricted, status, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?)
`);
const ts = daysAgo(180);
insertLoc.run(locBuilding, 'BioPunk Lab', null, 'building', 'Main laboratory building', null, null, null, null, 0, 0, ts, ts);
insertLoc.run(locMainLab, 'Main Lab', locBuilding, 'room', 'Primary wet lab space', null, null, 20, 25, 1, 0, ts, ts);
insertLoc.run(locFumeHood, 'Fume Hood', locMainLab, 'zone', 'Chemical fume hood for volatile work', null, null, null, null, 1, 0, ts, ts);
insertLoc.run(locChemCabinet, 'Chemical Cabinet', locMainLab, 'unit', 'Lockable chemical storage cabinet', null, null, null, null, 0, 1, ts, ts);
insertLoc.run(locFreezer20, 'Freezer -20C', locMainLab, 'unit', 'Standard freezer for reagents', 9, 9, -22, -18, 0, 0, ts, ts);
insertLoc.run(locFreezer80, 'Freezer -80C', locMainLab, 'unit', 'Ultra-low freezer for samples and enzymes', 9, 9, -82, -78, 0, 0, ts, ts);
insertLoc.run(locShelfA, 'Shelf A', locMainLab, 'shelf', 'Open shelving for consumables', null, null, null, null, 0, 0, ts, ts);
insertLoc.run(locShelfB, 'Shelf B', locMainLab, 'shelf', 'Open shelving for buffers and media', null, null, null, null, 0, 0, ts, ts);
insertLoc.run(locStorageRoom, 'Storage Room', locBuilding, 'room', 'Secondary storage', null, null, null, null, 0, 0, ts, ts);
insertLoc.run(locFlammableCabinet, 'Flammable Cabinet', locStorageRoom, 'unit', 'Fire-rated flammable liquid cabinet', null, null, null, null, 1, 1, ts, ts);
insertLoc.run(locGeneralStorage, 'General Storage', locStorageRoom, 'zone', 'General purpose storage area', null, null, null, null, 0, 0, ts, ts);
console.log('  Locations: 11');

// ── Items ─────────────────────────────────────

const insertItem = db.prepare(`
  INSERT INTO items (
    id, name, cas_number, catalog_number, vendor, manufacturer,
    category_id, subcategory_id, description, notes,
    quantity, unit, min_quantity, max_quantity,
    location_id, grid_position, container_type, container_size,
    lot_number, batch_number,
    date_received, date_opened, expiration_date, shelf_life_days,
    owner_type, owner_id,
    storage_temp_min, storage_temp_max, storage_conditions, physical_state,
    molecular_weight, molecular_formula, density,
    ghs_pictograms, ghs_signal_word, ghs_hazard_statements,
    nfpa_health, nfpa_flammability, nfpa_instability, nfpa_special,
    dea_schedule, is_ehs, is_tri_reportable, is_tsca_listed, is_cfats_coi,
    cwc_schedule, is_select_agent, is_radioactive,
    rcra_waste_codes,
    dot_shipping_name, dot_un_number, dot_hazard_class, dot_packing_group,
    status, tags, custom_fields,
    created_by, updated_by, created_at, updated_at
  ) VALUES (
    ?, ?, ?, ?, ?, ?,
    ?, ?, ?, ?,
    ?, ?, ?, ?,
    ?, ?, ?, ?,
    ?, ?,
    ?, ?, ?, ?,
    ?, ?,
    ?, ?, ?, ?,
    ?, ?, ?,
    ?, ?, ?,
    ?, ?, ?, ?,
    ?, ?, ?, ?, ?,
    ?, ?, ?,
    ?,
    ?, ?, ?, ?,
    ?, ?, ?,
    ?, ?, ?, ?
  )
`);

// 1. Ethanol (64-17-5)
insertItem.run(
  itemEthanol, 'Ethanol, 200 Proof', '64-17-5', 'E7023', 'Sigma-Aldrich', 'MilliporeSigma',
  catChemicals, catSolvents, 'Absolute ethanol, molecular biology grade', 'Handle in fume hood',
  2500, 'mL', 500, 5000,
  locFlammableCabinet, null, 'bottle', '2.5L',
  'SHBL4521', 'B2024-03', daysAgo(60), daysAgo(45), daysFromNow(365), 730,
  'common', null,
  15, 30, 'Room temperature, away from ignition sources', 'liquid',
  46.07, 'C2H5OH', 0.789,
  '["flammable"]', 'Danger', '["H225: Highly flammable liquid and vapor","H319: Causes serious eye irritation"]',
  0, 3, 0, null,
  null, 0, 0, 1, 0, null, 0, 0,
  '["D001"]',
  'Ethanol', 'UN1170', '3', 'II',
  'active', '["solvent","common"]', '{}',
  userDrChen, userDrChen, daysAgo(60), daysAgo(45)
);

// 2. Acetone (67-64-1)
insertItem.run(
  itemAcetone, 'Acetone, ACS Grade', '67-64-1', 'A18-4', 'Fisher Scientific', 'Fisher Chemical',
  catChemicals, catSolvents, 'Acetone for cleaning and extractions', null,
  1800, 'mL', 500, 4000,
  locFlammableCabinet, null, 'bottle', '4L',
  'FSH9812', 'A2024-01', daysAgo(90), daysAgo(80), daysFromNow(545), 730,
  'common', null,
  15, 30, 'Room temperature, flammable storage', 'liquid',
  58.08, 'C3H6O', 0.791,
  '["flammable","irritant"]', 'Danger', '["H225: Highly flammable liquid and vapor","H319: Causes serious eye irritation","H336: May cause drowsiness or dizziness"]',
  1, 3, 0, null,
  null, 0, 0, 1, 0, null, 0, 0,
  '["D001","F003"]',
  'Acetone', 'UN1090', '3', 'II',
  'active', '["solvent","cleaning"]', '{}',
  userDrChen, userDrChen, daysAgo(90), daysAgo(80)
);

// 3. Sodium Hydroxide (1310-73-2)
insertItem.run(
  itemNaOH, 'Sodium Hydroxide Pellets', '1310-73-2', 'S5881', 'Sigma-Aldrich', 'MilliporeSigma',
  catChemicals, catBases, 'NaOH pellets, ACS reagent grade', 'Hygroscopic - keep sealed',
  450, 'g', 100, 1000,
  locChemCabinet, null, 'bottle', '500g',
  'MKCD7823', 'N2024-02', daysAgo(120), daysAgo(100), daysFromNow(730), 1095,
  'common', null,
  15, 30, 'Room temperature, keep dry', 'solid',
  40.0, 'NaOH', 2.13,
  '["corrosive"]', 'Danger', '["H314: Causes severe skin burns and eye damage","H290: May be corrosive to metals"]',
  3, 0, 1, null,
  null, 1, 0, 1, 0, null, 0, 0,
  '["D002"]',
  'Sodium hydroxide, solid', 'UN1823', '8', 'II',
  'active', '["base","pH-adjustment"]', '{}',
  userMarcus, userMarcus, daysAgo(120), daysAgo(100)
);

// 4. Hydrochloric Acid (7647-01-0)
insertItem.run(
  itemHCl, 'Hydrochloric Acid, 37%', '7647-01-0', 'H1758', 'Sigma-Aldrich', 'MilliporeSigma',
  catChemicals, catAcids, 'Concentrated HCl, ACS reagent', 'Use in fume hood only',
  900, 'mL', 250, 2500,
  locFumeHood, null, 'bottle', '1L',
  'SHBM3321', 'H2024-01', daysAgo(45), daysAgo(30), daysFromNow(545), 730,
  'common', null,
  15, 30, 'Room temperature, acid cabinet', 'liquid',
  36.46, 'HCl', 1.19,
  '["corrosive","toxic"]', 'Danger', '["H314: Causes severe skin burns and eye damage","H335: May cause respiratory irritation","H290: May be corrosive to metals"]',
  3, 0, 1, null,
  null, 1, 0, 1, 0, null, 0, 0,
  '["D002"]',
  'Hydrochloric acid', 'UN1789', '8', 'II',
  'active', '["acid","pH-adjustment"]', '{}',
  userDrChen, userDrChen, daysAgo(45), daysAgo(30)
);

// 5. DMSO (67-68-5)
insertItem.run(
  itemDMSO, 'Dimethyl Sulfoxide', '67-68-5', 'D8418', 'Sigma-Aldrich', 'MilliporeSigma',
  catChemicals, catSolvents, 'DMSO, cell culture grade, sterile-filtered', 'Readily penetrates skin',
  80, 'mL', 20, 250,
  locChemCabinet, null, 'bottle', '100mL',
  'MKCC5512', 'D2024-01', daysAgo(30), daysAgo(20), daysFromNow(365), 730,
  'team', teamAcme,
  15, 30, 'Room temperature', 'liquid',
  78.13, 'C2H6OS', 1.10,
  '["irritant"]', 'Warning', '["H315: Causes skin irritation","H319: Causes serious eye irritation"]',
  1, 2, 0, null,
  null, 0, 0, 1, 0, null, 0, 0,
  '[]',
  'Dimethyl sulfoxide', null, null, null,
  'active', '["solvent","cell-culture"]', '{}',
  userSarah, userSarah, daysAgo(30), daysAgo(20)
);

// 6. Methanol (67-56-1)
insertItem.run(
  itemMethanol, 'Methanol, HPLC Grade', '67-56-1', 'A452-4', 'Fisher Scientific', 'Fisher Chemical',
  catChemicals, catSolvents, 'HPLC-grade methanol for chromatography', 'Toxic - avoid inhalation',
  3500, 'mL', 1000, 4000,
  locFlammableCabinet, null, 'bottle', '4L',
  'FSH7721', 'M2024-02', daysAgo(75), daysAgo(60), daysFromNow(545), 730,
  'common', null,
  15, 30, 'Room temperature, flammable storage', 'liquid',
  32.04, 'CH3OH', 0.791,
  '["flammable","toxic","health-hazard"]', 'Danger', '["H225: Highly flammable liquid and vapor","H301+H311+H331: Toxic if swallowed, in contact with skin or if inhaled","H370: Causes damage to organs (optic nerve)"]',
  1, 3, 0, null,
  null, 0, 1, 1, 0, null, 0, 0,
  '["D001","U154"]',
  'Methanol', 'UN1230', '3', 'II',
  'active', '["solvent","HPLC"]', '{}',
  userMarcus, userMarcus, daysAgo(75), daysAgo(60)
);

// 7. Isopropanol (67-63-0)
insertItem.run(
  itemIsopropanol, 'Isopropanol, 99%', '67-63-0', 'I9516', 'Sigma-Aldrich', 'MilliporeSigma',
  catChemicals, catSolvents, '2-Propanol for general lab use', null,
  1200, 'mL', 500, 4000,
  locFlammableCabinet, null, 'bottle', '2.5L',
  'SHBL2234', 'I2024-01', daysAgo(50), daysAgo(40), daysFromNow(545), 730,
  'common', null,
  15, 30, 'Room temperature, flammable storage', 'liquid',
  60.1, 'C3H8O', 0.786,
  '["flammable","irritant"]', 'Danger', '["H225: Highly flammable liquid and vapor","H319: Causes serious eye irritation","H336: May cause drowsiness or dizziness"]',
  1, 3, 0, null,
  null, 0, 0, 1, 0, null, 0, 0,
  '["D001"]',
  'Isopropanol', 'UN1219', '3', 'II',
  'active', '["solvent","cleaning"]', '{}',
  userDrChen, userDrChen, daysAgo(50), daysAgo(40)
);

// 8. Chloroform (67-66-3)
insertItem.run(
  itemChloroform, 'Chloroform, Stabilized', '67-66-3', 'C2432', 'Sigma-Aldrich', 'MilliporeSigma',
  catChemicals, catSolvents, 'Chloroform stabilized with ethanol', 'Use only in fume hood. Possible carcinogen.',
  400, 'mL', 100, 1000,
  locFumeHood, null, 'bottle', '500mL',
  'SHBK8812', 'C2024-01', daysAgo(35), daysAgo(25), daysFromNow(365), 730,
  'common', null,
  15, 30, 'Room temperature, ventilated area', 'liquid',
  119.38, 'CHCl3', 1.49,
  '["health-hazard","irritant"]', 'Danger', '["H302: Harmful if swallowed","H315: Causes skin irritation","H351: Suspected of causing cancer","H373: May cause damage to organs through prolonged or repeated exposure"]',
  2, 0, 0, null,
  null, 0, 1, 1, 0, null, 0, 0,
  '["D022","U044"]',
  'Chloroform', 'UN1888', '6.1', 'III',
  'active', '["solvent","extraction"]', '{}',
  userMarcus, userMarcus, daysAgo(35), daysAgo(25)
);

// 9. Formaldehyde (50-00-0)
insertItem.run(
  itemFormaldehyde, 'Formaldehyde Solution, 37%', '50-00-0', 'F8775', 'Sigma-Aldrich', 'MilliporeSigma',
  catChemicals, catSolvents, 'Formaldehyde 37% w/ 10-15% methanol stabilizer', 'Known carcinogen. Use in fume hood.',
  450, 'mL', 100, 1000,
  locFumeHood, null, 'bottle', '500mL',
  'SHBL1187', 'F2024-01', daysAgo(40), daysAgo(30), daysFromNow(180), 365,
  'common', null,
  15, 30, 'Room temperature, ventilated', 'liquid',
  30.03, 'CH2O', 1.09,
  '["toxic","corrosive","health-hazard"]', 'Danger', '["H301+H311+H331: Toxic if swallowed, in contact with skin or if inhaled","H314: Causes severe skin burns and eye damage","H317: May cause an allergic skin reaction","H350: May cause cancer"]',
  3, 2, 1, null,
  null, 1, 1, 1, 0, null, 0, 0,
  '["D001","U122"]',
  'Formaldehyde solution', 'UN2209', '8', 'III',
  'active', '["fixative","hazardous"]', '{}',
  userDrChen, userDrChen, daysAgo(40), daysAgo(30)
);

// 10. Acetic Acid (64-19-7)
insertItem.run(
  itemAceticAcid, 'Acetic Acid, Glacial', '64-19-7', 'A6283', 'Sigma-Aldrich', 'MilliporeSigma',
  catChemicals, catAcids, 'Glacial acetic acid, ACS reagent', 'Strong odor, use in fume hood',
  450, 'mL', 100, 1000,
  locFumeHood, null, 'bottle', '500mL',
  'SHBM2219', 'AA2024-01', daysAgo(55), daysAgo(40), daysFromNow(545), 730,
  'common', null,
  15, 30, 'Room temperature', 'liquid',
  60.05, 'CH3COOH', 1.05,
  '["flammable","corrosive"]', 'Danger', '["H226: Flammable liquid and vapor","H314: Causes severe skin burns and eye damage"]',
  3, 2, 1, null,
  null, 0, 0, 1, 0, null, 0, 0,
  '["D001","D002"]',
  'Acetic acid, glacial', 'UN2789', '8', 'II',
  'active', '["acid","buffer"]', '{}',
  userMarcus, userMarcus, daysAgo(55), daysAgo(40)
);

// 11. Taq DNA Polymerase
insertItem.run(
  itemTaq, 'Taq DNA Polymerase', null, 'M0273S', 'New England Biolabs', 'NEB',
  catReagents, catEnzymes, 'Taq DNA Polymerase, 5000 units/mL', 'Keep on ice during use',
  400, 'units', 100, 2500,
  locFreezer20, 'A1', 'vial', '400U',
  'NEB10222', 'T2024-01', daysAgo(20), daysAgo(15), daysFromNow(180), 365,
  'team', teamAcme,
  -22, -18, 'Store at -20C', 'liquid',
  null, null, null,
  '[]', null, '[]',
  null, null, null, null,
  null, 0, 0, 0, 0, null, 0, 0,
  '[]',
  null, null, null, null,
  'active', '["enzyme","PCR"]', '{}',
  userSarah, userSarah, daysAgo(20), daysAgo(15)
);

// 12. dNTP Mix
insertItem.run(
  itemDNTPs, 'dNTP Mix, 10mM each', null, 'N0447S', 'New England Biolabs', 'NEB',
  catReagents, catNucleotides, '10mM each dATP, dCTP, dGTP, dTTP', null,
  0.8, 'mL', 0.2, 5,
  locFreezer20, 'A2', 'tube', '0.8mL',
  'NEB10445', 'DN2024-01', daysAgo(20), daysAgo(15), daysFromNow(180), 365,
  'team', teamAcme,
  -22, -18, 'Store at -20C, avoid repeated freeze-thaw', 'liquid',
  null, null, null,
  '[]', null, '[]',
  null, null, null, null,
  null, 0, 0, 0, 0, null, 0, 0,
  '[]',
  null, null, null, null,
  'active', '["nucleotide","PCR"]', '{}',
  userSarah, userSarah, daysAgo(20), daysAgo(15)
);

// 13. EcoRI Restriction Enzyme
insertItem.run(
  itemRestrictionEnzyme, 'EcoRI Restriction Enzyme', null, 'R0101S', 'New England Biolabs', 'NEB',
  catReagents, catEnzymes, 'EcoRI, 20,000 units/mL', 'Include BSA in reaction buffer',
  10000, 'units', 1000, 50000,
  locFreezer20, 'B1', 'vial', '10,000U',
  'NEB10330', 'E2024-02', daysAgo(15), null, daysFromNow(365), 730,
  'common', null,
  -22, -18, 'Store at -20C', 'liquid',
  null, null, null,
  '[]', null, '[]',
  null, null, null, null,
  null, 0, 0, 0, 0, null, 0, 0,
  '[]',
  null, null, null, null,
  'active', '["enzyme","cloning"]', '{}',
  userDrChen, userDrChen, daysAgo(15), daysAgo(15)
);

// 14. Nitrile Gloves
insertItem.run(
  itemNitrileGloves, 'Nitrile Gloves, Medium', null, '19-130-1597B', 'Fisher Scientific', 'Kimberly-Clark',
  catConsumables, catPPE, 'Powder-free nitrile exam gloves, medium', null,
  150, 'pairs', 50, 500,
  locShelfA, null, 'box', '100/box',
  null, null, daysAgo(14), null, daysFromNow(1095), null,
  'common', null,
  null, null, 'Room temperature', null,
  null, null, null,
  '[]', null, '[]',
  null, null, null, null,
  null, 0, 0, 0, 0, null, 0, 0,
  '[]',
  null, null, null, null,
  'active', '["PPE","disposable"]', '{}',
  userAdmin, userAdmin, daysAgo(14), daysAgo(14)
);

// 15. Pipette Tips 200uL
insertItem.run(
  itemPipetteTips, 'Pipette Tips 200uL', null, '02-707-416', 'Fisher Scientific', 'Fisherbrand',
  catConsumables, catPlasticware, 'Universal fit pipette tips, 200uL, sterile', null,
  480, 'each', 200, 2000,
  locShelfA, null, 'box', '96/rack',
  null, null, daysAgo(7), null, null, null,
  'common', null,
  null, null, 'Room temperature', null,
  null, null, null,
  '[]', null, '[]',
  null, null, null, null,
  null, 0, 0, 0, 0, null, 0, 0,
  '[]',
  null, null, null, null,
  'active', '["consumable","pipetting"]', '{}',
  userAdmin, userAdmin, daysAgo(7), daysAgo(7)
);

// 16. Microcentrifuge Tubes 1.5mL
insertItem.run(
  itemMicrotubes, 'Microcentrifuge Tubes 1.5mL', null, '05-408-129', 'Fisher Scientific', 'Fisherbrand',
  catConsumables, catPlasticware, '1.5mL snap-cap microcentrifuge tubes', null,
  350, 'each', 100, 1000,
  locShelfA, null, 'bag', '500/bag',
  null, null, daysAgo(10), null, null, null,
  'common', null,
  null, null, 'Room temperature', null,
  null, null, null,
  '[]', null, '[]',
  null, null, null, null,
  null, 0, 0, 0, 0, null, 0, 0,
  '[]',
  null, null, null, null,
  'active', '["consumable","plasticware"]', '{}',
  userAdmin, userAdmin, daysAgo(10), daysAgo(10)
);

// 17. HeLa Cell Line
insertItem.run(
  itemHeLaCells, 'HeLa Cell Line', null, 'CCL-2', 'ATCC', 'ATCC',
  catBiological, catCellLines, 'HeLa cervical adenocarcinoma cells, passage 23', 'BSL-2. Mycoplasma tested negative.',
  3, 'vials', 1, 10,
  locFreezer80, 'C1', 'vial', '1mL cryovial',
  'ATCC-70042', 'HL2024-01', daysAgo(60), null, null, null,
  'team', teamAcme,
  -82, -78, 'Store in liquid nitrogen or -80C', null,
  null, null, null,
  '[]', null, '[]',
  null, null, null, null,
  null, 0, 0, 0, 0, null, 0, 0,
  '[]',
  null, null, null, null,
  'active', '["cell-line","BSL-2"]', '{}',
  userDrChen, userDrChen, daysAgo(60), daysAgo(60)
);

// 18. BL21 Competent Cells
insertItem.run(
  itemBL21Cells, 'BL21(DE3) Competent E. coli', null, 'C2527I', 'New England Biolabs', 'NEB',
  catBiological, catCompetentCells, 'BL21(DE3) chemically competent cells for protein expression', null,
  10, 'vials', 2, 20,
  locFreezer80, 'C2', 'vial', '50uL/vial',
  'NEB10887', 'BL2024-01', daysAgo(25), null, daysFromNow(365), null,
  'common', null,
  -82, -78, 'Store at -80C, do not freeze-thaw', null,
  null, null, null,
  '[]', null, '[]',
  null, null, null, null,
  null, 0, 0, 0, 0, null, 0, 0,
  '[]',
  null, null, null, null,
  'active', '["competent-cells","expression"]', '{}',
  userSarah, userSarah, daysAgo(25), daysAgo(25)
);

// 19. Agarose
insertItem.run(
  itemAgarose, 'Agarose, Molecular Biology Grade', null, 'A9539', 'Sigma-Aldrich', 'MilliporeSigma',
  catReagents, null, 'Low-EEO agarose for gel electrophoresis', null,
  85, 'g', 25, 500,
  locShelfB, null, 'bottle', '100g',
  'MKCC9923', 'AG2024-01', daysAgo(30), daysAgo(28), daysFromNow(730), null,
  'common', null,
  15, 30, 'Room temperature, keep dry', 'solid',
  null, null, null,
  '[]', null, '[]',
  null, null, null, null,
  null, 0, 0, 0, 0, null, 0, 0,
  '[]',
  null, null, null, null,
  'active', '["electrophoresis","molecular-biology"]', '{}',
  userSarah, userSarah, daysAgo(30), daysAgo(28)
);

// 20. PBS Buffer
insertItem.run(
  itemPBSBuffer, '10X PBS Buffer', null, 'AM9624', 'Thermo Fisher', 'Invitrogen',
  catReagents, null, 'Phosphate-buffered saline, 10X concentrate', null,
  800, 'mL', 200, 2000,
  locShelfB, null, 'bottle', '1L',
  'TFS44521', 'PBS2024-01', daysAgo(25), daysAgo(20), daysFromNow(545), null,
  'common', null,
  15, 30, 'Room temperature', 'liquid',
  null, null, null,
  '[]', null, '[]',
  null, null, null, null,
  null, 0, 0, 0, 0, null, 0, 0,
  '[]',
  null, null, null, null,
  'active', '["buffer","cell-culture"]', '{}',
  userDrChen, userDrChen, daysAgo(25), daysAgo(20)
);
console.log('  Items: 20');

// ── Spend Codes ─────────────────────────────────

db.prepare(`
  INSERT INTO spend_codes (id, code, type, description, persistent, budget_amount, spent_amount, is_active, created_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)
`).run(spendNIH, 'NIH-R01-12345', 'grant', 'NIH Grant R01-12345: Protein Engineering for Therapeutic Applications', 1, 150000, 23450.75, daysAgo(180));

db.prepare(`
  INSERT INTO spend_codes (id, code, type, description, persistent, budget_amount, spent_amount, is_active, created_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)
`).run(spendInternal, 'INT-OPS-2024', 'fund', 'Internal Operations Fund - FY2024', 1, 50000, 8320.50, daysAgo(180));
console.log('  Spend codes: 2');

// ── Orders ──────────────────────────────────────

const insertOrder = db.prepare(`
  INSERT INTO orders (id, item_id, item_name, requested_by, quantity, unit,
    vendor, catalog_number, unit_price, total_price,
    spend_code_id, status, tracking_number, estimated_delivery, actual_delivery,
    notes, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

// Order 1: Received
insertOrder.run(
  order1, itemEthanol, 'Ethanol, 200 Proof', userSarah, 2.5, 'L',
  'Sigma-Aldrich', 'E7023', 85.00, 85.00,
  spendNIH, 'received', 'FDX-789456123', daysAgo(65), daysAgo(60),
  'Routine restock', daysAgo(70), daysAgo(60)
);

// Order 2: Shipped
insertOrder.run(
  order2, null, 'T4 DNA Ligase', userDrChen, 1, 'vial',
  'New England Biolabs', 'M0202S', 67.00, 67.00,
  spendNIH, 'shipped', 'UPS-1Z999AA10123456784', daysFromNow(2), null,
  'Needed for cloning project', daysAgo(5), daysAgo(3)
);

// Order 3: Requested
insertOrder.run(
  order3, null, 'HEPES Buffer Solution', userJamal, 6, 'bottles',
  'Fisher Scientific', 'BP299-100', 42.50, 255.00,
  spendInternal, 'requested', null, null, null,
  'For cell culture media prep', daysAgo(1), daysAgo(1)
);

// Order 4: Approved
insertOrder.run(
  order4, null, 'Ampicillin Sodium Salt', userMarcus, 1, 'bottle',
  'Sigma-Aldrich', 'A0166', 55.00, 55.00,
  spendNIH, 'approved', null, daysFromNow(7), null,
  null, daysAgo(3), daysAgo(2)
);

// Order 5: Backordered
insertOrder.run(
  order5, null, 'Fetal Bovine Serum', userSarah, 1, 'bottle',
  'Gibco', '26140079', 450.00, 450.00,
  spendNIH, 'backordered', null, daysFromNow(21), null,
  'Qualified FBS for HeLa culture', daysAgo(10), daysAgo(7)
);
console.log('  Orders: 5');

// ── Audit Log ───────────────────────────────────

const insertAudit = db.prepare(`
  INSERT INTO audit_log (id, entity_type, entity_id, action, field_name, old_value, new_value, reason, user_id, user_name, signature_hash, timestamp)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const audit1Id = id();
const audit1Ts = daysAgo(60);
const audit1Sig = signatureHash(`${audit1Id}|item|${itemEthanol}|create||Ethanol, 200 Proof||${userDrChen}|Dr. Wei Chen|${audit1Ts}`);
insertAudit.run(audit1Id, 'item', itemEthanol, 'create', null, null, 'Ethanol, 200 Proof', null, userDrChen, 'Dr. Wei Chen', audit1Sig, audit1Ts);

const audit2Id = id();
const audit2Ts = daysAgo(45);
const audit2Sig = signatureHash(`${audit2Id}|item|${itemEthanol}|update|date_opened||${daysAgo(45)}||${userDrChen}|Dr. Wei Chen|${audit2Ts}`);
insertAudit.run(audit2Id, 'item', itemEthanol, 'update', 'date_opened', null, daysAgo(45), 'First use for extraction protocol', userDrChen, 'Dr. Wei Chen', audit2Sig, audit2Ts);

const audit3Id = id();
const audit3Ts = daysAgo(1);
const audit3Sig = signatureHash(`${audit3Id}|order|${order3}|create||HEPES Buffer Solution||${userJamal}|Jamal Osei|${audit3Ts}`);
insertAudit.run(audit3Id, 'order', order3, 'create', null, null, 'HEPES Buffer Solution', null, userJamal, 'Jamal Osei', audit3Sig, audit3Ts);
console.log('  Audit entries: 3');

// ── Done ────────────────────────────────────────

// Rebuild FTS index
db.exec("INSERT INTO items_fts(items_fts) VALUES('rebuild')");

db.close();
console.log('\nSeed complete. Database ready at:', DB_PATH);
