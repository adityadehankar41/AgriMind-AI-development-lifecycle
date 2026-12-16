
import { ChatMessage } from "../models/chatMessage.model.js";
import { ChatSession } from "../models/chatSession.model.js";

import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asynchandelar.js";


// 1. Send Message
const sendMessage = asyncHandler(async (req, res) => {

    const { sessionId } = req.params;
    const { content, attachments } = req.body;

    if (!content) {
        throw new ApiError(400, "Message content is required");
    }

    // Check chat session
    const session = await ChatSession.findOne({
        _id: sessionId,
        owner: req.user._id
    });

    if (!session) {
        throw new ApiError(404, "Chat session not found");
    }

    // Save user message
    const message = await ChatMessage.create({
        session: sessionId,
        owner: req.user._id,
        role: "user",
        content,
        attachments: attachments || []
    });

    // Update last message time
    session.lastMessageAt = new Date();
    await session.save();

    return res.status(201).json(
        new ApiResponse(201, message, "Message sent successfully")
    );
});


// 2. Get All Messages Of A Chat
const getChatMessages = asyncHandler(async (req, res) => {

    const { sessionId } = req.params;

    const session = await ChatSession.findOne({
        _id: sessionId,
        owner: req.user._id
    });

    if (!session) {
        throw new ApiError(404, "Chat session not found");
    }

    const messages = await ChatMessage.find({
        session: sessionId,
        owner: req.user._id
    }).sort({ createdAt: 1 });

    return res.status(200).json(
        new ApiResponse(200, messages, "Messages fetched successfully")
    );
});


// 3. Get Message By ID
const getChatMessageById = asyncHandler(async (req, res) => {

    const { messageId } = req.params;

    const message = await ChatMessage.findOne({
        _id: messageId,
        owner: req.user._id
    });

    if (!message) {
        throw new ApiError(404, "Message not found");
    }

    return res.status(200).json(
        new ApiResponse(200, message, "Message fetched successfully")
    );
});


// 4. Update Message
const updateChatMessage = asyncHandler(async (req, res) => {

    const { messageId } = req.params;
    const { content } = req.body;

    if (!content) {
        throw new ApiError(400, "Message content is required");
    }

    const message = await ChatMessage.findOneAndUpdate(
        {
            _id: messageId,
            owner: req.user._id,
            role: "user"
        },
        {
            $set: { content }
        },
        {
            new: true,
            runValidators: true
        }
    );

    if (!message) {
        throw new ApiError(404, "User message not found");
    }

    return res.status(200).json(
        new ApiResponse(200, message, "Message updated successfully")
    );
});


// 5. Delete Message
const deleteChatMessage = asyncHandler(async (req, res) => {

    const { messageId } = req.params;

    const message = await ChatMessage.findOneAndDelete({
        _id: messageId,
        owner: req.user._id,
        role: "user"
    });

    if (!message) {
        throw new ApiError(404, "User message not found");
    }

    return res.status(200).json(
        new ApiResponse(200, {}, "Message deleted successfully")
    );
});


export {
    sendMessage,
    getChatMessages,
    getChatMessageById,
    updateChatMessage,
    deleteChatMessage
};
