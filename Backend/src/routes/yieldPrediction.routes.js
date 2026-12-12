import { Router } from "express";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { createYieldPrediction, deleteYieldPrediction, getAllYieldPredictions, getYieldPredictionById, updateYieldPrediction } from "../controllers/yieldPrediction.controller.js";

const router = Router()

router.route("/")
.post(verifyJWT, createYieldPrediction)
.get(verifyJWT, getAllYieldPredictions)

router.route("/:predictionId")
.get(verifyJWT, getYieldPredictionById)
.patch(verifyJWT, updateYieldPrediction)
.delete(verifyJWT, deleteYieldPrediction)

export default router