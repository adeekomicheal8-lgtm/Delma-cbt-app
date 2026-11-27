export type Difficulty = 'Easy' | 'Medium' | 'Hard';
export type DifficultyFilter = Difficulty | 'Mixed';
export type ExamCategory =
  | 'School Mock'
  | 'WAEC-Style'
  | 'NECO-Style'
  | 'JAMB-Style'
  | 'Practice';

export type AppRoute =
  | 'home'
  | 'take-exam'
  | 'exam-runner'
  | 'exam-results'
  | 'answer-review'
  | 'practice'
  | 'subjects'
  | 'past-questions'
  | 'study-materials'
  | 'leaderboard'
  | 'profile'
  | 'settings'
  | 'admin';

export type UserRole = 'student' | 'admin';

export interface UserProfile {
  id: string;
  fullName: string;
  username: string;
  email: string;
  avatarUrl: string;
  grade: string;
  schoolName?: string;
  role: UserRole;
  isGuest?: boolean;
  xp: number;
  streakDays: number;
  lastStudyDate: string; // YYYY-MM-DD
  todayQuestionsAnswered: number;
  todayStudyMinutes: number;
  dailyQuestionGoal: number;
  targetAverageScore: number;
  unlockedAchievementIds: string[];
  completedChallengeIds: string[];
  soundEnabled: boolean;
  status: 'active' | 'suspended';
  joinedAt: string;
}

export interface Subject {
  id: string;
  name: string;
  shortName: string;
  iconName: string;
  color: string; // Hex accent for icon/chart
  description: string;
  topics: string[];
}

export interface Question {
  id: string;
  questionText: string;
  subjectId: string;
  topic: string;
  difficulty: Difficulty;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  imageUrl?: string;
  examType: ExamCategory;
  year?: number;
  isGeneratedPractice?: boolean;
}

export interface ExamConfig {
  subjectId: string; // 'all' or specific subject id
  category: ExamCategory | 'All';
  questionCount: 10 | 20 | 40 | 50 | 100;
  durationMinutes: number;
  difficulty: DifficultyFilter;
  mode: 'exam' | 'practice';
  topic?: string;
  year?: number;
}

export interface ActiveExamSession {
  id: string;
  config: ExamConfig;
  questionIds: string[];
  answers: Record<string, number>; // questionId -> optionIndex
  markedForReview: string[];
  currentIndex: number;
  remainingSeconds: number;
  totalSeconds: number;
  startedAt: string;
}

export interface ExamAttempt {
  id: string;
  userId: string;
  subjectId: string;
  subjectName: string;
  category: string;
  difficulty: DifficultyFilter;
  questionIds: string[];
  answers: Record<string, number>;
  markedForReview: string[];
  totalQuestions: number;
  correctCount: number;
  wrongCount: number;
  unansweredCount: number;
  scorePercentage: number;
  grade: string;
  timeUsedSeconds: number;
  totalDurationSeconds: number;
  xpEarned: number;
  reviewedMistakes: boolean;
  completedAt: string;
}

export interface StudyFormula {
  title: string;
  expression: string;
  variables: string;
}

export interface StudyDefinition {
  term: string;
  meaning: string;
}

export interface Flashcard {
  id: string;
  subjectId: string;
  front: string;
  back: string;
  topic: string;
}

export interface TopicMiniQuizItem {
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface StudyNoteSection {
  id: string;
  subjectId: string;
  topic: string;
  summary: string;
  keyPoints: string[];
  revisionChecklist: string[];
  formulas: StudyFormula[];
  definitions: StudyDefinition[];
  diagramUrl?: string;
  miniQuiz: TopicMiniQuizItem[];
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  xpReward: number;
  category: 'exam' | 'streak' | 'mastery' | 'study';
}

export interface DailyChallenge {
  id: string;
  title: string;
  description: string;
  xpReward: number;
  targetCount: number;
  type: 'exam_accurate' | 'review_explanations' | 'flashcards_studied' | 'practice_questions';
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  username: string;
  school: string;
  grade: string;
  avatarUrl: string;
  weeklyXp: number;
  monthlyXp: number;
  totalXp: number;
  averageScore: number;
  streakDays: number;
  badgesCount: number;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'reminder' | 'quiz' | 'streak' | 'achievement' | 'milestone' | 'announcement';
  createdAt: string;
  read: boolean;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  author: string;
  createdAt: string;
  priority: 'normal' | 'important';
}

export interface GlobalExamSettings {
  defaultDurationMinutes: number;
  passMarkPercentage: number;
  antiGuessMinSecondsPerQuestion: number;
  allowGuestMode: boolean;
}
