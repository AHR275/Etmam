import {
    useState
} from "react";


export default function CreateTeamModal({
    open,
    onClose,
    onCreate
}) {


    const [name,setName] =
        useState("");

    const [description,setDescription] =
        useState("");


    const [loading,setLoading] =
        useState(false);



    if(!open){

        return null;

    }



    async function handleSubmit(e){

        e.preventDefault();


        if(!name.trim()){

            return;

        }


        try{


            setLoading(true);


            await onCreate({

                name,

                description

            });



            setName("");

            setDescription("");

            onClose();



        }catch(error){

            console.error(error);

        }finally{

            setLoading(false);

        }

    }




    return (

        <div
            className="
                fixed
                inset-0
                bg-black/50
                flex
                items-center
                justify-center
            "
        >


            <form

                onSubmit={handleSubmit}

                className="
                    bg-white
                    rounded-xl
                    p-6
                    w-full
                    max-w-md
                "

            >


                <h2
                    className="
                        text-xl
                        font-bold
                        mb-5
                    "
                >

                    Create Team

                </h2>




                <input

                    value={name}

                    onChange={
                        e=>setName(e.target.value)
                    }

                    placeholder="Team name"

                    className="
                        w-full
                        border
                        rounded-lg
                        p-3
                        mb-3
                    "

                />




                <textarea

                    value={description}

                    onChange={
                        e=>setDescription(e.target.value)
                    }

                    placeholder="Description"

                    className="
                        w-full
                        border
                        rounded-lg
                        p-3
                        mb-5
                    "

                />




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

                        className="
                            px-4
                            py-2
                            rounded-lg
                            border
                        "

                    >

                        Cancel

                    </button>




                    <button

                        disabled={loading}

                        className="
                            px-4
                            py-2
                            rounded-lg
                            bg-black
                            text-white
                        "

                    >

                        {
                            loading
                            ?
                            "Creating..."
                            :
                            "Create"
                        }


                    </button>


                </div>


            </form>


        </div>

    );

}