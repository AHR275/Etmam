import {
    useEffect,
    useMemo,
    useState,
    useContext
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



   const {loadTeam,loading,error,team } = useContext(TeamContext);
    






useEffect(() => {

    async function load(){

        if(id && !team){
            await loadTeam(id);
        }

    }

    load();

}, [id]);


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

        

            <TeamLayout/>

       

    );

}