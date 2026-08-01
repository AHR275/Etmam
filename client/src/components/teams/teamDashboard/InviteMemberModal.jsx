import {
    useState
} from "react";


import {
    TeamContext
} from "../../../contexts/TeamContext";
import { useContext } from "react";



export default function InviteMemberModal({

    onClose

}){


    const {
        inviteMember,team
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



            await inviteMember(email,team.id);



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
                bg-black/40
                flex
                items-center
                justify-center
            "

        >


            <div

                className="
                    bg-white
                    rounded-lg
                    p-6
                    w-96
                "

            >


                <h2

                    className="
                        text-lg
                        font-bold
                        mb-4
                    "

                >

                    Invite Member

                </h2>




                {
                    error && (

                        <p

                            className="
                                text-red-500
                                text-sm
                                mb-3
                            "

                        >

                            {error}

                        </p>

                    )
                }




                <form

                    onSubmit={handleSubmit}

                >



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

                        placeholder="Enter email address"

                        className="
                            w-full
                            border
                            rounded
                            p-2
                            mb-4
                        "

                    />





                    <div

                        className="
                            flex
                            justify-end
                            gap-2
                        "

                    >



                        <button

                            type="button"

                            onClick={onClose}

                            disabled={loading}

                            className="
                                px-3
                                py-2
                                border
                                rounded
                            "

                        >

                            Cancel

                        </button>





                        <button

                            type="submit"

                            disabled={loading}

                            className="
                                px-3
                                py-2
                                bg-blue-500
                                text-white
                                rounded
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