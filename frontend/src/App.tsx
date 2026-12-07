import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { Navbar } from "./components/Navbar";
import { GrillHome } from "./pages/GrillHome";
import { ExpertsPage } from "./pages/ExpertsPage";
import { CommunityPage } from "./pages/CommunityPage";
import { ProfilePage } from "./pages/ProfilePage";
import { ExamRoomPage } from "./pages/ExamRoomPage";
import { AdminDashboardPage } from "./pages/AdminDashboardPage";
import { RouteVisitTracker } from "./services/visitTracker";

const AppLayout = () => {
  const location = useLocation();
  const isExamFocusMode = location.pathname.startsWith("/exam/");

  return (
    <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F]">
      <RouteVisitTracker />
      {!isExamFocusMode && <Navbar />}
      <Routes>
        <Route path="/" element={<GrillHome />} />
        <Route path="/experts" element={<ExpertsPage />} />
        <Route path="/community" element={<CommunityPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/exam/:examId" element={<ExamRoomPage />} />
        <Route path="/admin-dashboard" element={<AdminDashboardPage />} />
      </Routes>
    </div>
  );
};

export function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}

export default App;