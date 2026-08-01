import {
    useEffect,
    useState,
    useMemo,
    useContext
} from "react";


import {
    Outlet
} from "react-router-dom";


// import {
//     TeamProvider
// } from "../../../contexts/TeamContext";


import {
    SERVER_URL
} from "../../../middleware/config";


import TeamList from "../../../components/teams/TeamList";

import CreateTeamButton from "../../../components/teams/CreateTeamButton";

import CreateTeamModal from "../../../components/teams/CreateTeamModal";
import InvitationPanel from "../../../components/teams/invitationPanel";
import { TeamContext } from "../../../contexts/TeamContext";




export default function Teams(){


    return (


                    <TeamsContent />

           

        

    );

}






function TeamsContent(){
        const [showCreate,setShowCreate] = useState(false);

    const {loading ,createTeam,loadTeams,invitations,teams,error}= useContext(TeamContext);
    console.log(teams);

    if(loading){


        return (

            <div
                className="
                    p-6
                    text-muted-foreground
                "
            >

                Loading teams...

            </div>

        );

    }







    if(error){


        return (

            <div
                className="
                    p-6
                    text-destructive
                "
            >

                {error}

            </div>

        );

    }







    return (

        <div
            className="
                p-6
                space-y-6
            "
        >



            <div
                className="
                    flex
                    items-center
                    justify-between
                "
            >



                <div>


                    <h1
                        className="
                            text-3xl
                            font-bold
                        "
                    >

                        My Teams

                    </h1>


                    <p
                        className="
                            mt-1
                            text-sm
                            text-muted-foreground
                        "
                    >

                        Manage your teams and collaborations

                    </p>


                </div>





                <CreateTeamButton

                    onClick={()=>setShowCreate(true)}

                />


            </div>







            <TeamList

                teams={teams}

            />
            <InvitationPanel invitations={invitations}/>







            <CreateTeamModal

                open={showCreate}


                onClose={()=>setShowCreate(false)}


                onCreate={createTeam}

            />








            {/* 
                Child routes:

                /teams/:teamId

                will render here
            */}

        



        </div>

    );

}