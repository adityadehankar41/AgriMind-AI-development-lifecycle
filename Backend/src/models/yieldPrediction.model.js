
import mongoose from "mongoose";

const yieldPredictionSchema = new mongoose.Schema(
    {
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },

        farm: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Farm",
            required: true
        },

        cropCycle: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "CropCycle",
            required: true,
            index: true
        },

        predictedYield: {
            type: Number,
            required: true,
            min: 0
        },

        yieldUnit: {
            type: String,
            enum: ["kg/ha", "tonnes/ha", "kg/acre", "tonnes/acre"],
            required: true
        },

        predictedProduction: {
            type: Number,
            min: 0,
            default: null
        },

        productionUnit: {
            type: String,
            default: null
        },

        predictionRange: {
            lower: {
                type: Number,
                default: null
            },
            upper: {
                type: Number,
                default: null
            }
        },

        factors: {
            soilCondition: String,
            weatherCondition: String,
            cropGrowthStage: String,
            rainfall: Number,
            temperature: Number
        },

        modelVersion: {
            type: String,
            default: null
        },

        predictionStatus: {
            type: String,
            enum: ["pending", "processing", "completed", "failed"],
            default: "pending"
        },

        predictionDate: {
            type: Date,
            default: Date.now
        }
    },
    {
        timestamps: true
    }
);

yieldPredictionSchema.index({ owner: 1, createdAt: -1 });

export const YieldPrediction = mongoose.model(
    "YieldPrediction",
    yieldPredictionSchema
);
