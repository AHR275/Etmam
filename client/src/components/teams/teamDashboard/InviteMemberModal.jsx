import {
    useState,
    useContext
} from "react";


import {
    X
} from "lucide-react";


import {
    TeamContext
} from "../../../contexts/TeamContext";



export default function InviteMemberModal({

    onClose

}){


    const {
        inviteMember,
        team
    } = useContext(TeamContext);



    const [email,setEmail] =
        useState("");



    const [loading,setLoading] =
        useState(false);



    const [error,setError] =
        useState(null);






    async function handleSubmit(e){

        e.preventDefault();


        try{


            setLoading(true);

            setError(null);



            await inviteMember(
                email,
                team.id
            );



            onClose();



        }catch(error){


            console.error(error);


            setError(
                error.message
            );


        }finally{


            setLoading(false);

        }


    }






    return (

        <div

            className="
                fixed
                inset-0
                z-50
                flex
                items-center
                justify-center
                bg-black/40
                backdrop-blur-sm
                p-4
            "

        >



            <div

                className="
                    w-full
                    max-w-md
                    rounded-2xl
                    bg-background
                    p-6
                    ring-2
                    ring-gray-700
                    shadow-xl
                "

            >




                {/* Header */}

                <div

                    className="
                        flex
                        items-center
                        justify-between
                        mb-5
                    "

                >

                    <div>

                        <h2

                            className="
                                text-xl
                                font-black
                                text-foreground
                            "

                        >

                            Invite Member

                        </h2>



                        <p

                            className="
                                mt-1
                                text-xs
                                font-semibold
                                uppercase
                                tracking-[0.14em]
                                text-muted-foreground
                            "

                        >

                            Add someone to your team

                        </p>


                    </div>





                    <button

                        type="button"

                        onClick={onClose}

                        disabled={loading}

                        className="
                            inline-flex
                            h-9
                            w-9
                            items-center
                            justify-center
                            rounded-xl
                            transition
                            hover:bg-muted
                        "

                    >

                        <X
                            className="
                                h-5
                                w-5
                            "
                        />

                    </button>


                </div>








                {
                    error && (

                        <div

                            className="
                                mb-4
                                rounded-xl
                                bg-destructive/10
                                px-3
                                py-2
                                text-sm
                                font-medium
                                text-destructive
                            "

                        >

                            {error}

                        </div>

                    )
                }







                <form

                    onSubmit={handleSubmit}

                    className="
                        space-y-5
                    "

                >




                    <div>


                        <label

                            className="
                                mb-2
                                block
                                text-sm
                                font-bold
                                text-foreground
                            "

                        >

                            Email address

                        </label>



                        <input


                            type="email"

                            required

                            value={email}

                            onChange={
                                e =>
                                setEmail(
                                    e.target.value
                                )
                            }


                            placeholder="member@example.com"


                            className="
                                h-11
                                w-full
                                rounded-xl
                                bg-transparent
                                px-4
                                text-sm
                                outline-none
                                ring-2
                                ring-gray-700
                                transition
                                focus:ring-[var(--primary0)]
                            "


                        />


                    </div>









                    <div

                        className="
                            flex
                            justify-end
                            gap-3
                        "

                    >



                        <button

                            type="button"

                            onClick={onClose}

                            disabled={loading}


                            className="
                                h-10
                                rounded-xl
                                px-4
                                text-sm
                                font-bold
                                ring-2
                                ring-gray-700
                                transition
                                hover:bg-muted
                            "

                        >

                            Cancel

                        </button>






                        <button

                            type="submit"

                            disabled={loading}


                            className="
                                h-10
                                rounded-xl
                                bg-[var(--primary0)]
                                px-5
                                text-sm
                                font-bold
                                text-[var(--primary0-foreground)]
                                transition
                                hover:opacity-90
                                disabled:opacity-50
                            "

                        >

                            {
                                loading
                                ?
                                "Sending..."
                                :
                                "Send Invite"
                            }


                        </button>



                    </div>





                </form>



            </div>



        </div>

    );

}