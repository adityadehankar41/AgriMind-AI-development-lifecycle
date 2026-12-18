// import mongoose, { Schema } from "mongoose";

// const farmSchema = new Schema({
//     owner:{
//         type:Schema.Types.ObjectId,
//         ref:"User"
//     },
//     farmName:{
//         type:"String",
//         required:true
//     },
//     country:{
//         type:"String",
//         required: true
//     },
//     state:{
//         type:"String",
//         required:true
//     },
//     district:{
//         type:"string"
//     },
//     locationcoordinates:{
//         type:"Object"
//     },
//     totalArea:{
//         type:"Number",
//         required:true
//     },
//     areaUnit:{
//         type:"String",
//         required:true
//     },
//     soilType:{
//         type:"String"
//     },
//     irrigationType:{
//         type:"String"
//     }
// },{timestamps:true})

// export const Farm = mongoose.model("Farm", farmSchema)



import mongoose, { Schema } from "mongoose";

const farmSchema = new Schema({

    owner: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    farmName: {
        type: String,
        required: true,
        trim: true
    },

    country: {
        type: String,
        required: true
    },

    state: {
        type: String,
        required: true
    },

    district: {
        type: String,
        required: true
    },

    locationCoordinates: {
        latitude: {
            type: Number
        },
        longitude: {
            type: Number
        }
    },

    totalArea: {
        type: Number,
        required: true
    },

    areaUnit: {
    type: String,
    enum: ["acre", "hectare", "sq_meter"],
    required: true
    },

    soilType: {
        type: String
    },

    irrigationType: {
        type: String,
        enum: ["drip", "sprinkler", "flood", "rainfed", "other"]
    }

}, { timestamps: true });

export const Farm = mongoose.model("Farm", farmSchema);
