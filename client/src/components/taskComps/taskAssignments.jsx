import { UserCheck, Clock, Users } from "lucide-react";

export default function TaskAssignments({ scope }) {

    if (!scope || scope.type !== "team" ) {
        return null;
    }

    const { name: teamName, status  } = scope;
    const {assignedBy , assignedTo} = scope?.assignment;
    

    return (
        <div className="mb-2 border-y border-border py-2">

            <div className="flex items-center gap-1.5 text-xs mb-2">
                <Users className="w-3.5 h-3.5 text-muted-foreground" />

                <span className="text-muted-foreground">
                    Team:
                </span>

                <span className="font-semibold">
                    {teamName}
                </span>
            </div>

            {assignedTo && (
                <div className="flex items-center gap-2 mb-2">

                    {
                        assignedTo.avatar_url
                        ?
                        <img
                            src={assignedTo.avatar_url}
                            className="w-6 h-6 rounded-full"
                        />
                        :
                        <div className="
                            w-6 h-6 rounded-full bg-secondary
                            flex items-center justify-center text-xs font-bold
                        ">
                            {assignedTo.name?.[0]}
                        </div>
                    }

                    <div className="leading-tight">
                        <p className="text-[11px] text-muted-foreground">
                            assign to
                        </p>

                        <p className="text-xs font-semibold">
                            {assignedTo.name}
                        </p>
                    </div>

                </div>
            )}

            <div className="flex justify-between text-[11px] text-muted-foreground">

                {
                    assignedBy && (
                        <div className="flex items-center gap-1">
                            <UserCheck className="w-3 h-3" />

                            <span>
                                {assignedBy.name}
                            </span>
                        </div>
                    )
                }

                {
                    status && (
                        <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />

                            <span className="capitalize">
                                {status}
                            </span>
                        </div>
                    )
                }

            </div>

        </div>
    );
}