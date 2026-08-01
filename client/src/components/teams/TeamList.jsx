import TeamCard from "./TeamCard";


export default function TeamList({
    teams,
    onTeamClick
}) {


    if(!teams?.length){

        return (

            <div
                className="
                    text-center
                    text-gray-500
                    py-10
                "
            >

                No teams found

            </div>

        );

    }



    return (

        <div
            className="
                grid
                grid-cols-1
                md:grid-cols-2
                lg:grid-cols-3
                gap-5
            "
        >

            {
                teams.map(team => (

                    <TeamCard

                        key={team.id}

                        team={team}

                        

                    />

                ))
            }


        </div>

    );

}