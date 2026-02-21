import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "../auth/Login";
import ProtectedRoute from "../auth/ProtectedRoute";

// Pages (temporaires si vides)
import CalendarView from "../pages/kine/CalendarView";
import DesiderataPage from "../pages/kine/DesiderataPage";
import DesiderataCoord from "../pages/kine/DesiderataPage";
import Dashboard from "../pages/coordinateur/Dashboard";
import Layout from "../components/Layout";
import Gardes from "../pages/kine/Gardes";
import PlanningEditor from "../pages/coordinateur/PlanningEditor";
import CreateKine from "../pages/coordinateur/CreateKine";
import GardesCoordo from "../pages/coordinateur/Gardes";
import { Create } from "@mui/icons-material";

function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Route par défaut */}
        <Route path="/" element={<Navigate to="/login" />} />

        {/* Login */}
        <Route path="/login" element={<Login />} />


        {/* 🔐 Routes KINÉ */}
        <Route
          path="/kine/calendar"
          element={
            <ProtectedRoute allowedRoles={["KINE"]}>
              <Layout>
                <CalendarView />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/kine/gardes"
          element={
            <ProtectedRoute allowedRoles={["KINE"]}>
              <Layout>
                <Gardes />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/kine/desiderata"
          element={
            <ProtectedRoute allowedRoles={["KINE"]}>
              <Layout>
                <DesiderataPage />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* 🔐 Routes COORDINATEUR */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute allowedRoles={["COORDINATEUR"]}>
              <Layout>
                <Dashboard />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/planning"
          element={
            <ProtectedRoute allowedRoles={["COORDINATEUR"]}>
              <Layout>
                <PlanningEditor />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/calendar"
          element={
            <ProtectedRoute allowedRoles={["COORDINATEUR"]}>
              <Layout>
                <CalendarView />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/addkine"
          element={
            <ProtectedRoute allowedRoles={["COORDINATEUR"]}>
              <Layout>
                <CreateKine />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/gardes"
          element={
            <ProtectedRoute allowedRoles={["COORDINATEUR"]}>
              <Layout>
                <GardesCoordo />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/desideratas"
          element={
            <ProtectedRoute allowedRoles={["COORDINATEUR"]}>
              <Layout>
                <DesiderataCoord />
              </Layout>
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRouter;
