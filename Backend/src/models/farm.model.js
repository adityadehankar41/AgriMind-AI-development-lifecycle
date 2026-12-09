import mongoose, { Schema } from "mongoose";

const farmSchema = new Schema({
    owner:{
        type:Schema.Types.ObjectId,
        ref:"User"
    },
    farmName:{
        type:"String",
        required:true
    },
    country:{
        type:"String",
        required: true
    },
    state:{
        type:"String",
        required:true
    },
    district:{
        type:"string"
    },
    locationcoordinates:{
        type:"Object"
    },
    totalArea:{
        type:"Number",
        required:true
    },
    areaUnit:{
        type:"String",
        required:true
    },
    soilType:{
        type:"String"
    },
    irrigationType:{
        type:"String"
    }
},{timestamps:true})

export const Farm = mongoose.model("Farm", farmSchema)