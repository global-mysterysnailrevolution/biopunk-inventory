import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router';
import { AppShell } from './components/layout/AppShell';

const Dashboard = lazy(() => import('./pages/Dashboard').then(m => ({ default: m.Dashboard })));
const InventoryList = lazy(() => import('./pages/InventoryList').then(m => ({ default: m.InventoryList })));
const ItemDetail = lazy(() => import('./pages/ItemDetail').then(m => ({ default: m.ItemDetail })));
const AddItem = lazy(() => import('./pages/AddItem').then(m => ({ default: m.AddItem })));
const ImportWizard = lazy(() => import('./pages/ImportWizard').then(m => ({ default: m.ImportWizard })));
const ComplianceHub = lazy(() => import('./pages/ComplianceHub').then(m => ({ default: m.ComplianceHub })));
const LocationsPage = lazy(() => import('./pages/LocationsPage').then(m => ({ default: m.LocationsPage })));
const LocationDetail = lazy(() => import('./pages/LocationDetail').then(m => ({ default: m.LocationDetail })));
const LocationGridPage = lazy(() => import('./pages/LocationGridPage').then(m => ({ default: m.LocationGridPage })));
const FreezerGridPage = lazy(() => import('./pages/FreezerGridPage').then(m => ({ default: m.FreezerGridPage })));
const OrderDashboard = lazy(() => import('./pages/OrderDashboard').then(m => ({ default: m.OrderDashboard })));
const NewRequest = lazy(() => import('./pages/NewRequest').then(m => ({ default: m.NewRequest })));
const SpendAnalytics = lazy(() => import('./pages/SpendAnalytics').then(m => ({ default: m.SpendAnalytics })));
const WasteManagement = lazy(() => import('./pages/WasteManagement').then(m => ({ default: m.WasteManagement })));
const ControlledSubstances = lazy(() => import('./pages/ControlledSubstances').then(m => ({ default: m.ControlledSubstances })));
const AuditTrail = lazy(() => import('./pages/AuditTrail').then(m => ({ default: m.AuditTrail })));
const SDSLibrary = lazy(() => import('./pages/SDSLibrary').then(m => ({ default: m.SDSLibrary })));
const Settings = lazy(() => import('./pages/Settings').then(m => ({ default: m.Settings })));
const Onboarding = lazy(() => import('./pages/Onboarding').then(m => ({ default: m.Onboarding })));
const BarcodeScanner = lazy(() => import('./pages/BarcodeScanner').then(m => ({ default: m.BarcodeScanner })));
const LabelGenerator = lazy(() => import('./pages/LabelGenerator').then(m => ({ default: m.LabelGenerator })));
const ReportGenerator = lazy(() => import('./pages/ReportGenerator').then(m => ({ default: m.ReportGenerator })));
const ReportView = lazy(() => import('./pages/ReportView').then(m => ({ default: m.ReportView })));

function PageLoader() {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-[#2D7A4F] border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Onboarding — no shell */}
          <Route path="onboard" element={<Onboarding />} />

          {/* Main app shell */}
          <Route element={<AppShell />}>
            <Route index element={<Dashboard />} />

            {/* Inventory */}
            <Route path="inventory" element={<InventoryList />} />
            <Route path="inventory/add" element={<AddItem />} />
            <Route path="inventory/import" element={<ImportWizard />} />
            <Route path="inventory/scan" element={<BarcodeScanner />} />
            <Route path="inventory/labels" element={<LabelGenerator />} />
            <Route path="inventory/:id" element={<ItemDetail />} />

            {/* Locations */}
            <Route path="locations" element={<LocationsPage />} />
            <Route path="locations/:id" element={<LocationDetail />} />
            <Route path="locations/:id/grid" element={<FreezerGridPage />} />
            <Route path="locations/:id/grid-legacy" element={<LocationGridPage />} />

            {/* Procurement */}
            <Route path="procurement" element={<OrderDashboard />} />
            <Route path="procurement/request" element={<NewRequest />} />

            {/* Analytics */}
            <Route path="analytics" element={<SpendAnalytics />} />

            {/* Compliance */}
            <Route path="compliance" element={<ComplianceHub />} />
            <Route path="compliance/waste" element={<WasteManagement />} />
            <Route path="compliance/controlled" element={<ControlledSubstances />} />
            <Route path="compliance/audit" element={<AuditTrail />} />
            <Route path="compliance/sds" element={<SDSLibrary />} />
            <Route path="compliance/reports" element={<ReportGenerator />} />
            <Route path="compliance/reports/:type" element={<ReportView />} />

            {/* Settings */}
            <Route path="settings" element={<Settings />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
