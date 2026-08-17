import {
    useContext,
    useState, 
    useRef, 
    useEffect
} from "react";

import {
    MoreVertical
} from "lucide-react";


import {
    TeamContext
} from "../../../../contexts/TeamContext";


export default function MemberCard({
    member
}){


    const {
        team,
        removeMember,
        updateMemberRole,
        updateMemberLabel,
        user
    } = useContext(TeamContext);



    const [showMenu,setShowMenu] =
        useState(false);


    // console.log(user)
    const currentMember =
        team.members.find(
            m => m.id === user.id
        );

    // console.log("members : " , team.members)
    // console.log(currentMember);
    const canManage =
        [
            "leader",
            "co-leader"
        ].includes(
            currentMember?.role
        );


        const menuRef = useRef(null);


useEffect(()=>{

    function handleClickOutside(event){

        if(
            menuRef.current &&
            !menuRef.current.contains(event.target)
        ){

            setShowMenu(false);

        }

    }


    document.addEventListener(
        "mousedown",
        handleClickOutside
    );


    return ()=>{

        document.removeEventListener(
            "mousedown",
            handleClickOutside
        );

    };


},[]);



    return (

        <div

            className="
                relative
                flex
                items-center
                justify-between
                rounded-2xl
                px-3
                py-3
                transition
                hover:bg-muted/60
            "

        >



            {/* Member information */}

            <div
                className="
                    flex
                    items-center
                    gap-3
                "
            >


                {
                    member.avatar_url ?

                    <img
                        src={member.avatar_url}
                        alt={member.name}
                        className="
                            h-10
                            w-10
                            rounded-full
                            object-cover
                            ring-2
                            ring-gray-700
                        "
                    />

                    :

                    <div
                        className="
                            flex
                            h-10
                            w-10
                            items-center
                            justify-center
                            rounded-full
                            bg-muted
                            text-sm
                            font-black
                            ring-2
                            ring-gray-700
                        "
                    >

                        {
                            member.name
                            ?.charAt(0)
                            ?.toUpperCase()
                        }

                    </div>

                }





                <div>


                    <p
                        className="
                            text-sm
                            font-black
                            text-foreground
                        "
                    >

                        {member.name}

                    </p>



                    <div
                        className="
                            mt-1
                            flex
                            items-center
                            gap-2
                        "
                    >


                        <span
                            className="
                                rounded-full
                                bg-muted
                                px-2
                                py-0.5
                                text-[10px]
                                font-bold
                                uppercase
                                tracking-wider
                                text-muted-foreground
                            "
                        >

                            {
                                member.label ||
                                member.role
                            }

                        </span>


                    </div>


                </div>



            </div>





            {
                canManage &&

                <button

                    onClick={()=>
                        setShowMenu(
                            prev => !prev
                        )
                    }

                    className="
                        inline-flex
                        h-9
                        w-9
                        items-center
                        justify-center
                        rounded-full
                        transition
                        hover:bg-accent
                    "

                >

                    <MoreVertical
                        className="
                            h-5
                            w-5
                        "
                    />

                </button>

            }







           {
                showMenu &&

                <div
                    ref={menuRef}
                    className="
                        absolute
                        right-0
                        top-10
                        bg-background
                        border
                        rounded-2xl
                        shadow-lg
                        p-2
                        z-50
                        w-40
                    "
                >

                    <p
                        className="
                            text-xs
                            font-bold
                            text-muted-foreground
                            px-3
                            py-2
                        "
                    >
                        Change role
                    </p>


                    {
                        ["member","co-leader","leader"]
                        .map(role=>(

                            <button

                                key={role}

                                className="
                                    block
                                    w-full
                                    text-left
                                    px-3
                                    py-2
                                    rounded-xl
                                    hover:bg-muted
                                    text-sm
                                "

                                disabled={
                                    member.role === role
                                }

                                onClick={async()=>{

                                    await updateMemberRole(
                                        member.id,
                                        role
                                    );

                                    setShowMenu(false);

                                }}

                            >

                                {role}

                            </button>

                        ))
                    }





                    <hr className="my-2"/>




                    <button

                        className="
                            block
                            w-full
                            text-left
                            px-3
                            py-2
                            rounded-xl
                            hover:bg-destructive/10
                            text-sm
                            text-destructive
                        "

                        onClick={async()=>{

                            await removeMember(
                                member.id
                            );

                            setShowMenu(false);

                        }}

                    >

                        Remove member

                    </button>


                </div>

            }

        </div>

    );

}