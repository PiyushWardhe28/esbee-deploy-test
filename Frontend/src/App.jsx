import { Routes, Route, Outlet, useLocation, Navigate } from 'react-router-dom';
import React, { useState } from 'react';
import Home from './pages/Home';
import ProjectActivities from './pages/ProjectActivities';
import ActivityForm from './pages/ActivityForm';
import Navbar from "./components/Navbar";
import TeamDetails from './pages/TeamDetails';
import './index.css';
import ActivityDetailsPage from './pages/ActivityDetailsPage';
import CustomerDetails from './pages/CustomerDetails';
import ProjectList from './pages/ProjectList';
import CFTDetails from './pages/CFTDetails';
import FeasibilityStudyPage from './pages/FeasibilityStudyPage';
import Login from './pages/Login';
import { AuthContext } from './context/AuthContext';
import DesignNDevPage from './pages/DesignNDevPage';
import RoadmapPage from './pages/RoadmapPage';
import Demo from './pages/Demo';
import ProjectFollowUpPage from './pages/ProjectFollowUpPage';
import TaskAssignmentPage from './pages/TaskAssignmentPage';
import DesignReview from './pages/DesignReview';
import ProjectRunningReview from './pages/ProjectRunningReview';

function RequireAuth() {
  const { token } = React.useContext(AuthContext);
  const location = useLocation();
  if (!token && location.pathname !== '/login') {
    return <Navigate to="/login" replace />;
  }
  return <Outlet />;
}

function App() {
  const [token, setToken] = useState(() => sessionStorage.getItem('token'));
  const location = useLocation(); // Add this line to get current location

  return (
    <AuthContext.Provider value={{ token, setToken }}>
      <div style={{ position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'relative', zIndex: 1 }}>
          {/* Only show Navbar if authenticated AND not on /about route */}
          {token && location.pathname !== '/about' && <Navbar setToken={setToken} />}
          <div className="p-6">
            <Routes>
              <Route path="/" element={<Demo />} />
              <Route path="/login" element={<Login setToken={setToken} />} />
              <Route element={<RequireAuth />}>
                <Route path="/home" element={<Home />} />
                <Route path="/project/:projectId/activities" element={<ProjectActivities />} />
                <Route path="/project/:projectId/add-activity" element={<ActivityForm />} />
                <Route path="/team-details" element={<TeamDetails />} />
                <Route path="/activity/:activityId" element={<ActivityDetailsPage />} />
                <Route path="/customer-details" element={<CustomerDetails />} />
                <Route path="/project-list" element={<ProjectList />} />
                <Route path="/project-list/customer" element={<ProjectList filter="customer" />} />
                <Route path="/project-list/engineer" element={<ProjectList filter="engineer" />} />
                <Route path="/project-list/segment" element={<ProjectList filter="segment" />} />
                <Route path="/cft-team" element={<CFTDetails />} />
                <Route path="/activities/:activityId/feasibility-study" element={<FeasibilityStudyPage />} />
                <Route path="/activities/:activityId/design-dev-plan" element={<DesignNDevPage />} />
                <Route path="/activities/:activityId/design-review" element={<DesignReview />} />
                <Route path="/roadmap" element={<RoadmapPage />} />
                <Route path="/roadmap/:projectId" element={<RoadmapPage />} />
                <Route path="/about" element={<Demo />} />
                <Route path="/project-follow-up" element={<ProjectFollowUpPage />} />
                <Route path="/tasks" element={<TaskAssignmentPage />} />
                <Route path="/project-running-review" element={<ProjectRunningReview />} />
              </Route>
            </Routes>
          </div>
        </div>
      </div>
    </AuthContext.Provider>
  );
}

export default App;