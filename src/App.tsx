import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './lib/auth';
import { UpdateBanner } from './components/UpdateBanner';
import Home from './pages/Home';
import { ParentHome, ParentStudent } from './pages/Parent';
import { ControlCenterPage } from './pages/ControlCenter';
import PlacementRun from './pages/PlacementRun';
import { LessonRunPage, RoadmapPage } from './pages/Roadmap';
import { ChallengePage, MathPage, StudentHub, TechPage, UmsPage } from './pages/StudentArea';
import StudentLogin from './pages/StudentLogin';
import TechC1Page from './pages/TechC1';
import TechC2Page from './pages/TechC2';
import GuideScratchPage from './pages/GuideScratch';
import UmsRun from './pages/UmsRun';

function StudentOnly({ children }: { children: React.ReactNode }) {
  const { ready, role } = useAuth();
  if (!ready) return null;
  return role === 'student' ? <>{children}</> : <Navigate to="/" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <UpdateBanner />
      <HashRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login/:slug" element={<StudentLogin />} />
          <Route path="/s" element={<StudentOnly><StudentHub /></StudentOnly>} />
          <Route path="/s/math" element={<StudentOnly><MathPage /></StudentOnly>} />
          <Route path="/s/lo-trinh" element={<StudentOnly><RoadmapPage /></StudentOnly>} />
          <Route path="/s/lo-trinh/:lessonId" element={<StudentOnly><LessonRunPage /></StudentOnly>} />
          <Route path="/s/tech" element={<StudentOnly><TechPage /></StudentOnly>} />
          <Route path="/s/tech/c1" element={<StudentOnly><TechC1Page /></StudentOnly>} />
          <Route path="/s/tech/c2" element={<StudentOnly><TechC2Page /></StudentOnly>} />
          <Route path="/s/challenge" element={<StudentOnly><ChallengePage /></StudentOnly>} />
          <Route path="/s/ums" element={<StudentOnly><UmsPage /></StudentOnly>} />
          <Route path="/s/ums/:weekId/:sessionId" element={<StudentOnly><UmsRun /></StudentOnly>} />
          <Route path="/s/test/:partId" element={<StudentOnly><PlacementRun /></StudentOnly>} />
          <Route path="/huong-dan/scratch" element={<GuideScratchPage />} />
          <Route path="/huong-dan/scratch/:n" element={<GuideScratchPage />} />
          <Route path="/parent" element={<ParentHome />} />
          <Route path="/parent/s/:sid" element={<ParentStudent />} />
          <Route path="/parent/center" element={<ControlCenterPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </HashRouter>
    </AuthProvider>
  );
}
