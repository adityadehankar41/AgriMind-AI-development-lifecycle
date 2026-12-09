
import mongoose from "mongoose";

const farmTaskSchema = new mongoose.Schema(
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
            default: null
        },

        title: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            default: ""
        },

        taskType: {
            type: String,
            enum: [
                "irrigation",
                "fertilization",
                "pesticide_application",
                "weeding",
                "pruning",
                "harvesting",
                "inspection",
                "other"
            ],
            default: "other"
        },

        dueDate: {
            type: Date,
            required: true
        },

        status: {
            type: String,
            enum: ["pending", "completed", "skipped"],
            default: "pending"
        },

        completedAt: {
            type: Date,
            default: null
        },

        reminderEnabled: {
            type: Boolean,
            default: true
        },

        reminderDate: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

farmTaskSchema.index({ owner: 1, dueDate: 1 });
farmTaskSchema.index({ farm: 1, status: 1 });

export const FarmTask = mongoose.model(
    "FarmTask",
    farmTaskSchema
);
