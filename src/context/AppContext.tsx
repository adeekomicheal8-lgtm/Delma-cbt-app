import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  ActiveExamSession,
  Announcement,
  AppRoute,
  ExamAttempt,
  ExamConfig,
  GlobalExamSettings,
  NotificationItem,
  Question,
  Subject,
  UserProfile,
} from '../types';
import { DEMO_ADMIN_PROFILE, DEMO_STUDENT_PROFILE, storageService } from '../services/storageService';
import { ACHIEVEMENTS } from '../data/mockCommunity';

interface AuthResult {
  ok: boolean;
  error?: string;
}

interface AppContextValue {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  route: AppRoute;
  navigate: (route: AppRoute, options?: { subjectId?: string; attemptId?: string }) => void;
  selectedSubjectId: string;
  setSelectedSubjectId: (id: string) => void;
  currentUser: UserProfile | null;
  allUsers: UserProfile[];
  subjects: Subject[];
  questions: Question[];
  attempts: ExamAttempt[];
  userAttempts: ExamAttempt[];
  activeExam: ActiveExamSession | null;
  latestAttempt: ExamAttempt | null;
  selectedAttemptId: string | null;
  notifications: NotificationItem[];
  announcements: Announcement[];
  globalSettings: GlobalExamSettings;

  // Auth
  login: (emailOrUsername: string, password: string) => AuthResult;
  signup: (payload: {
    fullName: string;
    username: string;
    email: string;
    password: string;
    grade: string;
    schoolName?: string;
  }) => AuthResult;
  continueAsGuest: () => void;
  loginDemoAccount: (role: 'student' | 'admin') => void;
  logout: () => void;
  updateProfile: (patch: Partial<UserProfile>) => void;
  switchRoleForDemo: (role: 'student' | 'admin') => void;

  // Exam Engine
  startExam: (config: ExamConfig) => { ok: boolean; error?: string };
  selectExamAnswer: (questionId: string, optionIndex: number | null) => void;
  toggleMarkForReview: (questionId: string) => void;
  setExamQuestionIndex: (idx: number) => void;
  submitActiveExam: (isAutoSubmit?: boolean) => ExamAttempt | null;
  abandonActiveExam: () => void;
  markAttemptReviewed: (attemptId: string) => void;

  // Gamification & Activity
  recordPracticeActivity: (isCorrect: boolean) => void;
  recordFlashcardStudied: () => void;
  claimDailyChallenge: (challengeId: string, xpReward: number) => void;
  addNotification: (item: Omit<NotificationItem, 'id' | 'createdAt' | 'read'>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  clearNotifications: () => void;

  // Admin Operations
  addSubject: (subject: Omit<Subject, 'id'>) => void;
  addQuestion: (question: Omit<Question, 'id'>) => void;
  updateQuestion: (question: Question) => void;
  deleteQuestion: (id: string) => void;
  bulkImportQuestions: (questions: Omit<Question, 'id'>[]) => number;
  updateStudentStatus: (userId: string, status: 'active' | 'suspended') => void;
  updateGlobalSettings: (settings: GlobalExamSettings) => void;
  publishAnnouncement: (title: string, body: string, priority: 'normal' | 'important') => void;
  deleteAnnouncement: (id: string) => void;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function computeWaecGrade(pct: number): string {
  if (pct >= 75) return 'A1';
  if (pct >= 70) return 'B2';
  if (pct >= 65) return 'B3';
  if (pct >= 60) return 'C4';
  if (pct >= 55) return 'C5';
  if (pct >= 50) return 'C6';
  if (pct >= 45) return 'D7';
  if (pct >= 40) return 'E8';
  return 'F9';
}

export function getLevelInfo(xp: number) {
  const levels = [
    { level: 1, title: 'Novice Learner', minXp: 0 },
    { level: 2, title: 'Rising Scholar', minXp: 500 },
    { level: 3, title: 'Honor Student', minXp: 1200 },
    { level: 4, title: 'Senior Prefect', minXp: 2500 },
    { level: 5, title: 'Valedictorian', minXp: 4500 },
    { level: 6, title: 'Grand Ace', minXp: 7500 },
  ];
  let current = levels[0];
  let next = levels[1];
  for (let i = 0; i < levels.length; i++) {
    if (xp >= levels[i].minXp) {
      current = levels[i];
      next = levels[i + 1] || null;
    }
  }
  const progressPct = next
    ? Math.min(100, Math.round(((xp - current.minXp) / (next.minXp - current.minXp)) * 100))
    : 100;
  return { ...current, nextXp: next?.minXp ?? null, progressPct };
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Ensure local storage seeded
  useState(() => {
    storageService.initDefaults();
  });

  const [theme, setTheme] = useState<'light' | 'dark'>(() => storageService.getTheme());
  const [allUsers, setAllUsers] = useState<UserProfile[]>(() => storageService.getUsers());
  const [currentUserId, setCurrentUserId] = useState<string | null>(() => storageService.getCurrentUserId());
  const [subjects, setSubjects] = useState<Subject[]>(() => storageService.getSubjects());
  const [questions, setQuestions] = useState<Question[]>(() => storageService.getQuestions());
  const [attempts, setAttempts] = useState<ExamAttempt[]>(() => storageService.getAttempts());
  const [activeExam, setActiveExam] = useState<ActiveExamSession | null>(() => storageService.getActiveExam());
  const [notifications, setNotifications] = useState<NotificationItem[]>(() => storageService.getNotifications());
  const [announcements, setAnnouncements] = useState<Announcement[]>(() => storageService.getAnnouncements());
  const [globalSettings, setGlobalSettings] = useState<GlobalExamSettings>(() => storageService.getGlobalSettings());

  const [route, setRoute] = useState<AppRoute>(() => (storageService.getActiveExam() ? 'exam-runner' : 'home'));
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('mathematics');
  const [selectedAttemptId, setSelectedAttemptId] = useState<string | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    storageService.setTheme(theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const currentUser = useMemo(() => {
    if (!currentUserId) return null;
    return allUsers.find((u) => u.id === currentUserId) || null;
  }, [allUsers, currentUserId]);

  const userAttempts = useMemo(() => {
    if (!currentUser) return [];
    return attempts
      .filter((a) => a.userId === currentUser.id)
      .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());
  }, [attempts, currentUser]);

  const latestAttempt = useMemo(() => {
    if (selectedAttemptId) {
      return attempts.find((a) => a.id === selectedAttemptId) || userAttempts[0] || null;
    }
    return userAttempts[0] || null;
  }, [attempts, selectedAttemptId, userAttempts]);

  const addNotification = useCallback((item: Omit<NotificationItem, 'id' | 'createdAt' | 'read'>) => {
    const nextItem: NotificationItem = {
      ...item,
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
      read: false,
    };
    setNotifications((prev) => {
      const updated = [nextItem, ...prev].slice(0, 30);
      storageService.saveNotifications(updated);
      return updated;
    });
  }, []);

  const updateUserRecord = useCallback((updatedUser: UserProfile) => {
    setAllUsers((prev) => {
      const exists = prev.some((u) => u.id === updatedUser.id);
      const next = exists ? prev.map((u) => (u.id === updatedUser.id ? updatedUser : u)) : [...prev, updatedUser];
      storageService.saveUsers(next);
      return next;
    });
  }, []);

  const navigate = useCallback((nextRoute: AppRoute, options?: { subjectId?: string; attemptId?: string }) => {
    if (options?.subjectId) setSelectedSubjectId(options.subjectId);
    if (options?.attemptId) setSelectedAttemptId(options.attemptId);
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Auth Handlers
  const login = useCallback(
    (emailOrUsername: string, password: string): AuthResult => {
      const query = emailOrUsername.trim().toLowerCase();
      if (!query || !password) return { ok: false, error: 'Please enter your email/username and password.' };
      const user = allUsers.find(
        (u) => u.email.toLowerCase() === query || u.username.toLowerCase() === query
      );
      if (!user) return { ok: false, error: 'No account found with that email or username.' };
      if (user.status === 'suspended') {
        return { ok: false, error: 'This student account is currently suspended. Contact an administrator.' };
      }
      const passwords = storageService.getPasswords();
      const storedPass = passwords[user.email];
      if (storedPass && storedPass !== password) {
        return { ok: false, error: 'Incorrect password. Please try again.' };
      }
      storageService.setCurrentUserId(user.id);
      setCurrentUserId(user.id);
      setRoute('home');
      return { ok: true };
    },
    [allUsers]
  );

  const signup = useCallback(
    (payload: {
      fullName: string;
      username: string;
      email: string;
      password: string;
      grade: string;
      schoolName?: string;
    }): AuthResult => {
      const email = payload.email.trim().toLowerCase();
      const username = payload.username.trim().toLowerCase().replace(/\s+/g, '_');
      if (!payload.fullName.trim() || !username || !email || payload.password.length < 4) {
        return { ok: false, error: 'Complete all required fields (password minimum 4 characters).' };
      }
      const duplicate = allUsers.some(
        (u) => u.email.toLowerCase() === email || u.username.toLowerCase() === username
      );
      if (duplicate) {
        return { ok: false, error: 'An account with this email or username already exists.' };
      }
      const newUser: UserProfile = {
        id: `user-${Date.now()}`,
        fullName: payload.fullName.trim(),
        username,
        email,
        avatarUrl: '/src/assets/images/avatar_student_default_1795775364374.jpg',
        grade: payload.grade,
        schoolName: payload.schoolName?.trim() || undefined,
        role: 'student',
        isGuest: false,
        xp: 100,
        streakDays: 1,
        lastStudyDate: new Date().toISOString().slice(0, 10),
        todayQuestionsAnswered: 0,
        todayStudyMinutes: 0,
        dailyQuestionGoal: 20,
        targetAverageScore: 75,
        unlockedAchievementIds: [],
        completedChallengeIds: [],
        soundEnabled: false,
        status: 'active',
        joinedAt: new Date().toISOString(),
      };
      const passwords = storageService.getPasswords();
      passwords[email] = payload.password;
      storageService.savePasswords(passwords);
      updateUserRecord(newUser);
      storageService.setCurrentUserId(newUser.id);
      setCurrentUserId(newUser.id);
      setRoute('home');
      addNotification({
        title: 'Welcome to Ace CBT!',
        message: 'You earned +100 starter XP. Pick a subject or start a quick practice test.',
        type: 'milestone',
      });
      return { ok: true };
    },
    [addNotification, allUsers, updateUserRecord]
  );

  const continueAsGuest = useCallback(() => {
    const guestId = 'guest-demo-student';
    let guest = allUsers.find((u) => u.id === guestId);
    if (!guest) {
      guest = {
        ...DEMO_STUDENT_PROFILE,
        id: guestId,
        fullName: 'Guest Scholar',
        username: 'guest_scholar',
        email: 'guest@acecbt.local',
        isGuest: true,
      };
      updateUserRecord(guest);
      // Clone seed attempts for guest on first launch so dashboard charts shine immediately
      const existingGuestAttempts = attempts.some((a) => a.userId === guestId);
      if (!existingGuestAttempts) {
        const cloned = attempts
          .filter((a) => a.userId === DEMO_STUDENT_PROFILE.id)
          .map((a, i) => ({ ...a, id: `att-guest-${i}-${Date.now()}`, userId: guestId }));
        const nextAttempts = [...attempts, ...cloned];
        setAttempts(nextAttempts);
        storageService.saveAttempts(nextAttempts);
      }
    }
    storageService.setCurrentUserId(guest.id);
    setCurrentUserId(guest.id);
    setRoute('home');
  }, [allUsers, attempts, updateUserRecord]);

  const loginDemoAccount = useCallback(
    (role: 'student' | 'admin') => {
      const target = role === 'admin' ? DEMO_ADMIN_PROFILE : DEMO_STUDENT_PROFILE;
      const existing = allUsers.find((u) => u.id === target.id) || target;
      if (!allUsers.some((u) => u.id === existing.id)) {
        updateUserRecord(existing);
      }
      storageService.setCurrentUserId(existing.id);
      setCurrentUserId(existing.id);
      setRoute(role === 'admin' ? 'admin' : 'home');
    },
    [allUsers, updateUserRecord]
  );

  const logout = useCallback(() => {
    storageService.saveActiveExam(null);
    setActiveExam(null);
    storageService.setCurrentUserId(null);
    setCurrentUserId(null);
    setRoute('home');
  }, []);

  const updateProfile = useCallback(
    (patch: Partial<UserProfile>) => {
      if (!currentUser) return;
      updateUserRecord({ ...currentUser, ...patch });
    },
    [currentUser, updateUserRecord]
  );

  const switchRoleForDemo = useCallback(
    (role: 'student' | 'admin') => {
      if (!currentUser) return;
      updateUserRecord({ ...currentUser, role });
      if (role === 'admin') setRoute('admin');
      else if (route === 'admin') setRoute('home');
    },
    [currentUser, route, updateUserRecord]
  );

  // Exam Engine
  const startExam = useCallback(
    (config: ExamConfig): { ok: boolean; error?: string } => {
      let pool = questions.filter((q) => {
        if (config.subjectId !== 'all' && q.subjectId !== config.subjectId) return false;
        if (config.category !== 'All' && q.examType !== config.category) return false;
        if (config.difficulty !== 'Mixed' && q.difficulty !== config.difficulty) return false;
        if (config.topic && config.topic !== 'All' && q.topic !== config.topic) return false;
        if (config.year && q.year !== config.year) return false;
        return true;
      });

      // Fallback relaxation if strict category+difficulty filter yields fewer than 4
      if (pool.length === 0 && config.subjectId !== 'all') {
        pool = questions.filter((q) => q.subjectId === config.subjectId);
      }
      if (pool.length === 0) {
        return { ok: false, error: 'No matching questions found for the selected criteria. Try broadening your filters.' };
      }

      const selected = shuffleArray(pool).slice(0, config.questionCount);
      if (config.mode === 'practice') {
        if (config.subjectId !== 'all') setSelectedSubjectId(config.subjectId);
        setRoute('practice');
        return { ok: true };
      }

      const totalSeconds = Math.max(1, config.durationMinutes) * 60;
      const session: ActiveExamSession = {
        id: `exam-${Date.now()}`,
        config,
        questionIds: selected.map((q) => q.id),
        answers: {},
        markedForReview: [],
        currentIndex: 0,
        remainingSeconds: totalSeconds,
        totalSeconds,
        startedAt: new Date().toISOString(),
      };
      storageService.saveActiveExam(session);
      setActiveExam(session);
      setRoute('exam-runner');
      return { ok: true };
    },
    [questions]
  );

  const selectExamAnswer = useCallback((questionId: string, optionIndex: number | null) => {
    setActiveExam((prev) => {
      if (!prev) return null;
      const nextAnswers = { ...prev.answers };
      if (optionIndex === null) {
        delete nextAnswers[questionId];
      } else {
        nextAnswers[questionId] = optionIndex;
      }
      const next = { ...prev, answers: nextAnswers };
      storageService.saveActiveExam(next);
      return next;
    });
  }, []);

  const toggleMarkForReview = useCallback((questionId: string) => {
    setActiveExam((prev) => {
      if (!prev) return null;
      const exists = prev.markedForReview.includes(questionId);
      const markedForReview = exists
        ? prev.markedForReview.filter((id) => id !== questionId)
        : [...prev.markedForReview, questionId];
      const next = { ...prev, markedForReview };
      storageService.saveActiveExam(next);
      return next;
    });
  }, []);

  const setExamQuestionIndex = useCallback((idx: number) => {
    setActiveExam((prev) => {
      if (!prev) return null;
      const clamped = Math.max(0, Math.min(prev.questionIds.length - 1, idx));
      const next = { ...prev, currentIndex: clamped };
      storageService.saveActiveExam(next);
      return next;
    });
  }, []);

  const submitActiveExam = useCallback(
    (_isAutoSubmit = false): ExamAttempt | null => {
      if (!activeExam || !currentUser) return null;

      let correctCount = 0;
      let wrongCount = 0;
      let unansweredCount = 0;

      const questionMap = new Map(questions.map((q) => [q.id, q]));
      activeExam.questionIds.forEach((qid) => {
        const q = questionMap.get(qid);
        const chosen = activeExam.answers[qid];
        if (chosen === undefined) {
          unansweredCount += 1;
        } else if (q && chosen === q.correctIndex) {
          correctCount += 1;
        } else {
          wrongCount += 1;
        }
      });

      const totalQuestions = activeExam.questionIds.length;
      const scorePercentage = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
      const timeUsedSeconds = Math.max(1, activeExam.totalSeconds - activeExam.remainingSeconds);

      // Anti-guessing XP logic: reward accuracy and genuine time spent
      const answeredCount = totalQuestions - unansweredCount;
      const avgSecondsPerAnswer = answeredCount > 0 ? timeUsedSeconds / answeredCount : 0;
      const isRushedGuessing = avgSecondsPerAnswer < globalSettings.antiGuessMinSecondsPerQuestion && scorePercentage < 40;

      let xpEarned = 0;
      if (isRushedGuessing || answeredCount === 0) {
        xpEarned = 10; // Minimal participation XP; discourages rapid guessing
      } else {
        xpEarned = 25 + correctCount * 10 + (scorePercentage >= 80 ? 40 : scorePercentage >= 60 ? 20 : 0);
      }

      const subj = subjects.find((s) => s.id === activeExam.config.subjectId);
      const subjectName = activeExam.config.subjectId === 'all' ? 'All Subjects Mock' : subj?.name || 'General';

      const attempt: ExamAttempt = {
        id: `att-${Date.now()}`,
        userId: currentUser.id,
        subjectId: activeExam.config.subjectId,
        subjectName,
        category: activeExam.config.category,
        difficulty: activeExam.config.difficulty,
        questionIds: activeExam.questionIds,
        answers: activeExam.answers,
        markedForReview: activeExam.markedForReview,
        totalQuestions,
        correctCount,
        wrongCount,
        unansweredCount,
        scorePercentage,
        grade: computeWaecGrade(scorePercentage),
        timeUsedSeconds,
        totalDurationSeconds: activeExam.totalSeconds,
        xpEarned,
        reviewedMistakes: false,
        completedAt: new Date().toISOString(),
      };

      const nextAttempts = [attempt, ...attempts];
      setAttempts(nextAttempts);
      storageService.saveAttempts(nextAttempts);

      // Update user stats, streak, and achievements
      const todayStr = new Date().toISOString().slice(0, 10);
      const myAttempts = nextAttempts.filter((a) => a.userId === currentUser.id);
      const distinctSubjects = new Set(myAttempts.map((a) => a.subjectId)).size;
      const totalSolved = myAttempts.reduce((sum, a) => sum + (a.totalQuestions - a.unansweredCount), 0);

      let nextStreak = currentUser.streakDays;
      if (currentUser.lastStudyDate !== todayStr) {
        nextStreak = currentUser.streakDays + 1;
      }

      const newlyUnlocked: string[] = [];
      const checkBadge = (id: string, condition: boolean) => {
        if (condition && !currentUser.unlockedAchievementIds.includes(id)) {
          newlyUnlocked.push(id);
        }
      };

      checkBadge('first-exam', myAttempts.length >= 1);
      checkBadge('high-flyer', scorePercentage >= 80);
      checkBadge('perfectionist', scorePercentage === 100 && totalQuestions >= 10);
      checkBadge('streak-3', nextStreak >= 3);
      checkBadge('streak-7', nextStreak >= 7);
      checkBadge('multi-subject', distinctSubjects >= 4);
      checkBadge('century-solver', totalSolved >= 100);

      let bonusXp = 0;
      newlyUnlocked.forEach((badgeId) => {
        const ach = ACHIEVEMENTS.find((a) => a.id === badgeId);
        if (ach) {
          bonusXp += ach.xpReward;
          addNotification({
            title: `Achievement Unlocked: ${ach.title}`,
            message: `${ach.description} (+${ach.xpReward} XP)`,
            type: 'achievement',
          });
        }
      });

      const updatedUser: UserProfile = {
        ...currentUser,
        xp: currentUser.xp + xpEarned + bonusXp,
        streakDays: nextStreak,
        lastStudyDate: todayStr,
        todayQuestionsAnswered: currentUser.todayQuestionsAnswered + answeredCount,
        todayStudyMinutes: currentUser.todayStudyMinutes + Math.max(1, Math.round(timeUsedSeconds / 60)),
        unlockedAchievementIds: [...currentUser.unlockedAchievementIds, ...newlyUnlocked],
      };
      updateUserRecord(updatedUser);

      if (scorePercentage >= 80) {
        addNotification({
          title: `Strong Result in ${subjectName}`,
          message: `You scored ${scorePercentage}% (${attempt.grade}). Review any missed questions to lock in full mastery.`,
          type: 'milestone',
        });
      }

      storageService.saveActiveExam(null);
      setActiveExam(null);
      setSelectedAttemptId(attempt.id);
      setRoute('exam-results');
      return attempt;
    },
    [
      activeExam,
      addNotification,
      attempts,
      currentUser,
      globalSettings.antiGuessMinSecondsPerQuestion,
      questions,
      subjects,
      updateUserRecord,
    ]
  );

  // Global countdown timer while exam is active
  useEffect(() => {
    if (!activeExam) return;
    const interval = window.setInterval(() => {
      setActiveExam((prev) => {
        if (!prev) return null;
        if (prev.remainingSeconds <= 1) {
          return { ...prev, remainingSeconds: 0 };
        }
        const next = { ...prev, remainingSeconds: prev.remainingSeconds - 1 };
        storageService.saveActiveExam(next);
        return next;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [Boolean(activeExam)]);

  // Trigger auto-submit when remainingSeconds hits 0
  useEffect(() => {
    if (activeExam && activeExam.remainingSeconds === 0) {
      submitActiveExam(true);
    }
  }, [activeExam, submitActiveExam]);

  const abandonActiveExam = useCallback(() => {
    storageService.saveActiveExam(null);
    setActiveExam(null);
    setRoute('take-exam');
  }, []);

  const markAttemptReviewed = useCallback(
    (attemptId: string) => {
      const target = attempts.find((a) => a.id === attemptId);
      if (!target || target.reviewedMistakes) return;

      const updatedAttempts = attempts.map((a) =>
        a.id === attemptId ? { ...a, reviewedMistakes: true } : a
      );
      setAttempts(updatedAttempts);
      storageService.saveAttempts(updatedAttempts);

      if (currentUser) {
        const newlyUnlocked = currentUser.unlockedAchievementIds.includes('mistake-reviewer')
          ? []
          : ['mistake-reviewer'];
        const badgeBonus = newlyUnlocked.length > 0 ? 60 : 0;
        const reviewBonus = 15;
        updateUserRecord({
          ...currentUser,
          xp: currentUser.xp + reviewBonus + badgeBonus,
          unlockedAchievementIds: [...currentUser.unlockedAchievementIds, ...newlyUnlocked],
        });
        addNotification({
          title: 'Answer Review Bonus',
          message: `You earned +${reviewBonus} XP for reviewing exam explanations.${
            newlyUnlocked.length ? ' Achievement Unlocked: Reflective Learner (+60 XP)!' : ''
          }`,
          type: 'achievement',
        });
      }
    },
    [addNotification, attempts, currentUser, updateUserRecord]
  );

  const recordPracticeActivity = useCallback(
    (isCorrect: boolean) => {
      if (!currentUser) return;
      storageService.incrementPracticeAnswered();
      const xpGain = isCorrect ? 10 : 4; // Rewards accuracy while still valuing reading explanation
      const todayStr = new Date().toISOString().slice(0, 10);
      updateUserRecord({
        ...currentUser,
        xp: currentUser.xp + xpGain,
        lastStudyDate: todayStr,
        todayQuestionsAnswered: currentUser.todayQuestionsAnswered + 1,
        todayStudyMinutes: currentUser.todayStudyMinutes + 1,
      });
    },
    [currentUser, updateUserRecord]
  );

  const recordFlashcardStudied = useCallback(() => {
    if (!currentUser) return;
    storageService.incrementFlashcardsStudied();
    updateUserRecord({
      ...currentUser,
      xp: currentUser.xp + 5,
    });
  }, [currentUser, updateUserRecord]);

  const claimDailyChallenge = useCallback(
    (challengeId: string, xpReward: number) => {
      if (!currentUser || currentUser.completedChallengeIds.includes(challengeId)) return;
      updateUserRecord({
        ...currentUser,
        xp: currentUser.xp + xpReward,
        completedChallengeIds: [...currentUser.completedChallengeIds, challengeId],
      });
      addNotification({
        title: 'Daily Challenge Completed!',
        message: `You claimed +${xpReward} XP for completing a study challenge.`,
        type: 'achievement',
      });
    },
    [addNotification, currentUser, updateUserRecord]
  );

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => {
      const next = prev.map((n) => (n.id === id ? { ...n, read: true } : n));
      storageService.saveNotifications(next);
      return next;
    });
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => {
      const next = prev.map((n) => ({ ...n, read: true }));
      storageService.saveNotifications(next);
      return next;
    });
  }, []);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
    storageService.saveNotifications([]);
  }, []);

  // Admin Operations
  const addSubject = useCallback((subject: Omit<Subject, 'id'>) => {
    const id = subject.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now().toString().slice(-3);
    const created: Subject = { ...subject, id };
    setSubjects((prev) => {
      const next = [...prev, created];
      storageService.saveSubjects(next);
      return next;
    });
  }, []);

  const addQuestion = useCallback((question: Omit<Question, 'id'>) => {
    const created: Question = {
      ...question,
      id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    setQuestions((prev) => {
      const next = [created, ...prev];
      storageService.saveQuestions(next);
      return next;
    });
  }, []);

  const updateQuestion = useCallback((question: Question) => {
    setQuestions((prev) => {
      const next = prev.map((q) => (q.id === question.id ? question : q));
      storageService.saveQuestions(next);
      return next;
    });
  }, []);

  const deleteQuestion = useCallback((id: string) => {
    setQuestions((prev) => {
      const next = prev.filter((q) => q.id !== id);
      storageService.saveQuestions(next);
      return next;
    });
  }, []);

  const bulkImportQuestions = useCallback((items: Omit<Question, 'id'>[]) => {
    const mapped: Question[] = items.map((q, idx) => ({
      ...q,
      id: `imp-${Date.now()}-${idx}`,
    }));
    setQuestions((prev) => {
      const next = [...mapped, ...prev];
      storageService.saveQuestions(next);
      return next;
    });
    return mapped.length;
  }, []);

  const updateStudentStatus = useCallback((userId: string, status: 'active' | 'suspended') => {
    setAllUsers((prev) => {
      const next = prev.map((u) => (u.id === userId ? { ...u, status } : u));
      storageService.saveUsers(next);
      return next;
    });
  }, []);

  const updateGlobalSettings = useCallback((settings: GlobalExamSettings) => {
    setGlobalSettings(settings);
    storageService.saveGlobalSettings(settings);
  }, []);

  const publishAnnouncement = useCallback(
    (title: string, body: string, priority: 'normal' | 'important') => {
      const created: Announcement = {
        id: `ann-${Date.now()}`,
        title,
        body,
        author: currentUser?.fullName || 'Administrator',
        createdAt: new Date().toISOString(),
        priority,
      };
      setAnnouncements((prev) => {
        const next = [created, ...prev];
        storageService.saveAnnouncements(next);
        return next;
      });
      addNotification({
        title: `Announcement: ${title}`,
        message: body,
        type: 'announcement',
      });
    },
    [addNotification, currentUser?.fullName]
  );

  const deleteAnnouncement = useCallback((id: string) => {
    setAnnouncements((prev) => {
      const next = prev.filter((a) => a.id !== id);
      storageService.saveAnnouncements(next);
      return next;
    });
  }, []);

  const resetDemoData = useCallback(() => {
    storageService.resetAllData();
    setAllUsers(storageService.getUsers());
    setSubjects(storageService.getSubjects());
    setQuestions(storageService.getQuestions());
    setAttempts(storageService.getAttempts());
    setNotifications(storageService.getNotifications());
    setAnnouncements(storageService.getAnnouncements());
    setGlobalSettings(storageService.getGlobalSettings());
    setActiveExam(null);
    setCurrentUserId(null);
    setRoute('home');
  }, []);

  const value: AppContextValue = {
    theme,
    toggleTheme,
    route,
    navigate,
    selectedSubjectId,
    setSelectedSubjectId,
    currentUser,
    allUsers,
    subjects,
    questions,
    attempts,
    userAttempts,
    activeExam,
    latestAttempt,
    selectedAttemptId,
    notifications,
    announcements,
    globalSettings,
    login,
    signup,
    continueAsGuest,
    loginDemoAccount,
    logout,
    updateProfile,
    switchRoleForDemo,
    startExam,
    selectExamAnswer,
    toggleMarkForReview,
    setExamQuestionIndex,
    submitActiveExam,
    abandonActiveExam,
    markAttemptReviewed,
    recordPracticeActivity,
    recordFlashcardStudied,
    claimDailyChallenge,
    addNotification,
    markNotificationRead,
    markAllNotificationsRead,
    clearNotifications,
    addSubject,
    addQuestion,
    updateQuestion,
    deleteQuestion,
    bulkImportQuestions,
    updateStudentStatus,
    updateGlobalSettings,
    publishAnnouncement,
    deleteAnnouncement,
    resetDemoData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
