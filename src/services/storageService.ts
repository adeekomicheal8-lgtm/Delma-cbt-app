import {
  ActiveExamSession,
  Announcement,
  ExamAttempt,
  GlobalExamSettings,
  NotificationItem,
  Question,
  Subject,
  UserProfile,
} from '../types';
import { INITIAL_SUBJECTS } from '../data/subjects';
import { INITIAL_QUESTIONS } from '../data/questions';
import { INITIAL_ANNOUNCEMENTS, INITIAL_NOTIFICATIONS } from '../data/mockCommunity';

const KEYS = {
  USERS: 'acecbt_users_v1',
  CURRENT_USER_ID: 'acecbt_current_user_id_v1',
  PASSWORDS: 'acecbt_passwords_v1',
  SUBJECTS: 'acecbt_subjects_v1',
  QUESTIONS: 'acecbt_questions_v1',
  ATTEMPTS: 'acecbt_attempts_v1',
  ACTIVE_EXAM: 'acecbt_active_exam_v1',
  NOTIFICATIONS: 'acecbt_notifications_v1',
  ANNOUNCEMENTS: 'acecbt_announcements_v1',
  THEME: 'acecbt_theme_v1',
  GLOBAL_SETTINGS: 'acecbt_global_settings_v1',
  FLASHCARDS_STUDIED: 'acecbt_flashcards_studied_v1',
  PRACTICE_ANSWERED: 'acecbt_practice_answered_v1',
};

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const DEFAULT_GLOBAL_SETTINGS: GlobalExamSettings = {
  defaultDurationMinutes: 20,
  passMarkPercentage: 50,
  antiGuessMinSecondsPerQuestion: 3,
  allowGuestMode: true,
};

export const DEMO_STUDENT_PROFILE: UserProfile = {
  id: 'student-demo-1',
  fullName: 'Tunde Adeyemi',
  username: 'tunde_ace',
  email: 'tunde.adeyemi@acecbt.edu',
  avatarUrl: '/src/assets/images/avatar_student_default_1795775364374.jpg',
  grade: 'SS 3',
  schoolName: 'Horizon Senior Secondary',
  role: 'student',
  isGuest: false,
  xp: 1480,
  streakDays: 5,
  lastStudyDate: '2026-11-27',
  todayQuestionsAnswered: 12,
  todayStudyMinutes: 24,
  dailyQuestionGoal: 25,
  targetAverageScore: 80,
  unlockedAchievementIds: ['first-exam', 'streak-3', 'mistake-reviewer'],
  completedChallengeIds: [],
  soundEnabled: false,
  status: 'active',
  joinedAt: '2026-10-12T09:00:00Z',
};

export const DEMO_ADMIN_PROFILE: UserProfile = {
  id: 'admin-demo-1',
  fullName: 'Dr. Funke Adesina',
  username: 'admin_adesina',
  email: 'admin@acecbt.edu',
  avatarUrl: '/src/assets/images/avatar_scholar_girl_1795775366441.jpg',
  grade: 'Academic Administrator',
  schoolName: 'Ace CBT Examination Board',
  role: 'admin',
  isGuest: false,
  xp: 3200,
  streakDays: 12,
  lastStudyDate: '2026-11-27',
  todayQuestionsAnswered: 0,
  todayStudyMinutes: 15,
  dailyQuestionGoal: 20,
  targetAverageScore: 85,
  unlockedAchievementIds: ['first-exam', 'high-flyer', 'streak-3', 'streak-7'],
  completedChallengeIds: [],
  soundEnabled: false,
  status: 'active',
  joinedAt: '2026-09-01T08:00:00Z',
};

const SEED_ATTEMPTS: ExamAttempt[] = [
  {
    id: 'att-seed-1',
    userId: 'student-demo-1',
    subjectId: 'mathematics',
    subjectName: 'Mathematics',
    category: 'WAEC-Style',
    difficulty: 'Mixed',
    questionIds: ['math-1', 'math-2', 'math-3', 'math-4', 'math-5', 'math-6', 'math-7', 'math-8', 'math-9', 'math-10'],
    answers: {
      'math-1': 0, 'math-2': 0, 'math-3': 1, 'math-4': 0, 'math-5': 0,
      'math-6': 2, 'math-7': 0, 'math-8': 0, 'math-9': 1, 'math-10': 0,
    },
    markedForReview: ['math-3'],
    totalQuestions: 10,
    correctCount: 7,
    wrongCount: 3,
    unansweredCount: 0,
    scorePercentage: 70,
    grade: 'B2',
    timeUsedSeconds: 432,
    totalDurationSeconds: 600,
    xpEarned: 110,
    reviewedMistakes: true,
    completedAt: '2026-11-23T15:10:00Z',
  },
  {
    id: 'att-seed-2',
    userId: 'student-demo-1',
    subjectId: 'physics',
    subjectName: 'Physics',
    category: 'JAMB-Style',
    difficulty: 'Medium',
    questionIds: ['phy-1', 'phy-2', 'phy-3', 'phy-4', 'phy-5', 'phy-6', 'phy-7', 'phy-8', 'phy-9', 'phy-10'],
    answers: {
      'phy-1': 0, 'phy-2': 0, 'phy-3': 0, 'phy-4': 0, 'phy-5': 0,
      'phy-6': 0, 'phy-7': 0, 'phy-8': 0, 'phy-9': 2, 'phy-10': 0,
    },
    markedForReview: [],
    totalQuestions: 10,
    correctCount: 9,
    wrongCount: 1,
    unansweredCount: 0,
    scorePercentage: 90,
    grade: 'A1',
    timeUsedSeconds: 388,
    totalDurationSeconds: 600,
    xpEarned: 165,
    reviewedMistakes: true,
    completedAt: '2026-11-25T16:45:00Z',
  },
  {
    id: 'att-seed-3',
    userId: 'student-demo-1',
    subjectId: 'english',
    subjectName: 'English Language',
    category: 'School Mock',
    difficulty: 'Mixed',
    questionIds: ['eng-1', 'eng-2', 'eng-3', 'eng-4', 'eng-5', 'eng-6', 'eng-7', 'eng-8', 'eng-9', 'eng-10'],
    answers: {
      'eng-1': 0, 'eng-2': 0, 'eng-3': 0, 'eng-4': 1, 'eng-5': 0,
      'eng-6': 0, 'eng-7': 0, 'eng-8': 2, 'eng-9': 0, 'eng-10': 0,
    },
    markedForReview: ['eng-8'],
    totalQuestions: 10,
    correctCount: 8,
    wrongCount: 2,
    unansweredCount: 0,
    scorePercentage: 80,
    grade: 'A1',
    timeUsedSeconds: 350,
    totalDurationSeconds: 600,
    xpEarned: 140,
    reviewedMistakes: false,
    completedAt: '2026-11-26T17:20:00Z',
  },
];

/**
 * Storage Repository Abstraction
 * Currently backed by localStorage. Designed with clean entity methods
 * so Firebase Auth + Firestore collections can replace this layer cleanly.
 */
export const storageService = {
  initDefaults() {
    if (!localStorage.getItem(KEYS.USERS)) {
      localStorage.setItem(KEYS.USERS, JSON.stringify([DEMO_STUDENT_PROFILE, DEMO_ADMIN_PROFILE]));
    }
    if (!localStorage.getItem(KEYS.PASSWORDS)) {
      localStorage.setItem(
        KEYS.PASSWORDS,
        JSON.stringify({
          'tunde.adeyemi@acecbt.edu': 'student123',
          'admin@acecbt.edu': 'admin123',
        })
      );
    }
    if (!localStorage.getItem(KEYS.SUBJECTS)) {
      localStorage.setItem(KEYS.SUBJECTS, JSON.stringify(INITIAL_SUBJECTS));
    }
    if (!localStorage.getItem(KEYS.QUESTIONS)) {
      localStorage.setItem(KEYS.QUESTIONS, JSON.stringify(INITIAL_QUESTIONS));
    }
    if (!localStorage.getItem(KEYS.ATTEMPTS)) {
      localStorage.setItem(KEYS.ATTEMPTS, JSON.stringify(SEED_ATTEMPTS));
    }
    if (!localStorage.getItem(KEYS.NOTIFICATIONS)) {
      localStorage.setItem(KEYS.NOTIFICATIONS, JSON.stringify(INITIAL_NOTIFICATIONS));
    }
    if (!localStorage.getItem(KEYS.ANNOUNCEMENTS)) {
      localStorage.setItem(KEYS.ANNOUNCEMENTS, JSON.stringify(INITIAL_ANNOUNCEMENTS));
    }
    if (!localStorage.getItem(KEYS.GLOBAL_SETTINGS)) {
      localStorage.setItem(KEYS.GLOBAL_SETTINGS, JSON.stringify(DEFAULT_GLOBAL_SETTINGS));
    }
  },

  getTheme(): 'light' | 'dark' {
    const saved = localStorage.getItem(KEYS.THEME);
    if (saved === 'dark' || saved === 'light') return saved;
    return 'light';
  },

  setTheme(theme: 'light' | 'dark') {
    localStorage.setItem(KEYS.THEME, theme);
  },

  getUsers(): UserProfile[] {
    return safeParse<UserProfile[]>(localStorage.getItem(KEYS.USERS), [DEMO_STUDENT_PROFILE, DEMO_ADMIN_PROFILE]);
  },

  saveUsers(users: UserProfile[]) {
    localStorage.setItem(KEYS.USERS, JSON.stringify(users));
  },

  getPasswords(): Record<string, string> {
    return safeParse<Record<string, string>>(localStorage.getItem(KEYS.PASSWORDS), {});
  },

  savePasswords(passwords: Record<string, string>) {
    localStorage.setItem(KEYS.PASSWORDS, JSON.stringify(passwords));
  },

  getCurrentUserId(): string | null {
    return localStorage.getItem(KEYS.CURRENT_USER_ID);
  },

  setCurrentUserId(userId: string | null) {
    if (userId) {
      localStorage.setItem(KEYS.CURRENT_USER_ID, userId);
    } else {
      localStorage.removeItem(KEYS.CURRENT_USER_ID);
    }
  },

  getSubjects(): Subject[] {
    return safeParse<Subject[]>(localStorage.getItem(KEYS.SUBJECTS), INITIAL_SUBJECTS);
  },

  saveSubjects(subjects: Subject[]) {
    localStorage.setItem(KEYS.SUBJECTS, JSON.stringify(subjects));
  },

  getQuestions(): Question[] {
    return safeParse<Question[]>(localStorage.getItem(KEYS.QUESTIONS), INITIAL_QUESTIONS);
  },

  saveQuestions(questions: Question[]) {
    localStorage.setItem(KEYS.QUESTIONS, JSON.stringify(questions));
  },

  getAttempts(): ExamAttempt[] {
    return safeParse<ExamAttempt[]>(localStorage.getItem(KEYS.ATTEMPTS), SEED_ATTEMPTS);
  },

  saveAttempts(attempts: ExamAttempt[]) {
    localStorage.setItem(KEYS.ATTEMPTS, JSON.stringify(attempts));
  },

  getActiveExam(): ActiveExamSession | null {
    return safeParse<ActiveExamSession | null>(localStorage.getItem(KEYS.ACTIVE_EXAM), null);
  },

  saveActiveExam(session: ActiveExamSession | null) {
    if (session) {
      localStorage.setItem(KEYS.ACTIVE_EXAM, JSON.stringify(session));
    } else {
      localStorage.removeItem(KEYS.ACTIVE_EXAM);
    }
  },

  getNotifications(): NotificationItem[] {
    return safeParse<NotificationItem[]>(localStorage.getItem(KEYS.NOTIFICATIONS), INITIAL_NOTIFICATIONS);
  },

  saveNotifications(items: NotificationItem[]) {
    localStorage.setItem(KEYS.NOTIFICATIONS, JSON.stringify(items));
  },

  getAnnouncements(): Announcement[] {
    return safeParse<Announcement[]>(localStorage.getItem(KEYS.ANNOUNCEMENTS), INITIAL_ANNOUNCEMENTS);
  },

  saveAnnouncements(items: Announcement[]) {
    localStorage.setItem(KEYS.ANNOUNCEMENTS, JSON.stringify(items));
  },

  getGlobalSettings(): GlobalExamSettings {
    return safeParse<GlobalExamSettings>(localStorage.getItem(KEYS.GLOBAL_SETTINGS), DEFAULT_GLOBAL_SETTINGS);
  },

  saveGlobalSettings(settings: GlobalExamSettings) {
    localStorage.setItem(KEYS.GLOBAL_SETTINGS, JSON.stringify(settings));
  },

  getFlashcardsStudiedCount(): number {
    return Number(localStorage.getItem(KEYS.FLASHCARDS_STUDIED) || '0');
  },

  incrementFlashcardsStudied(): number {
    const next = this.getFlashcardsStudiedCount() + 1;
    localStorage.setItem(KEYS.FLASHCARDS_STUDIED, String(next));
    return next;
  },

  getPracticeAnsweredCount(): number {
    return Number(localStorage.getItem(KEYS.PRACTICE_ANSWERED) || '0');
  },

  incrementPracticeAnswered(): number {
    const next = this.getPracticeAnsweredCount() + 1;
    localStorage.setItem(KEYS.PRACTICE_ANSWERED, String(next));
    return next;
  },

  resetAllData() {
    Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
    this.initDefaults();
  },
};
