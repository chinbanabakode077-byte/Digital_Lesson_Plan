import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import DashboardLayout from './layouts/DashboardLayout';
import OverviewPage from './pages/dashboard/OverviewPage';
import PlansPage from './pages/dashboard/PlansPage';
import PlanDetailPage from './pages/dashboard/PlanDetailPage';
import CreateEditPlanPage from './pages/dashboard/CreateEditPlanPage';
import { ReviewQueuePage, ReviewPlanPage } from './pages/dashboard/ReviewPages';
import UsersPage from './pages/dashboard/UsersPage';
import SearchPage from './pages/dashboard/SearchPage';

import './layouts/DashboardLayout.css';

const App = () => (
  <BrowserRouter>
    <AuthProvider>
      <Routes>
        {/* Public */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />

        {/* Protected dashboard shell */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          {/* Shared */}
          <Route index                   element={<OverviewPage />} />
          <Route path="plans"            element={<PlansPage />} />
          <Route path="plans/:id"        element={<PlanDetailPage />} />
          <Route path="search"           element={<SearchPage />} />

          {/* Teacher only */}
          <Route path="create"           element={<ProtectedRoute roles={['Teacher']}><CreateEditPlanPage /></ProtectedRoute>} />
          <Route path="plans/:id/edit"   element={<ProtectedRoute roles={['Teacher']}><CreateEditPlanPage /></ProtectedRoute>} />

          {/* HOD only */}
          <Route path="review"           element={<ProtectedRoute roles={['HOD']}><ReviewQueuePage /></ProtectedRoute>} />
          <Route path="review/:id"       element={<ProtectedRoute roles={['HOD']}><ReviewPlanPage /></ProtectedRoute>} />

          {/* HOD + Principal */}
          <Route path="users"            element={<ProtectedRoute roles={['HOD', 'Principal']}><UsersPage /></ProtectedRoute>} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  </BrowserRouter>
);

export default App;