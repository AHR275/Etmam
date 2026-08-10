import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { TeamContext } from "../../contexts/TeamContext";
export default function InvitationPanel({

    invitations

}){


    const navigate =
        useNavigate();

    const {setInvitation}= useContext(TeamContext);



    if(!invitations?.length){

        return null;

    }



    return (

        <section

            className="
                border
                rounded-lg
                p-4
                space-y-3
            "

        >


            <h2

                className="
                    font-bold
                    text-lg
                "

            >

                Invitations

            </h2>




            {
                invitations.map(invitation=>(


                    <div

                        key={invitation.id}

                        onClick={()=>{
                            setInvitation(invitation);
                            navigate(
                                `/dashboard/teams/invitations/${invitation.token}`
                            );

                        }}

                        className="
                            border
                            rounded
                            p-3
                            cursor-pointer
                            hover:bg-gray-100
                        "

                    >


                        <p>

                            <b>
                                {invitation.inviter.name}
                            </b>


                            {" invited you to join "}


                            <b>
                                {invitation.team.name}
                            </b>


                        </p>


                    </div>


                ))
            }



        </section>

    );

}