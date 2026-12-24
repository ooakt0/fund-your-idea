import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Ideas from './pages/Ideas';
import IdeaDetails from './pages/IdeaDetails';
import HowItWorks from './pages/HowItWorks';
import NewIdea from './pages/NewIdea';
import Messages from './pages/Messages';
import { ForgotPassword, ResetPassword } from './pages/PasswordPages';
import { useAuthStore, startAuth } from './store/authStore';
import { useMessagesStore } from './store/messagesStore';
import { useIdeasStore } from './store/ideasStore';
import { isDemo } from './supabaseClient';

startAuth();

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, ready } = useAuthStore();
  if (!ready) return null;
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
};

const App: React.FC = () => {
  const { user, ready } = useAuthStore();

  // Reload when someone signs in or out, because what they can see changes.
  useEffect(() => {
    if (!ready) return;
    useIdeasStore.getState().loadIdeas();
    useIdeasStore.getState().loadSaved();
    useMessagesStore.getState().load().catch(() => undefined);
  }, [user?.id, ready]);

  return (
    <Router>
      <div className="flex flex-col min-h-screen">
        {isDemo && (
          <p className="relative z-[60] bg-gray-900 text-white text-center text-sm px-4 py-2">
            Demo by <a className="underline" href="https://ooaktech.com">Ooaktech</a>. The people, ideas and amounts are samples, and no money changes hands.
          </p>
        )}
        <Header />
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/how-it-works" element={<HowItWorks />} />
            <Route path="/ideas" element={<Ideas />} />
            <Route path="/ideas/new" element={<ProtectedRoute><NewIdea /></ProtectedRoute>} />
            <Route path="/ideas/:id/edit" element={<ProtectedRoute><NewIdea /></ProtectedRoute>} />
            <Route path="/messages" element={<ProtectedRoute><Messages /></ProtectedRoute>} />
            {!isDemo && <Route path="/forgot-password" element={<ForgotPassword />} />}
            {!isDemo && <Route path="/reset-password" element={<ResetPassword />} />}
            <Route path="/ideas/:id" element={<IdeaDetails />} />
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } 
            />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
};

export default App;