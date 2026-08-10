import {
    useEffect,
    useState
} from "react";


import {
    useNavigate,
    useParams
} from "react-router-dom";


import {
    SERVER_URL
} from "../../../middleware/config";
import { useContext } from "react";
import { TeamContext } from "../../../contexts/TeamContext";



export default function InvitationPage(){


    const {
        token
    } = useParams();



    const navigate =
        useNavigate();



    const {loadInvitation,acceptInvitation, loading,invitation,error,accepting} = useContext(TeamContext);




    useEffect(()=>{

        console.log("invi : ", invitation , "\n token : ", token)
        async function load(){

            if(token && invitation.token !== token ){

                await loadInvitation(token);

            }

        }

        load();

    },[token]);








    if(loading){

        return (

            <div>
                Loading invitation...
            </div>

        );

    }






    if(error){

        return (

            <div
                className="
                    text-red-500
                    p-6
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
                flex
                justify-center
            "

        >


            <div

                className="
                    border
                    rounded-lg
                    p-6
                    w-96
                    space-y-4
                "

            >


                <h1

                    className="
                        text-xl
                        font-bold
                    "

                >

                    Team Invitation

                </h1>




                <p>

                    <b>
                        {invitation.inviter?.name}
                    </b>

                    {" invited you to join "}

                    <b>
                        {invitation.team?.name}
                    </b>

                </p>





                {
                    invitation.team?.description && (

                        <p
                            className="
                                text-sm
                                text-gray-500
                            "
                        >

                            {invitation.team?.description}

                        </p>

                    )
                }






                <button

                    onClick={()=>acceptInvitation(token)}

                    disabled={accepting}

                    className="
                        w-full
                        bg-blue-500
                        text-white
                        rounded
                        py-2
                    "

                >

                    {
                        accepting
                        ?
                        "Accepting..."
                        :
                        "Accept Invitation"
                    }


                </button>



            </div>



        </div>

    );

}