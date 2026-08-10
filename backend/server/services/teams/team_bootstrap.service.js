import { getTeamsByUser , getTeamById} from "./team.service.js";
import { getUserInvitations } from "./team_invitations.service.js";
import { getTeamMembers } from "./team_members.service.js";
import { getTasksByTeam } from "./team_tasks.service.js";




export async function getTeamsBootstrap(userId){


    const teams =
        await getTeamsByUser(userId);



    const invitations =
        await getUserInvitations(userId);



    return {

        teams,

        invitations

    };


}


export async function getTeamDashboard(teamId){


    const team =
        await getTeamById(teamId);



    if(!team){

        return null;

    }



    const members =
        await getTeamMembers(teamId);



    const tasks =
        await getTasksByTeam(teamId);




    return {

        ...team,

        members,

        tasks

    };


}

