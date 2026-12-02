import React from 'react';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { useKioskIdle } from './hooks/useKioskIdle';
import { Admin } from './pages/Admin';
import { GamePage } from './pages/GamePage';
import { Leaderboard } from './pages/Leaderboard';
import { Lobby } from './pages/Lobby';
import { Nickname } from './pages/Nickname';
import { NotFound } from './pages/NotFound';
import { Result } from './pages/Result';
import { Rules } from './pages/Rules';

const AppRoutes: React.FC = () => {
  const location = useLocation();
  useKioskIdle();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Lobby />} />
        <Route path="/nickname" element={<Nickname />} />
        <Route path="/play/:gameId" element={<GamePage />} />
        <Route path="/result" element={<Result />} />
        <Route path="/leaderboard" element={<Leaderboard />} />
        <Route path="/rules" element={<Rules />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AnimatePresence>
  );
};

export const App: React.FC = () => {
  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AppProvider>
    </MotionConfig>
  );
};

export default App;
