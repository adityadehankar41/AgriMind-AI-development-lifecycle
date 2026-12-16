
import { ChatSession } from "../models/chatSession.model.js";
import { Farm } from "../models/farm.model.js";
import { CropCycle } from "../models/cropCycle.model.js";

import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asynchandelar.js";


// 1. Create Chat Session
const createChatSession = asyncHandler(async (req, res) => {

    const { title, farmId, cropCycleId, language } = req.body;

    // Check farm if provided
    if (farmId) {
        const farm = await Farm.findOne({
            _id: farmId,
            owner: req.user._id
        });

        if (!farm) {
            throw new ApiError(404, "Farm not found");
        }
    }

    // Check crop cycle if provided
    if (cropCycleId) {
        const cropCycle = await CropCycle.findOne({
            _id: cropCycleId,
            farm: farmId,
            owner: req.user._id
        });

        if (!cropCycle) {
            throw new ApiError(404, "Crop cycle not found");
        }
    }

    const chatSession = await ChatSession.create({
        owner: req.user._id,
        title,
        farm: farmId || null,
        cropCycle: cropCycleId || null,
        language: language || "en"
    });

    return res.status(201).json(
        new ApiResponse(201, chatSession, "Chat session created successfully")
    );
});


// 2. Get All Chat Sessions
const getAllChatSessions = asyncHandler(async (req, res) => {

    const chatSessions = await ChatSession.find({
        owner: req.user._id
    })
        .populate("farm")
        .populate("cropCycle")
        .sort({ lastMessageAt: -1 });

    return res.status(200).json(
        new ApiResponse(200, chatSessions, "Chat sessions fetched successfully")
    );
});


// 3. Get Chat Session By ID
const getChatSessionById = asyncHandler(async (req, res) => {

    const { sessionId } = req.params;

    const chatSession = await ChatSession.findOne({
        _id: sessionId,
        owner: req.user._id
    })
        .populate("farm")
        .populate("cropCycle");

    if (!chatSession) {
        throw new ApiError(404, "Chat session not found");
    }

    return res.status(200).json(
        new ApiResponse(200, chatSession, "Chat session fetched successfully")
    );
});


// 4. Update Chat Session
const updateChatSession = asyncHandler(async (req, res) => {

    const { sessionId } = req.params;

    const allowedFields = [
        "title",
        "language",
        "isActive"
    ];

    const updateData = {};

    for (const field of allowedFields) {
        if (req.body[field] !== undefined) {
            updateData[field] = req.body[field];
        }
    }

    if (Object.keys(updateData).length === 0) {
        throw new ApiError(400, "No fields provided for update");
    }

    const chatSession = await ChatSession.findOneAndUpdate(
        {
            _id: sessionId,
            owner: req.user._id
        },
        {
            $set: updateData
        },
        {
            new: true,
            runValidators: true
        }
    );

    if (!chatSession) {
        throw new ApiError(404, "Chat session not found");
    }

    return res.status(200).json(
        new ApiResponse(200, chatSession, "Chat session updated successfully")
    );
});


// 5. Delete Chat Session
const deleteChatSession = asyncHandler(async (req, res) => {

    const { sessionId } = req.params;

    const chatSession = await ChatSession.findOneAndDelete({
        _id: sessionId,
        owner: req.user._id
    });

    if (!chatSession) {
        throw new ApiError(404, "Chat session not found");
    }

    return res.status(200).json(
        new ApiResponse(200, {}, "Chat session deleted successfully")
    );
});


export {
    createChatSession,
    getAllChatSessions,
    getChatSessionById,
    updateChatSession,
    deleteChatSession
};
