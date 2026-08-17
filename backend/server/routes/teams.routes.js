import express from "express";

import {

  createTeamController,
  updateTeamController,
  deleteTeamController, 

  getTeams,
  getTeam,
  getTeamsBootstrapCrtl,
  getTeamDashboardController,

  inviteMember, 
  acceptInvitationController,
  getUserInvitationsController,
  getInvitationByTokenCrtl, 
  
  updateMemberLabelController, 
  getTeamMembersController, 
  removeTeamMemberController, 
  updateMemberRoleController, 
  leaveTeamController,

  getTeamTasks, 
  assignTaskController, 
  updateAssignmentStatusController, 
  removeTaskAssignmentController,
  changeTaskAssignee, 
  
} from "../controllers/teams/team_index.js";
// import { getTeamTasks } from "../controllers/teamTasks.controller.js";


import { requireAuth } from "../middleware/checkAuth.js";
import { getInvitationByToken } from "../helpers/teams.helper.js";
import { requireTeamRole } from "../middleware/permisson.middleware.js";




const TeamsRoutes = express.Router();



// create

TeamsRoutes.post(
  "/",
  requireAuth,
  createTeamController
);



// get user's teams

TeamsRoutes.get(
  "/",
  requireAuth,
  getTeams
);




TeamsRoutes.get(

    "/bootstrap",
    requireAuth,
    getTeamsBootstrapCrtl

);

TeamsRoutes.get(
  "/team/:id",
  requireAuth,
  getTeamDashboardController
);



// update

TeamsRoutes.patch(
  "/team/:id",
  requireAuth,
  updateTeamController
);



// soft delete

TeamsRoutes.delete(
  "/team/:id",
  requireAuth,
  deleteTeamController
);






TeamsRoutes.get(

    "/invitations",
    requireAuth,
    getUserInvitationsController

);
TeamsRoutes.get(

    "/invitations/:token",
    requireAuth,
    getInvitationByTokenCrtl

);

TeamsRoutes.post(
  "/team/:teamId/invitations",
  requireAuth, 
  inviteMember
)

TeamsRoutes.post(

    "/invitations/:token/accept",
    requireAuth,
    acceptInvitationController

);



TeamsRoutes.get(
    "/team/:teamId/members",
    requireAuth,
    getTeamMembersController
);


TeamsRoutes.delete(
    "/team/:teamId/members/:userId",
    requireAuth,
    requireTeamRole(['leader','co-leader']),
    removeTeamMemberController
);


TeamsRoutes.patch(
    "/team/:teamId/members/:userId/role",
    requireAuth,
    requireTeamRole(['leader','co-leader']),
    updateMemberRoleController
);


TeamsRoutes.patch(
    "/team/:teamId/members/:userId/label",
    requireAuth,
    requireTeamRole(['leader','co-leader']),
    updateMemberLabelController
);


TeamsRoutes.delete(
    "/team/:teamId/members/me",
    requireAuth,
    leaveTeamController
);


// get tasks 
TeamsRoutes.get(
    "/team/:teamId/tasks",
    requireAuth,
    getTeamTasks
);


TeamsRoutes.post(
    "/team/:teamId/tasks/assign",
    requireAuth,
    requireTeamRole(['leader','co-leader']),
    assignTaskController
);

TeamsRoutes.patch(
    "/team/:teamId/tasks/:taskId/assign",
    requireAuth,
    requireTeamRole(['leader','co-leader']),
    changeTaskAssignee
);


TeamsRoutes.patch(
    "/team/task-assignments/:assignmentId",
    requireAuth,
    updateAssignmentStatusController
);


TeamsRoutes.delete(
    "/team/task-assignments/:assignmentId",
    requireAuth,
    removeTaskAssignmentController
);





export default TeamsRoutes;