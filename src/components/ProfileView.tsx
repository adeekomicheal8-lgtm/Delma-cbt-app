import React, { useMemo, useState } from 'react';
import { Award, Check, Edit3, Eye, Flame, School, User } from 'lucide-react';
import { useApp, getLevelInfo } from '../context/AppContext';
import { ACHIEVEMENTS } from '../data/mockCommunity';
import { PerformanceBarChart } from './Charts';

const AVATAR_OPTIONS = [
  '/src/assets/images/avatar_student_default_1795775364374.jpg',
  '/src/assets/images/avatar_scholar_girl_1795775366441.jpg',
];

export const ProfileView: React.FC = () => {
  const { currentUser, userAttempts, subjects, updateProfile, navigate } = useApp();
  const [editing, setEditing] = useState(false);

  const [fullName, setFullName] = useState(currentUser?.fullName || '');
  const [username, setUsername] = useState(currentUser?.username || '');
  const [grade, setGrade] = useState(currentUser?.grade || 'SS 3');
  const [schoolName, setSchoolName] = useState(currentUser?.schoolName || '');
  const [avatarUrl, setAvatarUrl] = useState(currentUser?.avatarUrl || AVATAR_OPTIONS[0]);

  const subjectStats = useMemo(() => {
    const map: Record<string, { totalScore: number; count: number; name: string }> = {};
    userAttempts.forEach((a) => {
      const subjName =
        a.subjectId === 'all'
          ? 'All Subjects Mock'
          : subjects.find((s) => s.id === a.subjectId)?.name || a.subjectName;
      if (!map[a.subjectId]) map[a.subjectId] = { totalScore: 0, count: 0, name: subjName };
      map[a.subjectId].totalScore += a.scorePercentage;
      map[a.subjectId].count += 1;
    });
    return Object.values(map).map((item) => ({
      label: `${item.name} (${item.count} ${item.count === 1 ? 'exam' : 'exams'})`,
      value: Math.round(item.totalScore / item.count),
      max: 100,
      colorClass: 'bg-blue-600',
    }));
  }, [subjects, userAttempts]);

  if (!currentUser) return null;

  const levelInfo = getLevelInfo(currentUser.xp);
  const avgScore =
    userAttempts.length > 0
      ? Math.round(userAttempts.reduce((s, a) => s + a.scorePercentage, 0) / userAttempts.length)
      : 0;
  const bestScore =
    userAttempts.length > 0 ? Math.max(...userAttempts.map((a) => a.scorePercentage)) : 0;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      fullName: fullName.trim() || currentUser.fullName,
      username: username.trim().toLowerCase().replace(/\s+/g, '_') || currentUser.username,
      grade,
      schoolName: schoolName.trim() || undefined,
      avatarUrl,
    });
    setEditing(false);
  };

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-6 sm:p-8">
        {!editing ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <img
                src={currentUser.avatarUrl}
                alt={currentUser.fullName}
                referrerPolicy="no-referrer"
                className="w-20 h-20 rounded-full object-cover border-2 border-blue-600/30 shrink-0"
              />
              <div className="space-y-1">
                <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white">
                  {currentUser.fullName}
                </h1>
                <div className="text-sm text-slate-500 dark:text-slate-400">
                  @{currentUser.username} · {currentUser.grade}
                  {currentUser.schoolName ? ` · ${currentUser.schoolName}` : ''}
                </div>
                <div className="text-xs font-medium text-blue-700 dark:text-blue-400 pt-1">
                  Level {levelInfo.level} {levelInfo.title} ·{' '}
                  <span className="font-mono tabular-nums">{currentUser.xp} XP</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 self-start sm:self-center">
              <button
                type="button"
                onClick={() => {
                  setFullName(currentUser.fullName);
                  setUsername(currentUser.username);
                  setGrade(currentUser.grade);
                  setSchoolName(currentUser.schoolName || '');
                  setAvatarUrl(currentUser.avatarUrl);
                  setEditing(true);
                }}
                className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-2 cursor-pointer"
              >
                <Edit3 className="w-4 h-4" />
                <span>Edit Profile</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('settings')}
                className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold cursor-pointer"
              >
                Settings
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-4 max-w-2xl">
            <h2 className="text-lg font-display font-bold text-slate-900 dark:text-white">
              Edit Student Profile
            </h2>
            <div className="flex items-center gap-4">
              {AVATAR_OPTIONS.map((url, idx) => (
                <button
                  key={url}
                  type="button"
                  onClick={() => setAvatarUrl(url)}
                  className={`rounded-full p-0.5 border-2 cursor-pointer ${
                    avatarUrl === url ? 'border-blue-600' : 'border-transparent opacity-70'
                  }`}
                >
                  <img
                    src={url}
                    alt={`Avatar option ${idx + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-14 h-14 rounded-full object-cover"
                  />
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1324] text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Username
                </label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1324] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Class / Grade
                </label>
                <select
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1324] text-sm"
                >
                  <option value="JSS 3">JSS 3</option>
                  <option value="SS 1">SS 1</option>
                  <option value="SS 2">SS 2</option>
                  <option value="SS 3">SS 3</option>
                  <option value="JAMB Candidate">JAMB Candidate</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  School Name (Optional)
                </label>
                <div className="relative">
                  <School className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={schoolName}
                    onChange={(e) => setSchoolName(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1324] text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Save Changes</span>
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Personal Stats */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">Exams Completed</div>
          <div className="text-2xl font-display font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1.5">
            {userAttempts.length}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">Average Score</div>
          <div className="text-2xl font-display font-bold font-mono tabular-nums text-blue-700 dark:text-blue-400 mt-1.5">
            {avgScore}%
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">Highest Score</div>
          <div className="text-2xl font-display font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400 mt-1.5">
            {bestScore}%
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">Study Streak</div>
          <div className="text-2xl font-display font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1.5 inline-flex items-center gap-1.5">
            <span>{currentUser.streakDays}d</span>
            <Flame className="w-5 h-5 text-amber-500" />
          </div>
        </div>
      </section>

      {/* Subjects Studied & Achievements */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-6 space-y-4">
          <h2 className="text-base font-display font-bold text-slate-900 dark:text-white">
            Subjects Studied (Average Mastery)
          </h2>
          {subjectStats.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Complete exams in different subjects to see your subject-by-subject breakdown.
            </p>
          ) : (
            <PerformanceBarChart items={subjectStats} />
          )}
        </section>

        <section className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-6 space-y-4">
          <h2 className="text-base font-display font-bold text-slate-900 dark:text-white inline-flex items-center gap-2">
            <Award className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span>Earned Achievements ({currentUser.unlockedAchievementIds.length}/{ACHIEVEMENTS.length})</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {ACHIEVEMENTS.map((ach) => {
              const unlocked = currentUser.unlockedAchievementIds.includes(ach.id);
              return (
                <div
                  key={ach.id}
                  className={`p-3.5 rounded-xl border ${
                    unlocked
                      ? 'border-blue-200 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-950/25'
                      : 'border-slate-200 dark:border-slate-800 opacity-60'
                  }`}
                >
                  <div className="text-xs font-semibold text-slate-900 dark:text-white">{ach.title}</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{ach.description}</div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Full Exam History */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <h2 className="text-base font-display font-bold text-slate-900 dark:text-white">
            Examination History
          </h2>
        </div>
        {userAttempts.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">No exams taken yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-[#0B1324]">
                  <th className="py-3 px-5">Subject</th>
                  <th className="py-3 px-5">Category</th>
                  <th className="py-3 px-5 text-right">Score</th>
                  <th className="py-3 px-5 text-right">Grade</th>
                  <th className="py-3 px-5 text-right">Date</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {userAttempts.map((att) => (
                  <tr key={att.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                    <td className="py-3 px-5 font-medium text-slate-900 dark:text-white">{att.subjectName}</td>
                    <td className="py-3 px-5 text-slate-600 dark:text-slate-300">{att.category}</td>
                    <td className="py-3 px-5 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                      {att.correctCount}/{att.totalQuestions} ({att.scorePercentage}%)
                    </td>
                    <td className="py-3 px-5 text-right font-mono tabular-nums font-bold text-blue-700 dark:text-blue-400">
                      {att.grade}
                    </td>
                    <td className="py-3 px-5 text-right text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                      {new Date(att.completedAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-5 text-right">
                      <button
                        type="button"
                        onClick={() => navigate('answer-review', { attemptId: att.id })}
                        className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Review</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
