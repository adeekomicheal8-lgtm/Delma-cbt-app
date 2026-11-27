import React, { useState } from 'react';
import { Check, Download, Moon, RotateCcw, ShieldCheck, Sun } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const SettingsView: React.FC = () => {
  const {
    currentUser,
    theme,
    toggleTheme,
    updateProfile,
    userAttempts,
    switchRoleForDemo,
    resetDemoData,
    navigate,
  } = useApp();

  const [dailyGoal, setDailyGoal] = useState(currentUser?.dailyQuestionGoal ?? 20);
  const [targetScore, setTargetScore] = useState(currentUser?.targetAverageScore ?? 80);
  const [savedMsg, setSavedMsg] = useState(false);
  const [adminCode, setAdminCode] = useState('');
  const [adminError, setAdminError] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  if (!currentUser) return null;

  const handleSaveGoals = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      dailyQuestionGoal: Math.max(5, Math.min(200, Number(dailyGoal) || 20)),
      targetAverageScore: Math.max(40, Math.min(100, Number(targetScore) || 80)),
    });
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 2500);
  };

  const handleExport = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      profile: currentUser,
      examHistory: userAttempts,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ace-cbt-${currentUser.username}-backup.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleUnlockAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    setAdminError(null);
    if (adminCode.trim().toUpperCase() === 'ACE2026') {
      switchRoleForDemo('admin');
      setAdminCode('');
    } else {
      setAdminError('Invalid administrator passcode. Demo passcode: ACE2026');
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white">
          Preferences & Account Settings
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
          Customize your study targets, appearance theme, data backups, and role access.
        </p>
      </div>

      {/* Appearance */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-6 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-display font-bold text-slate-900 dark:text-white">
            Display Theme
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Switch between crisp daylight white and low-glare deep navy dark mode.
          </p>
        </div>
        <button
          type="button"
          onClick={toggleTheme}
          className="px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1324] text-sm font-medium text-slate-800 dark:text-slate-100 inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          <span>{theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}</span>
        </button>
      </section>

      {/* Study Goals */}
      <form
        onSubmit={handleSaveGoals}
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-6 space-y-4"
      >
        <h2 className="text-base font-display font-bold text-slate-900 dark:text-white">
          Personal Study Goals
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
              Daily Questions Target
            </label>
            <input
              type="number"
              min={5}
              max={200}
              value={dailyGoal}
              onChange={(e) => setDailyGoal(Number(e.target.value))}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1324] text-sm font-mono tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
              Target Average Score (%)
            </label>
            <input
              type="number"
              min={40}
              max={100}
              value={targetScore}
              onChange={(e) => setTargetScore(Number(e.target.value))}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1324] text-sm font-mono tabular-nums"
            />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold cursor-pointer"
          >
            Save Goals
          </button>
          {savedMsg && (
            <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1">
              <Check className="w-4 h-4" />
              Preferences saved
            </span>
          )}
        </div>
      </form>

      {/* Admin Access Switch */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-6 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-display font-bold text-slate-900 dark:text-white inline-flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span>Administrator Access</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Authorized administrators can manage subjects, question banks, student records, and school announcements.
            </p>
          </div>
          {currentUser.role === 'admin' && (
            <button
              type="button"
              onClick={() => navigate('admin')}
              className="px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-blue-600 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              Open Admin Panel
            </button>
          )}
        </div>

        {currentUser.role !== 'admin' ? (
          <form onSubmit={handleUnlockAdmin} className="flex flex-wrap items-center gap-3">
            <input
              type="password"
              value={adminCode}
              onChange={(e) => setAdminCode(e.target.value)}
              placeholder="Enter admin passcode (Demo: ACE2026)"
              className="flex-1 min-w-[220px] px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1324] text-sm"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              Authorize Admin
            </button>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => switchRoleForDemo('student')}
            className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            Return to Student View
          </button>
        )}
        {adminError && <p className="text-xs text-red-600 dark:text-red-400">{adminError}</p>}
      </section>

      {/* Data Backup & Reset */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-6 space-y-4">
        <h2 className="text-base font-display font-bold text-slate-900 dark:text-white">
          Study Data & Local Storage
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Your progress is saved persistently in local browser storage and structured cleanly for future cloud sync.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Export Study History (JSON)</span>
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="px-4 py-2 rounded-lg border border-red-200 dark:border-red-900/60 text-xs sm:text-sm font-medium text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 inline-flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset Demo Data</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={resetDemoData}
                className="px-3.5 py-2 rounded-lg bg-red-600 text-white text-xs font-semibold cursor-pointer"
              >
                Confirm Reset All
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
