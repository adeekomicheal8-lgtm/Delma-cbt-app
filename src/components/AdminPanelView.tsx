import React, { useMemo, useState } from 'react';
import {
  BookPlus,
  Edit2,
  Megaphone,
  Plus,
  Search,
  Settings,
  ShieldAlert,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Difficulty, ExamCategory, Question } from '../types';

type AdminTab = 'questions' | 'subjects' | 'students' | 'settings';

export const AdminPanelView: React.FC = () => {
  const {
    currentUser,
    subjects,
    questions,
    allUsers,
    attempts,
    announcements,
    globalSettings,
    addSubject,
    addQuestion,
    updateQuestion,
    deleteQuestion,
    bulkImportQuestions,
    updateStudentStatus,
    updateGlobalSettings,
    publishAnnouncement,
    deleteAnnouncement,
    navigate,
  } = useApp();

  const [tab, setTab] = useState<AdminTab>('questions');
  const [search, setSearch] = useState('');
  const [filterSubj, setFilterSubj] = useState('all');

  // Question Modal State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [qFormOpen, setQFormOpen] = useState(false);
  const [qText, setQText] = useState('');
  const [qSubject, setQSubject] = useState(subjects[0]?.id || 'mathematics');
  const [qTopic, setQTopic] = useState('');
  const [qDiff, setQDiff] = useState<Difficulty>('Medium');
  const [qType, setQType] = useState<ExamCategory>('School Mock');
  const [qYear, setQYear] = useState<number>(2025);
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [qCorrect, setQCorrect] = useState<0 | 1 | 2 | 3>(0);
  const [qExplanation, setQExplanation] = useState('');

  // Bulk Upload State
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkJson, setBulkJson] = useState('');
  const [bulkMessage, setBulkMessage] = useState<string | null>(null);

  // New Subject State
  const [sName, setSName] = useState('');
  const [sDesc, setSDesc] = useState('');
  const [sColor, setSColor] = useState('#2563EB');
  const [sTopics, setSTopics] = useState('');

  // Announcements & Global Settings
  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');
  const [annPriority, setAnnPriority] = useState<'normal' | 'important'>('normal');
  const [durationDefault, setDurationDefault] = useState(globalSettings.defaultDurationMinutes);
  const [passMark, setPassMark] = useState(globalSettings.passMarkPercentage);
  const [allowGuest, setAllowGuest] = useState(globalSettings.allowGuestMode);
  const [settingsSaved, setSettingsSaved] = useState(false);

  const filteredQuestions = useMemo(() => {
    const term = search.trim().toLowerCase();
    return questions.filter((q) => {
      if (filterSubj !== 'all' && q.subjectId !== filterSubj) return false;
      if (term && !q.questionText.toLowerCase().includes(term) && !q.topic.toLowerCase().includes(term)) {
        return false;
      }
      return true;
    });
  }, [filterSubj, questions, search]);

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="max-w-xl mx-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-8 text-center space-y-4">
        <ShieldAlert className="w-10 h-10 text-amber-600 mx-auto" />
        <h1 className="text-xl font-display font-bold text-slate-900 dark:text-white">
          Administrator Authorization Required
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Only authorized administrators can access question bank management and student analytics. Authorize in Settings or log in with an administrator account.
        </p>
        <button
          type="button"
          onClick={() => navigate('settings')}
          className="px-4 py-2 rounded-lg bg-blue-700 text-white text-sm font-semibold cursor-pointer"
        >
          Go to Settings
        </button>
      </div>
    );
  }

  const openCreateQuestion = () => {
    setEditingId(null);
    setQText('');
    setQSubject(subjects[0]?.id || 'mathematics');
    setQTopic('');
    setQDiff('Medium');
    setQType('School Mock');
    setQYear(2025);
    setOptA('');
    setOptB('');
    setOptC('');
    setOptD('');
    setQCorrect(0);
    setQExplanation('');
    setQFormOpen(true);
  };

  const openEditQuestion = (q: Question) => {
    setEditingId(q.id);
    setQText(q.questionText);
    setQSubject(q.subjectId);
    setQTopic(q.topic);
    setQDiff(q.difficulty);
    setQType(q.examType);
    setQYear(q.year || 2025);
    setOptA(q.options[0]);
    setOptB(q.options[1]);
    setOptC(q.options[2]);
    setOptD(q.options[3]);
    setQCorrect(q.correctIndex);
    setQExplanation(q.explanation);
    setQFormOpen(true);
  };

  const handleSaveQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: Omit<Question, 'id'> = {
      questionText: qText.trim(),
      subjectId: qSubject,
      topic: qTopic.trim() || 'General',
      difficulty: qDiff,
      options: [optA.trim(), optB.trim(), optC.trim(), optD.trim()],
      correctIndex: qCorrect,
      explanation: qExplanation.trim(),
      examType: qType,
      year: qYear,
      isGeneratedPractice: true,
    };
    if (editingId) {
      updateQuestion({ ...payload, id: editingId });
    } else {
      addQuestion(payload);
    }
    setQFormOpen(false);
  };

  const handleBulkImport = () => {
    setBulkMessage(null);
    try {
      const parsed = JSON.parse(bulkJson);
      if (!Array.isArray(parsed) || parsed.length === 0) {
        setBulkMessage('Provide a non-empty JSON array of question objects.');
        return;
      }
      const valid: Omit<Question, 'id'>[] = parsed
        .filter((item) => item.questionText && Array.isArray(item.options) && item.options.length === 4)
        .map((item) => ({
          questionText: String(item.questionText),
          subjectId: String(item.subjectId || 'mathematics'),
          topic: String(item.topic || 'General'),
          difficulty: (['Easy', 'Medium', 'Hard'].includes(item.difficulty) ? item.difficulty : 'Medium') as Difficulty,
          options: [
            String(item.options[0]),
            String(item.options[1]),
            String(item.options[2]),
            String(item.options[3]),
          ],
          correctIndex: (Number(item.correctIndex) >= 0 && Number(item.correctIndex) <= 3
            ? Number(item.correctIndex)
            : 0) as 0 | 1 | 2 | 3,
          explanation: String(item.explanation || 'Review syllabus notes for details.'),
          examType: (item.examType || 'School Mock') as ExamCategory,
          year: Number(item.year) || 2025,
          isGeneratedPractice: true,
        }));
      if (valid.length === 0) {
        setBulkMessage('No valid question objects found. Ensure each has questionText and 4 options.');
        return;
      }
      const count = bulkImportQuestions(valid);
      setBulkMessage(`Successfully imported ${count} questions into the bank.`);
      setBulkJson('');
    } catch {
      setBulkMessage('Invalid JSON syntax. Use the sample template format.');
    }
  };

  const handleAddSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sName.trim()) return;
    addSubject({
      name: sName.trim(),
      shortName: sName.trim().slice(0, 10),
      iconName: 'BookOpen',
      color: sColor,
      description: sDesc.trim() || 'Secondary school curriculum module.',
      topics: sTopics
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    });
    setSName('');
    setSDesc('');
    setSTopics('');
  };

  const handlePublishAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annBody.trim()) return;
    publishAnnouncement(annTitle.trim(), annBody.trim(), annPriority);
    setAnnTitle('');
    setAnnBody('');
  };

  const handleSaveGlobalSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateGlobalSettings({
      ...globalSettings,
      defaultDurationMinutes: durationDefault,
      passMarkPercentage: passMark,
      allowGuestMode: allowGuest,
    });
    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 2500);
  };

  const studentsOnly = allUsers.filter((u) => u.role === 'student');
  const platformAvg =
    attempts.length > 0
      ? Math.round(attempts.reduce((s, a) => s + a.scorePercentage, 0) / attempts.length)
      : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white">
            Administrator Console
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Manage question banks, school subjects, student accounts, announcements, and global CBT parameters.
          </p>
        </div>

        {/* Segmented Admin Navigation */}
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#0D1628] border border-slate-200 dark:border-slate-800">
          {(
            [
              { id: 'questions', label: 'Question Bank' },
              { id: 'subjects', label: 'Subjects' },
              { id: 'students', label: 'Students' },
              { id: 'settings', label: 'Settings & Notices' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                tab === t.id
                  ? 'bg-white dark:bg-[#162340] text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Platform KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">Total Questions</div>
          <div className="text-2xl font-display font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
            {questions.length}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">Active Subjects</div>
          <div className="text-2xl font-display font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
            {subjects.length}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">Registered Students</div>
          <div className="text-2xl font-display font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
            {studentsOnly.length}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">Platform Exam Average</div>
          <div className="text-2xl font-display font-bold font-mono tabular-nums text-blue-700 dark:text-blue-400 mt-1">
            {platformAvg}%
          </div>
        </div>
      </section>

      {/* QUESTIONS TAB */}
      {tab === 'questions' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3 flex-1">
              <div className="relative flex-1 min-w-[200px] max-w-sm">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search questions..."
                  className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1324] text-sm"
                />
              </div>
              <select
                value={filterSubj}
                onChange={(e) => setFilterSubj(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1324] text-sm"
              >
                <option value="all">All Subjects</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setBulkOpen((v) => !v)}
                className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Bulk Upload</span>
              </button>
              <button
                type="button"
                onClick={openCreateQuestion}
                className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Question</span>
              </button>
            </div>
          </div>

          {bulkOpen && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-display font-bold text-slate-900 dark:text-white">
                  Bulk Upload Question Bank (JSON Array)
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    setBulkJson(
                      JSON.stringify(
                        [
                          {
                            questionText: 'What is the value of 2⁵?',
                            subjectId: 'mathematics',
                            topic: 'Indices & Logarithms',
                            difficulty: 'Easy',
                            options: ['32', '16', '64', '10'],
                            correctIndex: 0,
                            explanation: '2 × 2 × 2 × 2 × 2 = 32.',
                            examType: 'School Mock',
                            year: 2025,
                          },
                        ],
                        null,
                        2
                      )
                    )
                  }
                  className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
                >
                  Load Sample Template
                </button>
              </div>
              <textarea
                rows={6}
                value={bulkJson}
                onChange={(e) => setBulkJson(e.target.value)}
                placeholder="Paste JSON array of questions here..."
                className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1324] font-mono text-xs"
              />
              {bulkMessage && <p className="text-xs text-blue-700 dark:text-blue-400">{bulkMessage}</p>}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleBulkImport}
                  className="px-4 py-2 rounded-lg bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                >
                  Import Questions
                </button>
                <button
                  type="button"
                  onClick={() => setBulkOpen(false)}
                  className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-[#0B1324]">
                    <th className="py-3 px-4">Question</th>
                    <th className="py-3 px-4">Subject</th>
                    <th className="py-3 px-4">Difficulty</th>
                    <th className="py-3 px-4">Type</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                  {filteredQuestions.slice(0, 40).map((q) => (
                    <tr key={q.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30">
                      <td className="py-3 px-4 max-w-md">
                        <div className="font-medium text-slate-900 dark:text-white line-clamp-2">
                          {q.questionText}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{q.topic}</div>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-700 dark:text-slate-300">
                        {subjects.find((s) => s.id === q.subjectId)?.name || q.subjectId}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-300">{q.difficulty}</td>
                      <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-300">{q.examType}</td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openEditQuestion(q)}
                          className="p-1.5 text-slate-500 hover:text-blue-700 dark:hover:text-blue-400 cursor-pointer"
                          aria-label="Edit question"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteQuestion(q.id)}
                          className="p-1.5 text-slate-500 hover:text-red-600 cursor-pointer ml-1"
                          aria-label="Delete question"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUBJECTS TAB */}
      {tab === 'subjects' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleAddSubject}
            className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-6 space-y-4 h-fit"
          >
            <h2 className="text-base font-display font-bold text-slate-900 dark:text-white inline-flex items-center gap-2">
              <BookPlus className="w-4 h-4 text-blue-600" />
              <span>Add New Subject</span>
            </h2>
            <div>
              <label className="block text-xs font-medium mb-1">Subject Name</label>
              <input
                type="text"
                required
                value={sName}
                onChange={(e) => setSName(e.target.value)}
                placeholder="e.g. Further Mathematics"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1324] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Description</label>
              <textarea
                rows={2}
                value={sDesc}
                onChange={(e) => setSDesc(e.target.value)}
                placeholder="Brief academic overview..."
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1324] text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">Accent Color</label>
                <input
                  type="color"
                  value={sColor}
                  onChange={(e) => setSColor(e.target.value)}
                  className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent cursor-pointer"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Topics (comma-separated)</label>
                <input
                  type="text"
                  value={sTopics}
                  onChange={(e) => setSTopics(e.target.value)}
                  placeholder="Matrices, Vectors"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1324] text-sm"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold cursor-pointer"
            >
              Add Subject
            </button>
          </form>

          <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] divide-y divide-slate-100 dark:divide-slate-800">
            {subjects.map((s) => (
              <div key={s.id} className="p-4 flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">{s.name}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{s.description}</div>
                </div>
                <div className="text-xs font-mono tabular-nums text-blue-700 dark:text-blue-400 shrink-0">
                  {questions.filter((q) => q.subjectId === s.id).length} Qs
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* STUDENTS TAB */}
      {tab === 'students' && (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2">
            <Users className="w-4 h-4 text-blue-600" />
            <h2 className="text-base font-display font-bold text-slate-900 dark:text-white">
              Student Roster & Performance
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-[#0B1324]">
                  <th className="py-3 px-5">Student</th>
                  <th className="py-3 px-5">Grade</th>
                  <th className="py-3 px-5 text-right">Exams</th>
                  <th className="py-3 px-5 text-right">Avg Score</th>
                  <th className="py-3 px-5 text-right">XP</th>
                  <th className="py-3 px-5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {studentsOnly.map((stu) => {
                  const stuAttempts = attempts.filter((a) => a.userId === stu.id);
                  const stuAvg =
                    stuAttempts.length > 0
                      ? Math.round(stuAttempts.reduce((s, a) => s + a.scorePercentage, 0) / stuAttempts.length)
                      : 0;
                  return (
                    <tr key={stu.id}>
                      <td className="py-3 px-5">
                        <div className="font-medium text-slate-900 dark:text-white">{stu.fullName}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">{stu.email}</div>
                      </td>
                      <td className="py-3 px-5 text-xs text-slate-600 dark:text-slate-300">{stu.grade}</td>
                      <td className="py-3 px-5 text-right font-mono tabular-nums">{stuAttempts.length}</td>
                      <td className="py-3 px-5 text-right font-mono tabular-nums">{stuAvg}%</td>
                      <td className="py-3 px-5 text-right font-mono tabular-nums">{stu.xp}</td>
                      <td className="py-3 px-5 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            updateStudentStatus(stu.id, stu.status === 'active' ? 'suspended' : 'active')
                          }
                          className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer ${
                            stu.status === 'active'
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400'
                              : 'bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-400'
                          }`}
                        >
                          {stu.status === 'active' ? 'Active' : 'Suspended'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* SETTINGS & ANNOUNCEMENTS TAB */}
      {tab === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleSaveGlobalSettings}
            className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-6 space-y-4 h-fit"
          >
            <h2 className="text-base font-display font-bold text-slate-900 dark:text-white inline-flex items-center gap-2">
              <Settings className="w-4 h-4 text-blue-600" />
              <span>Global Exam Settings</span>
            </h2>
            <div>
              <label className="block text-xs font-medium mb-1">Default Exam Duration (minutes)</label>
              <input
                type="number"
                min={5}
                max={180}
                value={durationDefault}
                onChange={(e) => setDurationDefault(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1324] text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Pass Mark Threshold (%)</label>
              <input
                type="number"
                min={30}
                max={90}
                value={passMark}
                onChange={(e) => setPassMark(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1324] text-sm font-mono"
              />
            </div>
            <label className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={allowGuest}
                onChange={(e) => setAllowGuest(e.target.checked)}
              />
              <span>Allow Guest Demo Access on Welcome Screen</span>
            </label>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-blue-700 text-white text-sm font-semibold cursor-pointer"
            >
              Save Exam Settings
            </button>
            {settingsSaved && <p className="text-xs text-emerald-600">Settings updated.</p>}
          </form>

          <div className="lg:col-span-7 space-y-4">
            <form
              onSubmit={handlePublishAnnouncement}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-6 space-y-3"
            >
              <h2 className="text-base font-display font-bold text-slate-900 dark:text-white inline-flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-blue-600" />
                <span>Publish School Announcement</span>
              </h2>
              <input
                type="text"
                required
                value={annTitle}
                onChange={(e) => setAnnTitle(e.target.value)}
                placeholder="Announcement headline..."
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1324] text-sm"
              />
              <textarea
                rows={3}
                required
                value={annBody}
                onChange={(e) => setAnnBody(e.target.value)}
                placeholder="Details for all students..."
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1324] text-sm"
              />
              <div className="flex items-center justify-between gap-3">
                <select
                  value={annPriority}
                  onChange={(e) => setAnnPriority(e.target.value as 'normal' | 'important')}
                  className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1324] text-xs"
                >
                  <option value="normal">Normal Priority</option>
                  <option value="important">Important Notice</option>
                </select>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                >
                  Publish Notice
                </button>
              </div>
            </form>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] divide-y divide-slate-100 dark:divide-slate-800">
              {announcements.map((a) => (
                <div key={a.id} className="p-4 flex items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">{a.title}</div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{a.body}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteAnnouncement(a.id)}
                    className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                    aria-label="Delete announcement"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Question Modal */}
      {qFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveQuestion}
            className="w-full max-w-2xl rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-700 p-6 space-y-4 my-8"
          >
            <h3 className="text-lg font-display font-bold text-slate-900 dark:text-white">
              {editingId ? 'Edit Question' : 'Add New Question'}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium mb-1">Subject</label>
                <select
                  value={qSubject}
                  onChange={(e) => setQSubject(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1324] text-sm"
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Difficulty</label>
                <select
                  value={qDiff}
                  onChange={(e) => setQDiff(e.target.value as Difficulty)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1324] text-sm"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Exam Style</label>
                <select
                  value={qType}
                  onChange={(e) => setQType(e.target.value as ExamCategory)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1324] text-sm"
                >
                  <option value="School Mock">School Mock</option>
                  <option value="WAEC-Style">WAEC-Style</option>
                  <option value="NECO-Style">NECO-Style</option>
                  <option value="JAMB-Style">JAMB-Style</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">Topic</label>
                <input
                  type="text"
                  required
                  value={qTopic}
                  onChange={(e) => setQTopic(e.target.value)}
                  placeholder="e.g. Trigonometry"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1324] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Year (Optional)</label>
                <input
                  type="number"
                  value={qYear}
                  onChange={(e) => setQYear(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1324] text-sm font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Question Text</label>
              <textarea
                rows={2}
                required
                value={qText}
                onChange={(e) => setQText(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1324] text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Option A"
                value={optA}
                onChange={(e) => setOptA(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1324] text-sm"
              />
              <input
                type="text"
                required
                placeholder="Option B"
                value={optB}
                onChange={(e) => setOptB(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1324] text-sm"
              />
              <input
                type="text"
                required
                placeholder="Option C"
                value={optC}
                onChange={(e) => setOptC(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1324] text-sm"
              />
              <input
                type="text"
                required
                placeholder="Option D"
                value={optD}
                onChange={(e) => setOptD(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1324] text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">Correct Option</label>
                <select
                  value={qCorrect}
                  onChange={(e) => setQCorrect(Number(e.target.value) as 0 | 1 | 2 | 3)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1324] text-sm"
                >
                  <option value={0}>Option A</option>
                  <option value={1}>Option B</option>
                  <option value={2}>Option C</option>
                  <option value={3}>Option D</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium mb-1">Explanation</label>
                <input
                  type="text"
                  required
                  value={qExplanation}
                  onChange={(e) => setQExplanation(e.target.value)}
                  placeholder="Why this answer is correct..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1324] text-sm"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setQFormOpen(false)}
                className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold cursor-pointer"
              >
                {editingId ? 'Update Question' : 'Save Question'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
