import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import LoginPage from "@/pages/LoginPage";
import RegisterPage from "@/pages/RegisterPage";
import CitizenDashboard from "@/pages/CitizenDashboard";
import AuthorityDashboard from "@/pages/AuthorityDashboard";
import NotFound from "@/pages/NotFound";
import ReportIssuePage from "@/pages/ReportIssuePage";
import MyComplaintsPage from "@/pages/MyComplaintsPage";
import CommunityIssuesPage from "@/pages/CommunityIssuesPage";
import MapViewPage from "@/pages/MapViewPage";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route
              path="/citizen"
              element={
                <ProtectedRoute requiredRole="citizen">
                  <CitizenDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/community-issues"
              element={
                <ProtectedRoute requiredRole="citizen">
                  <CommunityIssuesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-complaints"
              element={
                <ProtectedRoute requiredRole="citizen">
                  <MyComplaintsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/report-issue"
              element={
                <ProtectedRoute requiredRole="citizen">
                  <ReportIssuePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/map-view"
              element={
                <ProtectedRoute requiredRole="authority">
                  <MapViewPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/authority"
              element={
                <ProtectedRoute requiredRole="authority">
                  <AuthorityDashboard />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
