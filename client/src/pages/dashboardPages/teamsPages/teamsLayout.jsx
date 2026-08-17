import {
    Outlet,
    useNavigate
} from "react-router-dom";
import { useMemo,useContext,useState,useEffect } from "react";

import { TeamContext } from "../../../contexts/TeamContext";
import { SERVER_URL } from "../../../middleware/config";
import { TasksContext } from "../../../contexts/dashboardContexts";



export default function TeamsLayout(){

        const [teams,setTeams] = useState([]);
        const [team,setTeam]=useState();

        const [invitations,setInvitations] = useState([]);
        const [invitation,setInvitation] = useState([]);
        const [assignDialog, setAssignDialog]= useState({mode:'create', taskId:null,task:null,  open:false })
        
    
        const [loading,setLoading] = useState(true);
    
    
        const [error,setError] = useState(null);
        const [accepting,setAccepting] = useState(false);


        const taskCtx = useContext(TasksContext);
        const {user} = taskCtx?.app; 
        const taskHandles = taskCtx?.categories?.tasks?.handles; 
    
        const navigate = useNavigate();
    
    
    
    
    
    
        async function loadTeams(){
    
    
        try{
    
    
            setLoading(true);
    
    
    
            const res =
                await fetch(
    
                    `${SERVER_URL}/teams/bootstrap`,
    
                    {
                        method:"GET",
    
                        credentials:"include"
                    }
    
                );
    
    
    
            if(!res.ok){
    
                throw new Error(
                    "Failed to fetch teams"
                );
    
            }
    
    
    
            const data =
                await res.json();
    
    
    
            setTeams(
                data.teams
            );
    
    
            setInvitations(
                data.invitations
            );

    
    
    
        }catch(error){
    
    
            console.error(error);
    
    
            setError(
                error.message
            );
    
    
        }finally{
    
    
            setLoading(false);
    
        }
    
    }
            useEffect(()=>{
    
    
              loadTeams();
    
    
        },[]);
    
    
    
    
  
    
    
    
    
    
    
    
    
    
        async function createTeam(data){
    
    
            try{
    
    
                const res = await fetch(
    
                    `${SERVER_URL}/teams`,
    
                    {
                        method:"POST",
    
                        credentials:"include",
    
                        headers:{
    
                            "Content-Type":
                                "application/json"
    
                        },
    
                        body:
                            JSON.stringify(data)
    
                    }
    
                );
    
    
    
    
                if(!res.ok){
    
                    throw new Error(
                        "Failed to create team"
                    );
    
                }
    
    
    
    
    
                const newTeam =
                    await res.json();
    
    
    
    
                setTeams(prev=>[
    
                    ...prev,
    
                    newTeam
    
                ]);
    
    
    
                setShowCreate(false);
    
    
    
            }catch(error){
    
    
                console.error(
                    error
                );
    
    
                setError(
                    error.message
                );
    
    
            }
    
    
        }
    
    
        
    
    
    
        
        async function loadTeam(id){
        
        
                try{
        
        
                    setLoading(true);
        
        
        
                    const response =
                        await fetch(
        
                            `${SERVER_URL}/teams/team/${id}`,
        
                            {
                                credentials:"include"
                            }
        
                        );
        
        
        
                    if(!response.ok){
        
                        throw new Error(
                            "Failed to load team"
                        );
        
                    }
        
        
        
                    const data =
                        await response.json();
        
                   
        
                    setTeam(
                        data.team
                    );
        
        
                }catch(error){
        
        
                    setError(
                        error.message
                    );
        
        
                }finally{
        
        
                    setLoading(false);
        
                }
        
        
            }
        
        
        
        
        
        
            async function inviteMember(email,id){
        
        
                const response =
                    await fetch(
        
                        `${SERVER_URL}/teams/team/${id}/invitations`,
        
                        {
        
                            method:"POST",
        
                            credentials:"include",
        
                            headers:{
                                "Content-Type":
                                    "application/json"
                            },
        
                            body:
                                JSON.stringify({
                                    email
                                })
        
                        }
        
                    );
        
        
        
        
                if(!response.ok){
        
                    throw new Error(
                        "Failed to send invitation"
                    );
        
                }
        
        
        
                return await response.json();
        
            }
        
        
        
  
    
    
        async function loadInvitation(token){
    
    
            try{
    
    
                setLoading(true);
    
    
    
                const response =
                    await fetch(
    
                        `${SERVER_URL}/teams/invitations/${token}`,
    
                        {
                            method:"GET",
    
                            credentials:"include"
                        }
    
                    );
    
    
    
                if(!response.ok){
    
                    throw new Error(
                        "Failed to load invitation"
                    );
    
                }
    
    
    
                const data =
                    await response.json();
    
    
    
                setInvitation(
                    data
                );
    
    
    
            }catch(error){
    
    
                console.error(error);
    
    
                setError(
                    error.message
                );
    
    
            }finally{
    
    
                setLoading(false);
    
            }
    
    
        }
    

    
    
        async function acceptInvitation(token){
    
    
            try{
    
    
                setAccepting(true);
    
    
    
                const response =
                    await fetch(
    
                        `${SERVER_URL}/teams/invitations/${token}/accept`,
    
                        {
                            method:"POST",
    
                            credentials:"include"
                        }
    
                    );
    
    
    
                if(!response.ok){
    
                    const data =
                        await response.json();
    
    
                    throw new Error(
                        data.error ||
                        "Failed to accept invitation"
                    );
    
                }
    
    
    
                const data =
                    await response.json();
    
    
    
    
                navigate(
                    `/dashboard/teams/${data.id}`
                );
    
    
    
            }catch(error){
    
    
                console.error(error);
    
    
                setError(
                    error.message
                );
    
    
            }finally{
    
    
                setAccepting(false);
    
            }
    
    
        }


// =======================
// MEMBER MANAGEMENT
// =======================


async function removeMember(userId){

    try{

        const response =
            await fetch(

                `${SERVER_URL}/teams/team/${team.id}/members/${userId}`,

                {
                    method:"DELETE",

                    credentials:"include"
                }

            );



        if(!response.ok){

            const data =
                await response.json();


            throw new Error(
                data.error ||
                "Failed to remove member"
            );

        }



        setTeam(prev=>({

            ...prev,

            members:
                prev.members.filter(
                    member =>
                        member.id !== userId
                )

        }));


        return true;



    }catch(error){

        console.error(
            "REMOVE MEMBER ERROR:",
            error
        );


        throw error;

    }

}






async function updateMemberRole(

    userId,

    role

){


    try{


        const response =
            await fetch(

                `${SERVER_URL}/teams/team/${team.id}/members/${userId}/role`,

                {

                    method:"PATCH",

                    credentials:"include",

                    headers:{

                        "Content-Type":
                            "application/json"

                    },


                    body:
                        JSON.stringify({

                            role

                        })

                }

            );




        if(!response.ok){


            const data =
                await response.json();


            
            throw new Error(

                data.error ||
                "Failed to update role"

            );


        }





        const updatedMember =
            await response.json();





        setTeam(prev=>({


            ...prev,


            members:

                prev.members.map(member=>

                    member.id === userId

                    ?

                    {

                        ...member,

                        role:
                            updatedMember.role

                    }

                    :

                    member

                )

        }));




        return updatedMember;




    }catch(error){


        console.error(

            "UPDATE MEMBER ROLE ERROR:",
            error

        );


        throw error;


    }


}








async function updateMemberLabel(

    userId,

    label

){


    try{


        const response =
            await fetch(

                `${SERVER_URL}/teams/team/${team.id}/members/${userId}/label`,

                {

                    method:"PATCH",

                    credentials:"include",

                    headers:{

                        "Content-Type":
                            "application/json"

                    },


                    body:
                        JSON.stringify({

                            label

                        })

                }

            );





        if(!response.ok){


            const data =
                await response.json();


            throw new Error(

                data.error ||
                "Failed to update label"

            );


        }




        const updatedMember =
            await response.json();





        setTeam(prev=>({


            ...prev,


            members:

                prev.members.map(member=>

                    member.id === userId

                    ?

                    {

                        ...member,

                        label:
                            updatedMember.label

                    }

                    :

                    member

                )

        }));




        return updatedMember;




    }catch(error){


        console.error(

            "UPDATE MEMBER LABEL ERROR:",
            error

        );


        throw error;


    }


}

    
async function loadTeamTasks(teamId){

    try{

        const response =
            await fetch(
                `${SERVER_URL}/teams/team/${teamId}/tasks`,
                {
                    credentials:"include"
                }
            );


        if(!response.ok){

            throw new Error(
                "Failed to load tasks"
            );

        }


        const data =
            await response.json();


        setTeam(prev=>({

            ...prev,

            tasks:data

        }));


    }catch(error){

        console.error(error);

        setError(error.message);

    }

}

async function assignTask({
    teamId,
    taskId,
    assignedTo
}){


    const response =
        await fetch(

            `${SERVER_URL}/teams/team/${teamId}/tasks/assign`,

            {

                method:"POST",

                credentials:"include",

                headers:{
                    "Content-Type":"application/json"
                },

                body:JSON.stringify({

                    taskId,

                    assignedTo

                })

            }

        );



    if(!response.ok){

        throw new Error(
            "Failed to assign task"
        );

    }



    await loadTeamTasks(teamId);

}


async function updateAssignmentStatus(
    assignmentId,
    status
){

    try{

        const response =
            await fetch(

                `${SERVER_URL}/teams/team/task-assignments/${assignmentId}`,

                {
                    method:"PATCH",

                    credentials:"include",

                    headers:{
                        "Content-Type":"application/json"
                    },

                    body:JSON.stringify({
                        status
                    })

                }

            );



        if(!response.ok){

            const data =
                await response.json();

            throw new Error(
                data.error ||
                "Failed to update assignment status"
            );

        }



        const data =
            await response.json();



        return data;


    }catch(error){

        console.error(
            "UPDATE ASSIGNMENT ERROR:",
            error
        );

        throw error;

    }

}

async function changeTaskAssignee({
    teamId,
    taskId,
    assignedTo
}){

    console.log("assign to : " , assignedTo)
    console.log("front end calling backend ")
    const response =
        await fetch(
            `${SERVER_URL}/teams/team/${teamId}/tasks/${taskId}/assign`,
            {
                method:"PATCH",

                headers:{
                    "Content-Type":"application/json"
                },

                credentials:"include",

                body:JSON.stringify({
                    assignedTo
                })
            }
        );


    if(!response.ok){
        throw new Error(
            "Failed to change assignee"
        );
    }


    const data =
        await response.json();


    setTeam(prev=>({

        ...prev,

        tasks:
        prev.tasks.map(task=>{

            if(task.id !== taskId)
                return task;


            return {

                ...task,

                assignment:
                data.assignment

            };

        })

    }));

}
    

async function removeTaskAssignment(
    assignmentId
){

    try{


        const response =
            await fetch(

                `${SERVER_URL}/teams/team/task-assignments/${assignmentId}`,

                {
                    method:"DELETE",

                    credentials:"include"
                }

            );



        if(!response.ok){

            const data =
                await response.json();


            throw new Error(
                data.error ||
                "Failed to remove assignment"
            );

        }



        const data =
            await response.json();



        return data;


    }catch(error){

        console.error(
            "REMOVE ASSIGNMENT ERROR:",
            error
        );


        throw error;

    }

}
    
    
    
            const teamCtx =
                useMemo(()=>({
                    team,
                    teams,
                    invitation,
                    invitations,
                    loading,
                    error,
                    user,
                    assignDialog,
                    setAssignDialog,  
               
                    setLoading,
                    setError, 
                    setTeam,
                    loadTeam,
                    loadTeams,
                    createTeam,

                    inviteMember,
                    acceptInvitation,
                    loadInvitation, 
                    setInvitation, 

                    // member management 
                    removeMember, 
                    updateMemberLabel, 
                    updateMemberRole, 

                    // task assignment 
                    loadTeamTasks, 
                    assignTask,
                    updateAssignmentStatus,
                    removeTaskAssignment, 
                    changeTaskAssignee,

                    taskHandles, 
        
        
        
                }),[
        
                    team,
                    teams, 
                    loading,
                    error, 
                    setAssignDialog, 
                    setLoading,
                    setError, 
                    setTeam,
                    loadTeam,
                    loadTeams,
                    createTeam,

                    inviteMember,
                    acceptInvitation,
                    loadInvitation, 
                    setInvitation, 

                    // member management 
                    removeMember, 
                    updateMemberLabel, 
                    updateMemberRole, 

                    // task assignment 
                    loadTeamTasks, 
                    assignTask,
                    updateAssignmentStatus,
                    removeTaskAssignment, 
                    changeTaskAssignee,
        
                ]);
        
        
    
    
    

    return (
        <TeamContext.Provider value={teamCtx}>


            <Outlet />
        </TeamContext.Provider>

    );

}