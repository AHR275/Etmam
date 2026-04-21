import { Routes, Route } from "react-router-dom";
import { RequireAuth } from "./RequireAuth";

import Home from "../ui/pages/home";
import Login from "../ui/pages/login";
import Dashboard from "../ui/pages/dashboard";
import NotFound from "../ui/pages/notfound";
import Forbidden from "../ui/pages/forbidden";
import Profile from "../ui/pages/profile";

import TodayTasks from "../ui/pages/dashboardPages/todayTasksPage";
import EvaluationTracker from "../ui/pages/dashboardPages/evaluationTrackerPage";
import WeeklyTasks from "../ui/pages/dashboardPages/weeklyTasksPage";
import MonthlyTasks from "../ui/pages/dashboardPages/monthlyTasksPage";
import CategoryTasks from "../ui/pages/dashboardPages/categoryTasksPage";
import CategoriesTasks from "../ui/pages/dashboardPages/CategoriesTasksPage";
import Index from "../ui/pages/dashboardPages";

import PlansPage from "../ui/pages/dashboardPages/plansPages";
import PlanLayout from "../ui/pages/dashboardPages/plansLaoyout";
import PlanDetailsPage from "../ui/pages/dashboardPages/plansPages/planDetailPage";
import PlanWhiteboardPage from "../ui/pages/dashboardPages/plansPages/plan-whiteboard";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/403" element={<Forbidden />} />

      <Route >
        <Route path="/dashboard" element={<Dashboard />}>
          <Route index element={<Index />} />
          <Route path="today" element={<TodayTasks />} />
          <Route path="evaluation" element={<EvaluationTracker />} />
          <Route path="weekly" element={<WeeklyTasks />} />
          <Route path="monthly" element={<MonthlyTasks />} />
          <Route path="category" element={<CategoryTasks />} />
          <Route path="categories" element={<CategoriesTasks />} />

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
