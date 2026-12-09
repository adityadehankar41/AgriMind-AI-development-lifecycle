
import mongoose from "mongoose";

const chatSessionSchema = new mongoose.Schema(
    {
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },

        title: {
            type: String,
            default: "New Conversation"
        },

        farm: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Farm",
            default: null
        },

        cropCycle: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "CropCycle",
            default: null
        },

        language: {
            type: String,
            default: "en"
        },

        isActive: {
            type: Boolean,
            default: true
        },

        lastMessageAt: {
            type: Date,
            default: Date.now
        }
    },
    {
        timestamps: true
    }
);

chatSessionSchema.index({ owner: 1, lastMessageAt: -1 });

export const ChatSession = mongoose.model(
    "ChatSession",
    chatSessionSchema
);
