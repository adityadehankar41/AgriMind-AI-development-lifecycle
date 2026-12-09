
import mongoose from "mongoose";

const recommendedCropSchema = new mongoose.Schema(
    {
        cropName: {
            type: String,
            required: true,
            trim: true
        },

        cropVariety: {
            type: String,
            default: null
        },

        suitabilityScore: {
            type: Number,
            min: 0,
            max: 100,
            required: true
        },

        reason: {
            type: String,
            default: ""
        },

        waterRequirement: {
            type: String,
            enum: ["low", "medium", "high", "unknown"],
            default: "unknown"
        },

        expectedDuration: {
            type: Number,
            default: null
        }
    },
    { _id: false }
);

const cropRecommendationSchema = new mongoose.Schema(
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
            required: true,
            index: true
        },

        soilAnalysis: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "SoilAnalysis",
            default: null
        },

        season: {
            type: String,
            enum: [
                "kharif",
                "rabi",
                "zaid",
                "spring",
                "summer",
                "winter",
                "other"
            ],
            required: true
        },

        recommendations: {
            type: [recommendedCropSchema],
            default: []
        },

        inputFactors: {
            soilType: String,
            ph: Number,
            nitrogen: Number,
            phosphorus: Number,
            potassium: Number,
            temperature: Number,
            rainfall: Number,
            location: String
        },

        modelVersion: {
            type: String,
            default: null
        },

        status: {
            type: String,
            enum: ["pending", "processing", "completed", "failed"],
            default: "pending"
        }
    },
    {
        timestamps: true
    }
);

cropRecommendationSchema.index({ owner: 1, createdAt: -1 });
cropRecommendationSchema.index({ farm: 1, createdAt: -1 });

export const CropRecommendation = mongoose.model(
    "CropRecommendation",
    cropRecommendationSchema
);
