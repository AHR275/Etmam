import {
    useEffect,
    useState
} from "react";


import {
    useParams
} from "react-router-dom";


// import {
//     TaskList
// } from "../../taskComps/task-list";
import TeamTaskList from "./teamTaskList";


import {
    SERVER_URL
} from "../../../middleware/config";



export default function TaskPanel(){


    const {
        id: teamId
    } = useParams();



    const [tasks,setTasks] =
        useState([]);



    const [loading,setLoading] =
        useState(true);



    const [error,setError] =
        useState(null);





    async function loadTeamTasks(){


        try{


            setLoading(true);



            const response =
                await fetch(

                    `${SERVER_URL}/teams/${teamId}/tasks`,

                    {
                        method:"GET",
                        credentials:"include"
                    }

                );



            if(!response.ok){

                throw new Error(
                    "Failed to load team tasks"
                );

            }



            const data =
                await response.json();



            setTasks(data);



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


        if(teamId){

            loadTeamTasks();

        }


    },[teamId]);







    return (

        <section

            className="
                h-72
                bg-gray-50
                border-t
                p-4
                overflow-y-auto
            "

        >


            <div
                className="
                    flex
                    justify-between
                    items-center
                    mb-4
                "
            >


                <h2
                    className="
                        font-bold
                        text-lg
                    "
                >

                    Team Tasks

                </h2>


            </div>





            {
                loading

                ?

                <p>
                    Loading tasks...
                </p>


                :

                error

                ?

                <p
                    className="
                        text-red-500
                    "
                >

                    {error}

                </p>


                :

                <TeamTaskList

                    tasks={tasks}

                />

            }



        </section>

    );

}