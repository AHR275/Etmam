import {
    Outlet,
    useNavigate
} from "react-router-dom";
import { useMemo,useContext,useState,useEffect } from "react";

import { TeamContext } from "../../../contexts/TeamContext";
import { SERVER_URL } from "../../../middleware/config";


export default function TeamsLayout(){

        const [teams,setTeams] = useState([]);
        const [team,setTeam]=useState();

        const [invitations,setInvitations] = useState([]);
        const [invitation,setInvitation] = useState([]);
        
    
        const [loading,setLoading] = useState(true);
    
    
        const [error,setError] = useState(null);
        const [accepting,setAccepting] = useState(false);
    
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
            console.log("invitations : ", data.invitations);
    
    
    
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
        
                            `${SERVER_URL}/teams/${id}`,
        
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
                    `/dashboard/teams/team/${data.teamId}`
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
    
    
    
    
    
    
    
            const teamCtx =
                useMemo(()=>({
                    team,
                    teams,
                    invitation,
                    invitations,
                    loading,
                    error,
               
                    setLoading,
                    setError, 
                    setTeam,
                    loadTeam,
                    loadTeams,
                    inviteMember,
                    acceptInvitation,
                    loadInvitation, 
                    createTeam
        
        
        
                }),[
        
                    
                    loading,
                    error
        
                ]);
        
        
    
    
    

    return (
        <TeamContext.Provider value={teamCtx}>


            <Outlet />
        </TeamContext.Provider>

    );

}