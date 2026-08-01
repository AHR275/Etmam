import { useNavigate } from "react-router-dom";
export default function InvitationPanel({

    invitations

}){


    const navigate =
        useNavigate();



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