import {
    useEffect,
    useMemo,
    useState
} from "react";


import {
    useParams
} from "react-router-dom";


import {
    SERVER_URL
} from "../../../middleware/config";


import {
    TeamContext
} from "../../../contexts/TeamContext";


import TeamLayout from "../../../components/teams/teamDashboard/TeamLayout";



export default function TeamDashboard(){


    const {
        id
    } = useParams();



    const [team,setTeam] =
        useState(null);


    const [loading,setLoading] =
        useState(true);


    const [error,setError] =
        useState(null);





    async function loadTeam(){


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






    async function inviteMember(email){


        const response =
            await fetch(

                `${SERVER_URL}/teams/${id}/invitations`,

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






    useEffect(()=>{


        if(id){

            loadTeam();

        }


    },[id]);







    const teamCtx =
        useMemo(()=>({


            team,


            setTeam,


            loading,


            error,



            refreshTeam:
                loadTeam,



            inviteMember



        }),[

            team,
            loading,
            error

        ]);






    if(loading){

        return (
            <div>
                Loading team...
            </div>
        );

    }



    if(error){

        return (
            <div>
                {error}
            </div>
        );

    }




    return (

        <TeamContext.Provider value={teamCtx}>

            <TeamLayout/>

        </TeamContext.Provider>

    );

}