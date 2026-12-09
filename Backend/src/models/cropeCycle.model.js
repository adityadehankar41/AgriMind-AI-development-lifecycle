import mongoose, { Schema } from "mongoose";
import { Farm } from "./farm.model.js";
import { User } from "./user.model.js";

const cropeCycleSchema = new Schema({
    farm:{
        type: Schema.Types.ObjectId,
        ref: Farm
    },
    owner:{
        type: Schema.Types.ObjectId,
        ref: User
    },
    cropName: {
        type: String,
        required: true
    },
    cropeVariety:{
        type: String
    },
    area:{
        type: Number
    },
    areaUnit:{
        type: String
    },
    sowingDate:{
        type: Date
    },
    expectedHarvestDate:{
        type: Date
    },
    actualHarvestDate:{
        type:Date
    },
    gowthStage:{
        type: String 
    },
    status:{
        type: String
    }

},{timestamps:true})


export const cropeCycle = mongoose.model("cropeCycle",cropeCycleSchema)