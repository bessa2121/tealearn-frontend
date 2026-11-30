import { Route, Routes } from "react-router-dom";

import { ProtectedLayout } from "@/layouts/ProtectedLayout";
import { AdaptationPage } from "@/pages/adaptations/AdaptationPage";
import { LoginPage } from "@/pages/auth/LoginPage";
import { DashboardPage } from "@/pages/dashboard/DashboardPage";
import { MaterialDetailsPage } from "@/pages/materials/MaterialDetailsPage";
import { MaterialPage } from "@/pages/materials/MaterialPage";
import { NotFoundPage } from "@/pages/not-found/NotFoundPage";
import { ProfilePage } from "@/pages/profile/ProfilePage";

import { ProtectedRoute } from "./ProtectedRoute";

export function AppRoutes() {
  return (
    <Routes>
      {/* Pública */}
      <Route path="/login" element={<LoginPage />} />

      {/* Privadas */}
      <Route
        element={
          <ProtectedRoute>
            <ProtectedLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<DashboardPage />} />
        <Route path="/materials" element={<MaterialPage />} />
        <Route path="/materials/:id" element={<MaterialDetailsPage />} />
        <Route path="/adaptations" element={<AdaptationPage />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Route>

      {/* 404 */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
