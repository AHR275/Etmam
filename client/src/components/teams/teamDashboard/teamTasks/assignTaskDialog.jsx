import {
    useContext,
    useState
} from "react";


import {
    TeamContext
} from "../../../../contexts/TeamContext";



export default function AssignTaskDialog({
    isOpen,
    task,
    onClose,
    onSubmit
}){


    const {
        team

    } = useContext(TeamContext);



    const [selectedMember,setSelectedMember] =
        useState(null);





    if(!isOpen){
        return null;
    }





    function handleAssign(){
        console.log("seelected mdmber : ", selectedMember )

        if(!selectedMember){
            return;
        }



        if(onSubmit){

            onSubmit(
                selectedMember.id
            );

            console.log("submittied ")

        }



        setSelectedMember(null);

    }







    return (

        <div

            className="
                fixed
                inset-0
                bg-black/40
                flex
                items-center
                justify-center
                z-50
            "

        >



            <div

                className="
                    w-96
                    rounded-2xl
                    bg-white
                    p-5
                    shadow-xl
                "

            >




                <h2

                    className="
                        text-lg
                        font-black
                        mb-2
                    "

                >

                    Assign Task

                </h2>



                {
                    task &&

                    <p
                        className="
                            text-sm
                            text-gray-500
                            mb-4
                        "
                    >

                        {task.title}

                    </p>
                }





                <div

                    className="
                        space-y-2
                        max-h-72
                        overflow-y-auto
                    "

                >

                    {
                        team.members?.map(member=>(


                            <button

                                key={member.id}


                                onClick={()=>
                                    setSelectedMember(member)
                                }


                                className={`

                                    w-full
                                    flex
                                    items-center
                                    gap-3
                                    rounded-xl
                                    p-3
                                    text-left
                                    transition

                                    ${
                                        selectedMember?.id === member.id

                                        ?

                                        "bg-[var(--primary0)] text-[var(--primary0-foreground)]"

                                        :

                                        "hover:bg-gray-100"

                                    }

                                `}

                            >



                                {
                                    member.avatar_url

                                    ?

                                    <img

                                        src={member.avatar_url}

                                        className="
                                            w-9
                                            h-9
                                            rounded-full
                                        "

                                    />

                                    :

                                    <div

                                        className="
                                            w-9
                                            h-9
                                            rounded-full
                                            bg-gray-300
                                            flex
                                            items-center
                                            justify-center
                                            font-bold
                                        "

                                    >

                                        {member.name[0]}

                                    </div>

                                }






                                <div>

                                    <p className="font-bold">

                                        {member.name}

                                    </p>



                                    <p
                                        className="
                                            text-xs
                                            opacity-70
                                        "
                                    >

                                        {
                                            member.label ||
                                            member.role
                                        }

                                    </p>


                                </div>




                            </button>


                        ))
                    }


                </div>







                <div

                    className="
                        flex
                        justify-end
                        gap-2
                        mt-5
                    "

                >



                    <button

                        onClick={onClose}

                        className="
                            px-4
                            py-2
                            rounded-xl
                            ring-2
                            ring-gray-300
                        "

                    >

                        Cancel

                    </button>





                    <button

                        disabled={
                            !selectedMember
                        }


                        onClick={handleAssign}

                        className="
                            px-4
                            py-2
                            rounded-xl
                            bg-[var(--primary0)]
                            text-[var(--primary0-foreground)]
                            font-bold
                            disabled:opacity-50
                        "

                    >

                        Assign

                    </button>




                </div>



            </div>


        </div>

    );

}