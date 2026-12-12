import { Router } from "express";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { createCropRecommendation, deleteCropRecommendation, getAllCropRecommendations, getCropRecommendationById, updateCropRecommendation } from "../controllers/cropRecommendation.controller.js";

const router = Router()

router.route("/")
.post(verifyJWT, createCropRecommendation)
.get(verifyJWT,getAllCropRecommendations)

router.route("/:recommendationById")
.get(verifyJWT, getCropRecommendationById)
.patch(verifyJWT, updateCropRecommendation)
.delete(verifyJWT, deleteCropRecommendation)

export default router