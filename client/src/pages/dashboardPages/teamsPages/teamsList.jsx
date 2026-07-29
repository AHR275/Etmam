import {
    useEffect,
    useState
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



export default function TeamsList(){


    return (

        

            <TeamsContent />

        

    );

}






function TeamsContent(){


    const [teams,setTeams] = useState([]);


    const [loading,setLoading] = useState(true);


    const [error,setError] = useState(null);


    const [showCreate,setShowCreate] = useState(false);






    async function loadTeams(){


        try{


            setLoading(true);



            const res = await fetch(

                `${SERVER_URL}/teams`,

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




            setTeams(data);



        }catch(error){


            console.error(
                error
            );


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