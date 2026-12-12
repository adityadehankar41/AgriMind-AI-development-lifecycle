import { Router } from "express";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { createFarmTask, deleteFarmTask, getAllFarmTasks, getFarmTaskById, updateFarmTask } from "../controllers/farmTask.controller.js";

const router = Router()

router.route("/")
.post(verifyJWT, createFarmTask)
.get(verifyJWT, getAllFarmTasks)

router.route("/:taskId")
.get(verifyJWT, getFarmTaskById)
.patch(verifyJWT, updateFarmTask)
.delete(verifyJWT, deleteFarmTask)

export default router