import { Router } from "express";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { createChatSession, deleteChatSession, getAllChatSessions, getChatSessionById, updateChatSession } from "../controllers/chatSession.controller.js";

const router = Router()

router.route("/")
.post(verifyJWT, createChatSession)
.get(verifyJWT, getAllChatSessions)

router.route("/:sessionId")
.get(verifyJWT, getChatSessionById)
.patch(verifyJWT, updateChatSession)
.delete(verifyJWT, deleteChatSession)

export default router