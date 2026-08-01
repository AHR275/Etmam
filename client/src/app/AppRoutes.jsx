import { Routes, Route } from "react-router-dom";
import { RequireAuth } from "./RequireAuth";

import Home from "../pages/home";
import Login from "../pages/login";
import Dashboard from "../pages/dashboard";
import NotFound from "../pages/notfound";
import Forbidden from "../pages/forbidden";
import Profile from "../pages/profile";

import TodayTasks from "../pages/dashboardPages/todayTasksPage";
import EvaluationTracker from "../pages/dashboardPages/evaluationTrackerPage";
import WeeklyTasks from "../pages/dashboardPages/weeklyTasksPage";
import MonthlyTasks from "../pages/dashboardPages/monthlyTasksPage";
import CategoryTasks from "../pages/dashboardPages/categoryTasksPage";
import CategoriesTasks from "../pages/dashboardPages/CategoriesTasksPage";
import Index from "../pages/dashboardPages";
// import Teams from "../pages/dashboardPages/teamsPages/teams";
import TeamDashboard from "../pages/dashboardPages/teamsPages/teamDashboard";
import TeamsLayout from "../pages/dashboardPages/teamsPages/teamsLayout";
import Teams from "../pages/dashboardPages/teamsPages/teams";
// import TeamLayout from "../components/teams/teamDashboard/TeamLayout";

import PlansPage from "../pages/dashboardPages/plansPages";
import PlanLayout from "../pages/dashboardPages/plansLaoyout";
import PlanDetailsPage from "../pages/dashboardPages/plansPages/planDetailPage";
import PlanWhiteboardPage from "../pages/dashboardPages/plansPages/plan-whiteboard";
import InvitationPage from "../pages/dashboardPages/teamsPages/invitationPage";


export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/403" element={<Forbidden />} />

      <Route element={<RequireAuth />}>
        <Route path="/dashboard" element={<Dashboard />}>
          <Route index element={<Index />} />
          <Route path="today" element={<TodayTasks />} />
          <Route path="evaluation" element={<EvaluationTracker />} />
          <Route path="weekly" element={<WeeklyTasks />} />
          <Route path="monthly" element={<MonthlyTasks />} />
          <Route path="category" element={<CategoryTasks />} />
          <Route path="categories" element={<CategoriesTasks />} />

          <Route path="teams" element={<TeamsLayout />} >
            <Route index element={<Teams/>}/>
            <Route path="team/:id" element={<TeamDashboard/>}/>
            <Route path="invitations/:token" element={<InvitationPage/>}/>
          </Route>

          <Route path="plans" element={<PlanLayout />}>
            <Route index element={<PlansPage />} />

            <Route path=":planId" >
              <Route index element={<PlanDetailsPage />} />
              <Route path="whiteboard" element={<PlanWhiteboardPage />} />
            </Route>
          </Route>
        </Route>

        <Route path="/profile" element={<Profile />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
