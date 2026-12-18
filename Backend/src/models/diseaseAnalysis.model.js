import mongoose, { Schema } from "mongoose";
import { User } from "./user.model.js";
import { Farm } from "./farm.model.js";
import { CropCycle } from "./cropCycle.model.js";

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
        ref: CropCycle
    },
    imageUrl: {
    type: String,
    required: true
},

imagePublicId: {
    type: String,
    required: true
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
