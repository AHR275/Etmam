import TeamTaskCard from "./teamTaskCard";


export default function TeamTaskList({
    tasks = []
}) {


    if(tasks.length === 0){

        return (

            <div
                className="
                    text-gray-500
                    text-center
                    py-4
                "
            >

                No tasks assigned

            </div>

        );

    }



    return (

        <div
            className="
                space-y-3
            "
        >

            {
                tasks.map(task => (

                    <TeamTaskCard

                        key={task.id}

                        task={task}

                    />

                ))
            }

        </div>

    );

}