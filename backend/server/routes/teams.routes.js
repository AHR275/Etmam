import express from "express";

import {

  createTeamController,
  getTeams,
  getTeamTasks,
  getTeam,
  updateTeamController,
  deleteTeamController, 
  inviteMember, 
  acceptInvitationController,
  getUserInvitationsController,
  getTeamsBootstrapCrtl,
  getInvitationByTokenCrtl

} from "../controllers/teams.controller.js";
// import { getTeamTasks } from "../controllers/teamTasks.controller.js";


import { requireAuth } from "../middleware/checkAuth.js";
import { getInvitationByToken } from "../helpers/teams.helper.js";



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



// get single team
TeamsRoutes.get(

    "/bootstrap",
    requireAuth,
    getTeamsBootstrapCrtl

);

TeamsRoutes.get(
  "/:id",
  requireAuth,
  getTeam
);



// update

TeamsRoutes.patch(
  "/:id",
  requireAuth,
  updateTeamController
);



// soft delete

TeamsRoutes.delete(
  "/:id",
  requireAuth,
  deleteTeamController
);


// get tasks 
TeamsRoutes.get(
    "/:teamId/tasks",
    requireAuth,
    getTeamTasks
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





export default TeamsRoutes;