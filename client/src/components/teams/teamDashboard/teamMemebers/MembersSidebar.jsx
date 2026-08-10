import {
    useState,
    useContext
} from "react";


import {
    Plus
} from "lucide-react";


import {
    TeamContext
} from "../../../../contexts/TeamContext";


import MemberCard from "./memberCard";

import InviteMemberModal from "../InviteMemberModal";



export default function MembersSidebar(){


    const {
        team
    } = useContext(TeamContext);



    const [showInvite,setShowInvite] =
        useState(false);




    if(!team){

        return (

            <aside
                className="
                    w-72
                    p-4
                "
            >

                <div
                    className="
                        rounded-2xl
                        p-4
                        ring-2
                        ring-gray-700
                        text-sm
                        text-muted-foreground
                    "
                >

                    Loading members...

                </div>


            </aside>

        );

    }





    return (

        <aside

            className="
                w-72
                h-full
                p-4
            "

        >


            <div

                className="
                    h-full
                    flex
                    flex-col
                    rounded-2xl
                    p-4
                    ring-2
                    ring-gray-700
                "

            >




                {/* Header */}

                <div
                    className="
                        flex
                        flex-col
                        
                        justify-between
                        mb-5
                    "
                >

                    <div
                        className="
                            flex
                            flex-col
                            justify-center
                        "
                    >

                        <h2
                            className="
                                text-lg
                                font-black
                                text-foreground
                            "
                        >
                            Members
                        </h2>


                        <p
                            className="
                                text-xs
                                font-semibold
                                uppercase
                                tracking-[0.14em]
                                text-muted-foreground
                            "
                        >
                            {team.members?.length || 0} members
                        </p>

                    </div>



                    <div>


                        <button

                            onClick={()=>
                                setShowInvite(true)
                            }

                            className="
                                inline-flex
                                h-10
                                items-center
                                gap-2
                                rounded-2xl
                                bg-[var(--primary0)]
                                px-4
                                text-sm
                                font-bold
                                text-[var(--primary0-foreground)]
                                transition
                                hover:opacity-90
                                shrink-0
                            "

                        >

                            <Plus
                                className="
                                    h-4
                                    w-4
                                "
                            />

                            Invite

                        </button>
                    </div>


                </div>



                {/* Members list */}

                <div

                    className="
                        flex-1
                        space-y-2
                        overflow-y-auto
                        pr-1
                    "

                >

                    {
                        team.members?.map(member=>(

                            <MemberCard

                                key={member.id}

                                member={member}

                            />

                        ))
                    }


                </div>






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