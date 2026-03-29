import { Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import PrivateRoute from './components/PrivateRoute';
import CollectionPage from './pages/CollectionPage';
import DashboardPage from './pages/DashboardPage';
import LoginPage from './pages/LoginPage';
import NotFoundPage from './pages/NotFoundPage';
import RecordFormPage from './pages/RecordFormPage';
import RegisterPage from './pages/RegisterPage';
import { useAuth } from './context/useAuth';

const App = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen">
      <Navbar />
      <main>
        <Routes>
          <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <LoginPage />} />
          <Route path="/register" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <RegisterPage />} />

          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <DashboardPage />
              </PrivateRoute>
            }
          />
          <Route
            path="/collection"
            element={
              <PrivateRoute>
                <CollectionPage />
              </PrivateRoute>
            }
          />
          <Route
            path="/records/new"
            element={
              <PrivateRoute>
                <RecordFormPage />
              </PrivateRoute>
            }
          />
          <Route
            path="/records/:id/edit"
            element={
              <PrivateRoute>
                <RecordFormPage />
              </PrivateRoute>
            }
          />

          <Route path="/" element={<Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </div>
  );
};

export default App;
