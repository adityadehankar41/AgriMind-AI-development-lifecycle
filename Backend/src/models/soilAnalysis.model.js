
import mongoose from "mongoose";

const soilAnalysisSchema = new mongoose.Schema(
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

        cropCycle: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "CropCycle",
            default: null
        },

        soilType: {
            type: String,
            enum: [
                "sandy",
                "clay",
                "silty",
                "loamy",
                "black",
                "red",
                "alluvial",
                "other"
            ],
            required: true
        },

        // Soil nutrient values
        nutrients: {
            nitrogen: {
                value: { type: Number, min: 0 },
                unit: { type: String, default: "mg/kg" }
            },

            phosphorus: {
                value: { type: Number, min: 0 },
                unit: { type: String, default: "mg/kg" }
            },

            potassium: {
                value: { type: Number, min: 0 },
                unit: { type: String, default: "mg/kg" }
            },

            organicCarbon: {
                value: { type: Number, min: 0 },
                unit: { type: String, default: "%" }
            }
        },

        ph: {
            type: Number,
            min: 0,
            max: 14
        },

        moisture: {
            value: { type: Number, min: 0 },
            unit: { type: String, default: "%" }
        },

        // Uploaded laboratory report
        report: {
            url: String,
            publicId: String
        },

        // AI-generated soil interpretation
        analysisResult: {
            fertilityLevel: {
                type: String,
                enum: ["low", "medium", "high"]
            },

            deficiencies: [{
                nutrient: String,
                severity: {
                    type: String,
                    enum: ["low", "moderate", "high"]
                },
                recommendation: String
            }],

            suggestions: [String],
            summary: String
        },

        analysisStatus: {
            type: String,
            enum: ["pending", "processing", "completed", "failed"],
            default: "pending"
        },

        testedAt: {
            type: Date,
            default: Date.now
        },

        modelVersion: {
            type: String,
            default: null
        }
    },
    {
        timestamps: true
    }
);

// Useful for retrieving a farmer's soil analysis history
soilAnalysisSchema.index({ owner: 1, createdAt: -1 });
soilAnalysisSchema.index({ farm: 1, testedAt: -1 });

export const SoilAnalysis = mongoose.model(
    "SoilAnalysis",
    soilAnalysisSchema
);
