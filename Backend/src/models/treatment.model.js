
import mongoose from "mongoose";

const treatmentItemSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true
        },

        description: {
            type: String,
            default: ""
        },

        applicationMethod: {
            type: String,
            default: ""
        },

        productName: {
            type: String,
            default: null
        },

        dosage: {
            type: String,
            default: null
        },

        precautions: {
            type: [String],
            default: []
        },

        sourceName: {
            type: String,
            default: null
        },

        sourceUrl: {
            type: String,
            default: null
        },

        verificationStatus: {
            type: String,
            enum: ["pending", "verified", "rejected"],
            default: "pending"
        }
    },
    { _id: true }
);

const treatmentSchema = new mongoose.Schema(
    {
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },

        diseaseAnalysis: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "DiseaseAnalysis",
            required: true,
            index: true
        },

        diseaseName: {
            type: String,
            required: true
        },

        cropName: {
            type: String,
            required: true
        },

        country: {
            type: String,
            required: true
        },

        organicTreatments: {
            type: [treatmentItemSchema],
            default: []
        },

        chemicalTreatments: {
            type: [treatmentItemSchema],
            default: []
        },

        generalPrecautions: {
            type: [String],
            default: []
        },

        reviewStatus: {
            type: String,
            enum: ["pending", "verified", "rejected"],
            default: "pending"
        },

        reviewedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        verifiedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

treatmentSchema.index({ owner: 1, createdAt: -1 });

export const Treatment = mongoose.model(
    "Treatment",
    treatmentSchema
);
