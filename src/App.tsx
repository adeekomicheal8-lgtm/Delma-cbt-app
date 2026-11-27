import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { WelcomeScreen } from './components/WelcomeScreen';
import { Layout } from './components/Layout';
import { DashboardHome } from './components/DashboardHome';
import { SubjectsView } from './components/SubjectsView';
import { ExamSetupView } from './components/ExamSetupView';
import { ExamRunner } from './components/ExamRunner';
import { ExamResultsView } from './components/ExamResultsView';
import { AnswerReviewView } from './components/AnswerReviewView';
import { PracticeView } from './components/PracticeView';
import { StudyMaterialsView } from './components/StudyMaterialsView';
import { PastQuestionsView } from './components/PastQuestionsView';
import { LeaderboardView } from './components/LeaderboardView';
import { ProfileView } from './components/ProfileView';
import { SettingsView } from './components/SettingsView';
import { AdminPanelView } from './components/AdminPanelView';

const AppRouter: React.FC = () => {
  const { currentUser, route } = useApp();

  if (!currentUser) {
    return <WelcomeScreen />;
  }

  const renderPage = () => {
    switch (route) {
      case 'home':
        return <DashboardHome />;
      case 'take-exam':
        return <ExamSetupView />;
      case 'exam-runner':
        return <ExamRunner />;
      case 'exam-results':
        return <ExamResultsView />;
      case 'answer-review':
        return <AnswerReviewView />;
      case 'practice':
        return <PracticeView />;
      case 'subjects':
        return <SubjectsView />;
      case 'past-questions':
        return <PastQuestionsView />;
      case 'study-materials':
        return <StudyMaterialsView />;
      case 'leaderboard':
        return <LeaderboardView />;
      case 'profile':
        return <ProfileView />;
      case 'settings':
        return <SettingsView />;
      case 'admin':
        return <AdminPanelView />;
      default:
        return <DashboardHome />;
    }
  };

  return <Layout>{renderPage()}</Layout>;
};

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}
