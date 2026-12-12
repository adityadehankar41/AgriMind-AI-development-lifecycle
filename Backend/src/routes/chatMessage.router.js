import { Router } from "express";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { deleteChatMessage, getChatMessageById, getChatMessages, sendMessage, updateChatMessage } from "../controllers/chatMessage.controller.js";

const router = Router()

router.route("/:sessionId/messages")
.post(verifyJWT, sendMessage)
.get(verifyJWT, getChatMessages)

router.route("/messages/:messageId")
.get(verifyJWT, getChatMessageById)
.patch(verifyJWT, updateChatMessage)
.delete(verifyJWT, deleteChatMessage)

export default router