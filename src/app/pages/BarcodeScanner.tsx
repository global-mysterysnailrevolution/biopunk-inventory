import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router';
import {
  Camera,
  CameraOff,
  RotateCcw,
  Search,
  CheckCircle,
  AlertCircle,
  Plus,
  FlipHorizontal,
  X,
} from 'lucide-react';

// ── Mock inventory for demo matching ─────────
const mockInventory = [
  { id: 'ITM-001', name: 'Ethanol (200 proof)', cas_number: '64-17-5', catalog_number: 'E7023', location: 'Flammable Cabinet A', status: 'active' },
  { id: 'ITM-002', name: 'Acetone (ACS Grade)', cas_number: '67-64-1', catalog_number: 'A0345', location: 'Flammable Cabinet A', status: 'active' },
  { id: 'ITM-003', name: 'Sodium Hydroxide (5M)', cas_number: '1310-73-2', catalog_number: 'S5881', location: 'Corrosives Shelf B2', status: 'active' },
  { id: 'ITM-004', name: 'Hydrochloric Acid (37%)', cas_number: '7647-01-0', catalog_number: 'H1758', location: 'Acid Cabinet C', status: 'active' },
  { id: 'ITM-005', name: 'DMSO (ACS Grade)', cas_number: '67-68-5', catalog_number: 'D8418', location: 'General Shelf D1', status: 'active' },
  { id: 'ITM-006', name: 'T4 DNA Ligase', cas_number: null, catalog_number: 'M0202', location: 'Freezer -20C #2', status: 'active' },
];

// ── Types ─────────────────────────────────────

type ScanState = 'idle' | 'scanning' | 'result' | 'no-match';

interface MatchedItem {
  id: string;
  name: string;
  cas_number: string | null;
  catalog_number: string | null;
  location: string;
  status: string;
}

// ── CAS number pattern ─────────────────────────
const CAS_RE = /^\d{2,7}-\d{2}-\d$/;
const ITEM_ID_RE = /^ITM-\d{3,}$/i;

function matchScan(value: string): MatchedItem[] {
  const v = value.trim();
  if (ITEM_ID_RE.test(v)) {
    return mockInventory.filter((i) => i.id.toLowerCase() === v.toLowerCase());
  }
  if (CAS_RE.test(v)) {
    return mockInventory.filter((i) => i.cas_number === v);
  }
  // catalog number or generic string match
  return mockInventory.filter(
    (i) =>
      i.catalog_number?.toLowerCase() === v.toLowerCase() ||
      i.name.toLowerCase().includes(v.toLowerCase()),
  );
}

// ── Scanner component using html5-qrcode ──────

interface ScannerProps {
  facingMode: 'environment' | 'user';
  onSuccess: (text: string) => void;
  onError?: (err: string) => void;
}

function Html5QrScanner({ facingMode, onSuccess, onError }: ScannerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const scannerRef = useRef<any>(null);
  const lastResultRef = useRef<string>('');

  useEffect(() => {
    let mounted = true;

    async function startScanner() {
      try {
        // Dynamic import to avoid SSR issues and match html5-qrcode API
        const { Html5Qrcode } = await import('html5-qrcode');
        if (!mounted || !containerRef.current) return;

        const id = 'biopunk-qr-reader';
        containerRef.current.id = id;

        const scanner = new Html5Qrcode(id);
        scannerRef.current = scanner;

        await scanner.start(
          { facingMode },
          {
            fps: 10,
            qrbox: { width: 250, height: 180 },
            aspectRatio: 1.5,
            supportedScanTypes: [],
          },
          (decodedText: string) => {
            if (decodedText !== lastResultRef.current) {
              lastResultRef.current = decodedText;
              onSuccess(decodedText);
            }
          },
          () => {
            // scan in progress — ignore per-frame errors
          },
        );
      } catch (err) {
        if (mounted) {
          onError?.(`Camera error: ${err instanceof Error ? err.message : String(err)}`);
        }
      }
    }

    startScanner();

    return () => {
      mounted = false;
      if (scannerRef.current) {
        scannerRef.current.stop().catch(() => {});
        scannerRef.current = null;
      }
    };
    // We intentionally only re-run when facingMode changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [facingMode]);

  return (
    <div
      ref={containerRef}
      style={{ width: '100%', minHeight: '300px' }}
    />
  );
}

// ── Result card ───────────────────────────────

function ResultCard({ item }: { item: MatchedItem }) {
  const navigate = useNavigate();
  return (
    <div
      className="glass p-4 flex items-center gap-4 cursor-pointer"
      onClick={() => navigate(`/inventory/${item.id}`)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && navigate(`/inventory/${item.id}`)}
      style={{ transition: 'transform 0.15s' }}
    >
      <div
        className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
        style={{ background: '#E8F5EC' }}
      >
        <CheckCircle size={20} style={{ color: '#2D7A4F' }} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold" style={{ color: '#1A2E23' }}>
          {item.name}
        </p>
        <p className="text-xs mt-0.5" style={{ color: '#8A9B90' }}>
          {item.id}
          {item.cas_number ? ` · CAS ${item.cas_number}` : ''}
          {item.catalog_number ? ` · Cat# ${item.catalog_number}` : ''}
        </p>
        <p className="text-xs mt-0.5" style={{ color: '#5A6E62' }}>
          {item.location}
        </p>
      </div>
      <span
        className="px-2 py-0.5 rounded-full text-xs font-medium flex-shrink-0"
        style={{
          background: item.status === 'active' ? 'rgba(74,222,128,0.15)' : 'rgba(248,113,113,0.15)',
          color: item.status === 'active' ? '#16A34A' : '#DC2626',
        }}
      >
        {item.status}
      </span>
    </div>
  );
}

// ── Page ──────────────────────────────────────

export function BarcodeScanner() {
  const navigate = useNavigate();
  const [scanState, setScanState] = useState<ScanState>('idle');
  const [cameraActive, setCameraActive] = useState(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [scannedValue, setScannedValue] = useState('');
  const [matches, setMatches] = useState<MatchedItem[]>([]);
  const [manualInput, setManualInput] = useState('');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [scanKey, setScanKey] = useState(0); // remount scanner on flip/reset

  const handleScanResult = useCallback((raw: string) => {
    setScannedValue(raw);
    const found = matchScan(raw);

    // If it's a direct item ID, navigate immediately
    if (ITEM_ID_RE.test(raw.trim()) && found.length === 1) {
      navigate(`/inventory/${found[0].id}`);
      return;
    }

    if (found.length > 0) {
      setMatches(found);
      setScanState('result');
    } else {
      setMatches([]);
      setScanState('no-match');
    }
    setCameraActive(false);
  }, [navigate]);

  function handleManualSearch() {
    if (!manualInput.trim()) return;
    handleScanResult(manualInput.trim());
  }

  function handleReset() {
    setScanState('idle');
    setScannedValue('');
    setMatches([]);
    setManualInput('');
    setCameraError(null);
  }

  function handleStartCamera() {
    setCameraError(null);
    setCameraActive(true);
    setScanState('scanning');
  }

  function handleFlipCamera() {
    setFacingMode((m) => (m === 'environment' ? 'user' : 'environment'));
    setScanKey((k) => k + 1);
  }

  function handleStopCamera() {
    setCameraActive(false);
    setScanState('idle');
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold" style={{ color: '#1A2E23' }}>Barcode Scanner</h1>
        <p className="text-sm mt-1" style={{ color: '#5A6E62' }}>
          Scan QR codes, Code128, Code39, EAN-13, or UPC-A barcodes
        </p>
      </div>

      {/* Camera feed card */}
      <div className="glass overflow-hidden">
        {/* Camera toolbar */}
        <div
          className="flex items-center justify-between px-4 py-3"
          style={{ borderBottom: '1px solid rgba(0,40,20,0.08)' }}
        >
          <span className="text-sm font-medium" style={{ color: '#5A6E62' }}>
            Camera Feed
          </span>
          <div className="flex items-center gap-2">
            {cameraActive && (
              <>
                <button
                  className="btn-glass px-3 py-1.5 text-xs flex items-center gap-1.5"
                  onClick={handleFlipCamera}
                  title="Flip camera"
                >
                  <FlipHorizontal size={14} />
                  Flip
                </button>
                <button
                  className="btn-glass px-3 py-1.5 text-xs flex items-center gap-1.5"
                  onClick={handleStopCamera}
                  style={{ color: '#DC2626' }}
                >
                  <X size={14} />
                  Stop
                </button>
              </>
            )}
            {!cameraActive && (
              <button
                className="btn-brass px-3 py-1.5 text-xs flex items-center gap-1.5"
                onClick={handleStartCamera}
              >
                <Camera size={14} />
                Start Camera
              </button>
            )}
          </div>
        </div>

        {/* Camera view */}
        <div
          style={{
            background: '#050810',
            minHeight: '320px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
          }}
        >
          {cameraActive && scanState === 'scanning' && (
            <Html5QrScanner
              key={`scanner-${scanKey}-${facingMode}`}
              facingMode={facingMode}
              onSuccess={handleScanResult}
              onError={(err) => {
                setCameraError(err);
                setCameraActive(false);
                setScanState('idle');
              }}
            />
          )}

          {!cameraActive && (
            <div className="text-center p-8">
              {cameraError ? (
                <>
                  <CameraOff size={40} style={{ color: '#DC2626', margin: '0 auto 12px' }} />
                  <p className="text-sm" style={{ color: '#DC2626' }}>{cameraError}</p>
                  <p className="text-xs mt-2" style={{ color: '#8A9B90' }}>
                    Use manual entry below
                  </p>
                </>
              ) : (
                <>
                  <Camera size={40} style={{ color: '#8A9B90', margin: '0 auto 12px' }} />
                  <p className="text-sm" style={{ color: '#8A9B90' }}>
                    Click "Start Camera" to begin scanning
                  </p>
                </>
              )}
            </div>
          )}
        </div>

        {/* Scanning indicator */}
        {cameraActive && (
          <div
            className="px-4 py-2 flex items-center gap-2"
            style={{ borderTop: '1px solid rgba(0,40,20,0.08)' }}
          >
            <span
              className="w-2 h-2 rounded-full animate-pulse"
              style={{ background: '#16A34A' }}
            />
            <span className="text-xs" style={{ color: '#16A34A' }}>
              Scanning — aim at barcode
            </span>
          </div>
        )}
      </div>

      {/* Manual entry fallback */}
      <div className="glass p-4">
        <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: '#5A6E62' }}>
          Manual Entry
        </p>
        <div className="flex gap-2">
          <input
            type="text"
            value={manualInput}
            onChange={(e) => setManualInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleManualSearch()}
            placeholder="CAS number, catalog #, item ID, or name..."
            className="flex-1 px-3 py-2 rounded-lg text-sm"
            style={{
              background: 'rgba(255,255,255,0.70)',
              border: '1px solid rgba(0,40,20,0.10)',
              color: '#1A2E23',
              outline: 'none',
            }}
          />
          <button
            className="btn-brass px-4 py-2 text-sm flex items-center gap-2"
            onClick={handleManualSearch}
          >
            <Search size={14} />
            Search
          </button>
        </div>
      </div>

      {/* Results panel */}
      {(scanState === 'result' || scanState === 'no-match') && (
        <div className="glass p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {scanState === 'result' ? (
                <CheckCircle size={16} style={{ color: '#16A34A' }} />
              ) : (
                <AlertCircle size={16} style={{ color: '#CA8A04' }} />
              )}
              <span className="text-sm font-semibold" style={{ color: '#1A2E23' }}>
                {scanState === 'result'
                  ? `${matches.length} match${matches.length !== 1 ? 'es' : ''} found`
                  : 'No match found'}
              </span>
            </div>
            <button
              className="btn-glass px-3 py-1.5 text-xs flex items-center gap-1.5"
              onClick={handleReset}
            >
              <RotateCcw size={12} />
              Scan Another
            </button>
          </div>

          {scannedValue && (
            <p className="text-xs font-mono px-2 py-1 rounded" style={{
              background: 'rgba(255,255,255,0.70)',
              color: '#5A6E62',
            }}>
              Scanned: {scannedValue}
            </p>
          )}

          {scanState === 'result' && (
            <div className="space-y-2">
              {matches.map((item) => (
                <ResultCard key={item.id} item={item} />
              ))}
            </div>
          )}

          {scanState === 'no-match' && (
            <div
              className="rounded-lg p-4 flex items-center gap-4"
              style={{ background: 'rgba(251,191,36,0.08)', border: '1px solid rgba(251,191,36,0.2)' }}
            >
              <AlertCircle size={20} style={{ color: '#CA8A04', flexShrink: 0 }} />
              <div className="flex-1">
                <p className="text-sm" style={{ color: '#1A2E23' }}>
                  No inventory item matched "{scannedValue}"
                </p>
                <p className="text-xs mt-1" style={{ color: '#8A9B90' }}>
                  Would you like to create a new item with this value pre-filled?
                </p>
              </div>
              <button
                className="btn-brass px-3 py-1.5 text-xs flex items-center gap-1.5 flex-shrink-0"
                onClick={() => navigate(`/inventory/add?prefill=${encodeURIComponent(scannedValue)}`)}
              >
                <Plus size={12} />
                New Item
              </button>
            </div>
          )}
        </div>
      )}

      {/* Format guide */}
      <div className="glass p-4">
        <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: '#5A6E62' }}>
          Supported Formats
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {['QR Code', 'Code 128', 'Code 39', 'EAN-13', 'UPC-A', 'BioPunk ID'].map((fmt) => (
            <div
              key={fmt}
              className="text-xs px-3 py-2 rounded-lg text-center"
              style={{
                background: 'rgba(45,122,79,0.06)',
                border: '1px solid rgba(45,122,79,0.2)',
                color: '#2D7A4F',
              }}
            >
              {fmt}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
