export default function CreateTeamButton({
    onClick
}) {


    return (

        <button

            onClick={onClick}

            className="
                px-5
                py-2
                rounded-lg
                bg-black
                text-white
                hover:opacity-80
            "

        >

            + Create Team

        </button>

    );

}