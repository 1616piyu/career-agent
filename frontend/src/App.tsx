import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import Resume from "./pages/Resume";
import JobAnalysis from "./pages/JobAnalysis";
import Navbar from "./components/Navbar";

function AppContent() {
  const location = useLocation();

  const publicPages = [
    "/",
    "/login",
    "/register",
  ];

  const showNavbar = !publicPages.includes(location.pathname);

  return (
    <>
      {showNavbar && <Navbar />}

      <main className="ca-app-content">
        <Routes>
          {/* Public pages */}
          <Route path="/" element={<Landing />} />

          <Route path="/login" element={<Login />} />

          <Route path="/register" element={<Register />} />

          {/* Career workspace */}
          <Route path="/dashboard" element={<Dashboard />} />

          <Route path="/profile" element={<Profile />} />

          <Route path="/resume" element={<Resume />} />

          {/* Job intelligence */}
          <Route
            path="/jobs/analyze"
            element={<JobAnalysis />}
          />
        </Routes>
      </main>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
