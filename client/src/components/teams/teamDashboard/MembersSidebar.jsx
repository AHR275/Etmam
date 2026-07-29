import {
    useState, useContext
} from "react";


import {
    TeamContext
} from "../../../contexts/TeamContext";


import InviteMemberModal from "./InviteMemberModal";



export default function MembersSidebar(){


    const {
        team
    } = useContext(TeamContext);



    const [showInvite,setShowInvite] =
        useState(false);




    if(!team){

        return (

            <aside>

                Loading members...

            </aside>

        );

    }



    return (

        <aside

            className="
                w-64
                border-l
                h-full
                p-4
                flex
                flex-col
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

                    Members

                </h2>



                <button

                    onClick={()=>
                        setShowInvite(true)
                    }

                    className="
                        text-sm
                        px-3
                        py-1
                        rounded
                        bg-blue-500
                        text-white
                    "

                >

                    Invite

                </button>


            </div>





            <div
                className="
                    space-y-3
                    overflow-y-auto
                "
            >

               
                {
                    team.members?.map(member => (

                        <div
                            key={member.id}
                            className="flex items-center gap-3"
                        >

                            {
                                member.avatar_url ? (

                                    <img
                                        src={member.avatar_url}
                                        alt={member.name}
                                        className="w-8 h-8 rounded-full"
                                    />

                                ) : (

                                    <div
                                        className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center"
                                    >
                                        {member.name[0]}
                                    </div>

                                )
                            }


                            <div>

                                <p className="font-medium">
                                    {member.name}
                                </p>


                                <p className="text-sm text-gray-500">

                                    {
                                        member.label ||
                                        member.role
                                    }

                                </p>

                            </div>


                        </div>

                    ))
                }

            </div>





            {
                showInvite && (

                    <InviteMemberModal

                        onClose={()=>
                            setShowInvite(false)
                        }

                    />

                )
            }



        </aside>

    );

}