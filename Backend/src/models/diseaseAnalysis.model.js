import mongoose, { Schema } from "mongoose";
import { User } from "./user.model.js";
import { Farm } from "./farm.model.js";
import { cropeCycle } from "./cropeCycle.model.js";

const diseaseAnalysisSchema = new Schema({
    owner:{
        type: Schema.Types.ObjectId,
        ref: User
    },
    farm:{
        type: Schema.Types.ObjectId,
        ref: Farm
    },
    cropCycle:{
        type: Schema.Types.ObjectId,
        ref: cropeCycle
    },
    image_url:{
        type:String
    },
    image_publicID:{
        type:String
    },
    confidence:{
        type: Number
    },
    severity:{
        type: String
    },
    severityPercentage:{
        type: Number
    },
    symptoms:{
        type: Array
    },
    modelVersion:{
        type: String
    },
    status:{
        type:String
    }
},{timestamp:true})

export const diseaseAnalysis = mongoose.model("diseaseAnalysis",diseaseAnalysisSchema)
