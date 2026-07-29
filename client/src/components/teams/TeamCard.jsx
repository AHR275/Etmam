import { useNavigate } from "react-router-dom";


export default function TeamCard({ team }) {


    const navigate = useNavigate();



    function openTeam(){

        navigate(
            `/dashboard/teams/team/${team.id}`
        );

    }



    return (

        <div
            onClick={openTeam}

            className="
                group
                relative
                cursor-pointer

                overflow-hidden

                rounded-3xl

                border
                border-border

                bg-card/60

                backdrop-blur-xl

                p-6

                transition-all
                duration-300

                hover:-translate-y-1

                hover:shadow-xl

                hover:border-[var(--primary0)]/30
            "
        >


            {/* Background glow */}

            <div
                className="
                    absolute

                    -right-16
                    -top-16

                    h-40
                    w-40

                    rounded-full

                    bg-[var(--primary0)]/10

                    blur-3xl

                    transition-all
                    duration-300

                    group-hover:bg-[var(--primary0)]/20
                "
            />



            <div
                className="
                    relative

                    flex

                    items-start

                    justify-between
                "
            >



                <div
                    className="
                        flex

                        items-center

                        gap-4
                    "
                >



                    {/* Team Avatar */}

                    <div
                        className="
                            flex

                            h-14
                            w-14

                            items-center

                            justify-center

                            rounded-2xl

                            bg-[var(--primary0)]/10

                            text-xl

                            font-bold

                            text-[var(--primary0)]

                            transition-transform

                            duration-300

                            group-hover:scale-105
                        "
                    >

                        {
                            team.name
                                ?.charAt(0)
                                ?.toUpperCase()
                        }

                    </div>





                    {/* Team Info */}

                    <div>

                        <h2
                            className="
                                text-lg

                                font-semibold

                                text-foreground

                                transition-colors

                                duration-200

                                group-hover:text-[var(--primary0)]
                            "
                        >

                            {team.name}

                        </h2>



                        <p
                            className="
                                mt-1

                                text-sm

                                text-muted-foreground
                            "
                        >

                            {team.role}

                        </p>


                    </div>


                </div>





                {/* Notifications */}

                {
                    team.unread_notifications > 0 && (

                        <div
                            className="
                                flex

                                h-7

                                min-w-7

                                items-center

                                justify-center

                                rounded-full

                                bg-red-500

                                px-2

                                text-xs

                                font-semibold

                                text-white
                            "
                        >

                            {team.unread_notifications}

                        </div>

                    )
                }



            </div>






            {/* Bottom section */}

            <div
                className="
                    relative

                    mt-6

                    flex

                    items-center

                    justify-between
                "
            >



                <div
                    className="
                        flex

                        items-center

                        gap-2

                        text-sm

                        text-muted-foreground
                    "
                >

                    <div
                        className="
                            h-2

                            w-2

                            rounded-full

                            bg-[var(--primary0)]
                        "
                    />


                    <span>

                        {team.members_count ?? 0}
                        {" "}
                        Members

                    </span>


                </div>





                <div
                    className="
                        rounded-full

                        bg-secondary

                        px-3

                        py-1

                        text-xs

                        font-medium

                        text-muted-foreground
                    "
                >

                    Team

                </div>



            </div>



        </div>

    );

}