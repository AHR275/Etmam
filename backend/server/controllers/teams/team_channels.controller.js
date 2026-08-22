import {
    createChannelService,
    getTeamChannelsService,

    createMessageService,
    getMessagesService, 
} from "../../services/teams/team_index.js"

import { createServiceError } from "../../helpers/general.helper.js";


export async function createChannel(req,res){

    try{
        const {userId}= req.user; 
        if(!userId)
            return createServiceError("UnAuth",401);


        const {teamId}=req.params;

        const {name,description}=req.body;


        const channel =
            await createChannelService({
                teamId,
                userId:req.user.userId,
                name,
                description
            });


        return res.status(201)
        .json(channel);


    }catch(error){

        console.error(
            "CREATE CHANNEL ERROR",
            error
        );


        return res.status(
            error.status || 500
        )
        .json({
            message:error.message
        });
    }

}





export async function getTeamChannels(req,res){

    try{

        const {
            teamId
        } = req.params;


        const userId =
            req.user.userId;



        const channels =
            await getTeamChannelsService({
                teamId,
                userId
            });



        return res.json({
            ok:true,
            channels
        });



    }catch(error){

        console.error(
            "GET CHANNELS ERROR:",
            error
        );


        return res.status(
            error.status || 500
        )
        .json({
            ok:false,
            message:error.message
        });

    }

}




export async function createMessage(req,res){

    try{

        const {
            channelId
        } = req.params;


        const {
            content
        } = req.body;


        const userId =
            req.user.userId;



        const message =
            await createMessageService({
                channelId,
                userId,
                content
            });



        return res.status(201)
        .json({
            ok:true,
            message
        });



    }catch(error){

        console.error(
            "CREATE MESSAGE ERROR:",
            error
        );


        return res.status(
            error.status || 500
        )
        .json({
            ok:false,
            message:error.message
        });

    }

}


export async function getMessages(req,res){

    try{

        const {
            channelId
        } = req.params;


        const {
            limit,
            before
        } = req.query;


        const userId =
            req.user.userId;



        const messages =
            await getMessagesService({
                channelId,
                userId,
                limit,
                before
            });



        return res.json({
            ok:true,
            messages
        });



    }catch(error){

        console.error(
            "GET MESSAGES ERROR:",
            error
        );


        return res.status(
            error.status || 500
        )
        .json({
            ok:false,
            message:error.message
        });

    }

}