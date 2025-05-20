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
import { useAuthStore, initializeAuthStore } from './store/authStore';
import { supabase } from './supabaseClient';

const App: React.FC = () => {
  const { isAuthenticated } = useAuthStore();
  
  // Initialize auth state from localStorage
  useEffect(() => {
    initializeAuthStore();
  }, []);
  
  // Protected route component
  const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
    if (!isAuthenticated) {
      return <Navigate to="/login" />;
    }
    return <>{children}</>;
  };

  // Example function to fetch ideas (replace Firestore with Supabase)
  async function fetchIdeas() {
    // const querySnapshot = await getDocs(collection(db, 'ideas'));
    // const ideas = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    // return ideas;

    const { data, error } = await supabase
      .from('ideas')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  }

  return (
    <Router>
      <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/how-it-works" element={<HowItWorks />} />
            <Route path="/ideas" element={<Ideas />} />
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