import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import ProblemStatementPage from './pages/ProblemStatementPage';
import DecomposerMethodPage from './pages/DecomposerMethodPage';
import HowItWorksPage from './pages/HowItWorksPage';
import BenefitsPage from './pages/BenefitsPage';
import CostComparisonPage from './pages/CostComparisonPage';
import CalculatorPage from './pages/CalculatorPage';
import FarmerRegisterPage from './pages/FarmerRegisterPage';
import FarmerLoginPage from './pages/FarmerLoginPage';
import FarmerDashboardPage from './pages/FarmerDashboardPage';
import FarmerProfilePage from './pages/FarmerProfilePage';
import FarmingRecordsPage from './pages/FarmingRecordsPage';
import FeedbackPage from './pages/FeedbackPage';
import ContactPage from './pages/ContactPage';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminDashboardPage from './pages/AdminDashboardPage';

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col bg-[#f6f8f4]">
        <Navbar />
        <div className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/problem" element={<ProblemStatementPage />} />
            <Route path="/decomposer-method" element={<DecomposerMethodPage />} />
            <Route path="/how-it-works" element={<HowItWorksPage />} />
            <Route path="/benefits" element={<BenefitsPage />} />
            <Route path="/cost-comparison" element={<CostComparisonPage />} />
            <Route path="/calculator" element={<CalculatorPage />} />
            <Route path="/register" element={<FarmerRegisterPage />} />
            <Route path="/login" element={<FarmerLoginPage />} />
            <Route path="/feedback" element={<FeedbackPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/admin/login" element={<AdminLoginPage />} />

            {/* Farmer Protected Routes */}
            <Route
              path="/farmer/dashboard"
              element={
                <ProtectedRoute allowedRoles={['farmer']}>
                  <FarmerDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/farmer/profile"
              element={
                <ProtectedRoute allowedRoles={['farmer']}>
                  <FarmerProfilePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/farmer/records"
              element={
                <ProtectedRoute allowedRoles={['farmer']}>
                  <FarmingRecordsPage />
                </ProtectedRoute>
              }
            />

            {/* Admin Protected Route */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboardPage />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;
