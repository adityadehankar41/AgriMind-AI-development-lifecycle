import { Router } from "express";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { createSoilAnalysis, deleteSoilAnalysis, getAllSoilAnalyses, getSoilAnalysisById, updateSoilAnalysis } from "../controllers/soilAnalysis.controller.js";

const router = Router()

router.route("/farm/:farmId/soil")
.post(verifyJWT,createSoilAnalysis)
.get(verifyJWT,getAllSoilAnalyses)

router.route("/soil/:soilAnalysisId")
.get(verifyJWT, getSoilAnalysisById )
.patch(verifyJWT,updateSoilAnalysis)
.delete(verifyJWT,deleteSoilAnalysis)

export default router