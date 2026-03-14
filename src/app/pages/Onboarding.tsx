// ===================================================
// BioPunk IMS -- Onboarding Wizard (/onboard)
// ===================================================

import { useState } from 'react';
import { useNavigate } from 'react-router';
import { motion, AnimatePresence } from 'motion/react';
import {
  ChevronRight, ChevronLeft, Package, ShieldCheck,
  ShoppingCart, Users, Beaker, Check, LogIn,
} from 'lucide-react';
import { cn } from '@app/lib/utils';
import type { UserRole } from '@shared/types/inventory';

// -- Data -----------------------------------------

const ROLES: { id: UserRole; label: string; description: string; icon: React.ElementType }[] = [
  { id: 'admin', label: 'Admin', description: 'Full system access — manage users, configure settings, all compliance.', icon: ShieldCheck },
  { id: 'lab_manager', label: 'Lab Manager', description: 'Manage inventory, approve orders, generate compliance reports.', icon: Beaker },
  { id: 'team_lead', label: 'Team Lead', description: 'Manage team inventory, submit orders, view team analytics.', icon: Users },
  { id: 'researcher', label: 'Researcher', description: 'View and checkout items, submit purchase requests, log waste.', icon: Package },
];

const TEAMS = ['Mol Bio Team', 'Chem Team', 'Cell Bio Team', 'Bioinformatics', 'No team yet'];

const HIGHLIGHTS = [
  {
    icon: Package,
    title: 'Inventory',
    description: 'Track every chemical, reagent, and consumable with real-time quantities, expiry alerts, and location mapping.',
    color: '#2D7A4F',
  },
  {
    icon: ShieldCheck,
    title: 'Compliance',
    description: '22 regulatory frameworks — RCRA waste timers, DEA controlled substance logs, SDS library, and audit trail.',
    color: '#16A34A',
  },
  {
    icon: ShoppingCart,
    title: 'Procurement',
    description: 'Submit purchase requests, track orders through the pipeline, and analyze spend by vendor and grant code.',
    color: '#2563EB',
  },
];

// -- Step Indicator --------------------------------

function StepDots({ total, current }: { total: number; current: number }) {
  return (
    <div className="flex items-center gap-2 justify-center">
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className="rounded-full transition-all duration-300"
          style={{
            width: i === current ? 20 : 8,
            height: 8,
            background: i === current ? '#2D7A4F' : i < current ? 'rgba(45,122,79,0.4)' : 'rgba(0,40,20,0.10)',
          }}
        />
      ))}
    </div>
  );
}

// -- Page -----------------------------------------

export function Onboarding() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [selectedTeam, setSelectedTeam] = useState('');
  const [name, setName] = useState('');

  const TOTAL_STEPS = 5;

  const canNext = () => {
    if (step === 1) return !!selectedRole;
    if (step === 2) return selectedTeam.length > 0;
    return true;
  };

  const steps = [
    // Step 0: Welcome
    <motion.div
      key="welcome"
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -30 }}
      transition={{ duration: 0.22 }}
      className="text-center space-y-6 py-4"
    >
      <div
        className="w-20 h-20 rounded-full flex items-center justify-center mx-auto"
        style={{ background: '#E8F5EC', border: '2px solid rgba(45,122,79,0.3)' }}
      >
        <Beaker size={36} style={{ color: '#2D7A4F' }} />
      </div>
      <div>
        <h1 className="text-3xl font-bold mb-2" style={{ color: '#1A2E23' }}>BioPunk IMS</h1>
        <p className="text-lg" style={{ color: '#5A6E62' }}>
          Lab Inventory Management System
        </p>
      </div>
      <p className="text-sm max-w-sm mx-auto" style={{ color: '#8A9B90' }}>
        Track chemicals & reagents, stay compliant with 22 regulatory frameworks, and streamline lab procurement — all in one glass-and-brass interface.
      </p>
      <div className="space-y-1.5">
        <label className="text-xs uppercase tracking-wider font-medium block text-left" style={{ color: '#5A6E62' }}>
          Your Name
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g., Dr. Tanaka"
          className="w-full px-4 py-2.5 rounded-lg text-sm focus:outline-none transition-colors"
          style={{ color: '#1A2E23', background: 'rgba(255,255,255,0.70)', border: '1px solid rgba(0,40,20,0.10)' }}
        />
      </div>
    </motion.div>,

    // Step 1: Role
    <motion.div
      key="role"
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -30 }}
      transition={{ duration: 0.22 }}
      className="space-y-4"
    >
      <h2 className="text-xl font-bold text-center" style={{ color: '#1A2E23' }}>
        What's your role?
      </h2>
      <p className="text-sm text-center" style={{ color: '#5A6E62' }}>
        This sets your default permissions and dashboard view.
      </p>
      <div className="grid grid-cols-1 gap-2 mt-4">
        {ROLES.map(({ id, label, description, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setSelectedRole(id)}
            className={cn(
              'flex items-center gap-4 p-4 rounded-xl text-left transition-all border',
              selectedRole === id
                ? 'border-[#2D7A4F] bg-[rgba(45,122,79,0.08)]'
                : 'border-[rgba(0,40,20,0.10)] bg-[rgba(0,40,20,0.02)] hover:border-[rgba(0,40,20,0.18)]'
            )}
          >
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{
                background: selectedRole === id ? 'rgba(45,122,79,0.12)' : 'rgba(0,40,20,0.04)',
                color: selectedRole === id ? '#2D7A4F' : '#5A6E62',
              }}
            >
              <Icon size={18} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold" style={{ color: selectedRole === id ? '#2D7A4F' : '#1A2E23' }}>
                {label}
              </p>
              <p className="text-xs mt-0.5" style={{ color: '#8A9B90' }}>{description}</p>
            </div>
            {selectedRole === id && (
              <Check size={16} style={{ color: '#2D7A4F' }} className="flex-shrink-0" />
            )}
          </button>
        ))}
      </div>
    </motion.div>,

    // Step 2: Team
    <motion.div
      key="team"
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -30 }}
      transition={{ duration: 0.22 }}
      className="space-y-4"
    >
      <h2 className="text-xl font-bold text-center" style={{ color: '#1A2E23' }}>
        Your Team
      </h2>
      <p className="text-sm text-center" style={{ color: '#5A6E62' }}>
        Select your team to manage shared inventory and budgets.
      </p>
      <div className="grid grid-cols-1 gap-2 mt-4">
        {TEAMS.map((team) => (
          <button
            key={team}
            type="button"
            onClick={() => setSelectedTeam(team)}
            className={cn(
              'flex items-center justify-between px-4 py-3 rounded-xl text-sm transition-all border',
              selectedTeam === team
                ? 'border-[#2D7A4F] bg-[rgba(45,122,79,0.08)] font-medium'
                : 'border-[rgba(0,40,20,0.10)] bg-[rgba(0,40,20,0.02)] hover:border-[rgba(0,40,20,0.18)]'
            )}
            style={{ color: selectedTeam === team ? '#2D7A4F' : '#5A6E62' }}
          >
            <span>{team}</span>
            {selectedTeam === team && <Check size={14} style={{ color: '#2D7A4F' }} />}
          </button>
        ))}
      </div>
    </motion.div>,

    // Step 3: Tour
    <motion.div
      key="tour"
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -30 }}
      transition={{ duration: 0.22 }}
      className="space-y-4"
    >
      <h2 className="text-xl font-bold text-center" style={{ color: '#1A2E23' }}>
        Quick Tour
      </h2>
      <p className="text-sm text-center" style={{ color: '#5A6E62' }}>
        BioPunk IMS is your complete lab operations platform.
      </p>
      <div className="space-y-3 mt-2">
        {HIGHLIGHTS.map(({ icon: Icon, title, description, color }) => (
          <div key={title} className="flex items-start gap-4 glass p-4 rounded-xl">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ background: `${color}15`, color }}
            >
              <Icon size={18} />
            </div>
            <div>
              <p className="text-sm font-semibold" style={{ color: '#1A2E23' }}>{title}</p>
              <p className="text-xs mt-0.5" style={{ color: '#5A6E62' }}>{description}</p>
            </div>
          </div>
        ))}
      </div>
    </motion.div>,

    // Step 4: Done
    <motion.div
      key="done"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.28 }}
      className="text-center space-y-6 py-4"
    >
      <div
        className="w-20 h-20 rounded-full flex items-center justify-center mx-auto"
        style={{ background: 'rgba(74, 124, 89, 0.15)', border: '2px solid rgba(74, 124, 89, 0.3)' }}
      >
        <Check size={36} style={{ color: '#16A34A' }} />
      </div>
      <div>
        <h2 className="text-2xl font-bold" style={{ color: '#1A2E23' }}>
          You're all set{name ? `, ${name.split(' ')[0]}` : ''}!
        </h2>
        <p className="text-sm mt-2" style={{ color: '#5A6E62' }}>
          Welcome to BioPunk Lab. Your lab awaits.
        </p>
      </div>
      <div className="glass p-4 text-left space-y-2 text-sm">
        {[
          { label: 'Role', value: selectedRole ? selectedRole.replace('_', ' ') : '--' },
          { label: 'Team', value: selectedTeam || '--' },
        ].map(({ label, value }) => (
          <div key={label} className="flex items-center justify-between">
            <span style={{ color: '#8A9B90' }}>{label}</span>
            <span className="font-medium capitalize" style={{ color: '#1A2E23' }}>{value}</span>
          </div>
        ))}
      </div>
      <button
        onClick={() => navigate('/')}
        className="btn-brass flex items-center gap-2 px-8 py-3 text-base font-semibold mx-auto"
      >
        <LogIn size={18} /> Enter Lab
      </button>
    </motion.div>,
  ];

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: '#FAFBF8' }}>
      <div className="w-full max-w-lg">
        {/* Card */}
        <div className="glass p-8 space-y-6">
          {/* Step indicator */}
          <StepDots total={TOTAL_STEPS} current={step} />

          {/* Content */}
          <div className="min-h-[360px]">
            <AnimatePresence mode="wait">
              {steps[step]}
            </AnimatePresence>
          </div>

          {/* Navigation */}
          {step < TOTAL_STEPS - 1 && (
            <div className="flex items-center justify-between pt-2">
              <button
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                disabled={step === 0}
                className="btn-glass flex items-center gap-1.5 px-4 py-2 text-sm disabled:opacity-30"
              >
                <ChevronLeft size={15} /> Back
              </button>
              <button
                onClick={() => setStep((s) => Math.min(TOTAL_STEPS - 1, s + 1))}
                disabled={!canNext()}
                className="btn-brass flex items-center gap-1.5 px-4 py-2 text-sm disabled:opacity-40"
              >
                {step === TOTAL_STEPS - 2 ? 'Finish' : 'Next'} <ChevronRight size={15} />
              </button>
            </div>
          )}

          {/* Skip on early steps */}
          {step < TOTAL_STEPS - 1 && (
            <p className="text-center">
              <button
                onClick={() => navigate('/')}
                className="text-xs transition-colors"
                style={{ color: '#8A9B90' }}
              >
                Skip setup
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
