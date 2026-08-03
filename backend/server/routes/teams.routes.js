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
  updateMemberLabelController, 
  leaveTeamController,

  getTeamTasks, 
  assignTaskController, 
  updateAssignmentStatusController, 
  removeTaskAssignmentController,
  
} from "../controllers/teams/team_index.js";
// import { getTeamTasks } from "../controllers/teamTasks.controller.js";


import { requireAuth } from "../middleware/checkAuth.js";
import { getInvitationByToken } from "../helpers/teams.helper.js";
import { requireTeamRole } from "../middleware/permisson.middleware.js";




const TeamsRoutes = express.TeamsRoutes();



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
  "/:id",
  requireAuth,
  getTeamDashboardController
);



// update

TeamsRoutes.patch(
  "team/:id",
  requireAuth,
  updateTeamController
);



// soft delete

TeamsRoutes.delete(
  "team/:id",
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
    requireTeamRole,
    removeTeamMemberController
);


TeamsRoutes.patch(
    "/team/:teamId/members/:userId/role",
    requireAuth,
    requireTeamRole,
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
    assignTaskController
);


TeamsRoutes.patch(
    "/team/task-assignments/:assignmentId",
    requireAuth,
    updateAssignmentStatusController
);


TeamsRoutes.delete(
    "/teams/task-assignments/:assignmentId",
    requireAuth,
    removeTaskAssignmentController
);





export default TeamsRoutes;