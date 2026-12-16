import { Router } from "express";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { createDiseaseAnalysis, deleteDiseaseAnalysis, getAllDiseaseAnalyses, getDiseaseAnalysisById, predictDisease, updateDiseaseAnalysis } from "../controllers/diseasesAnalysis.controller.js";

import { upload } from "../middleware/multer.middleware.js";

const router = Router()

router.route("/farms/:farmId/disease-analysis")
.post(verifyJWT,upload.single("image"),createDiseaseAnalysis)
.get(verifyJWT,getAllDiseaseAnalyses)


router.route("/disease-analysis/:diseaseAnalysisId/predice").post(verifyJWT,predictDisease)

router.route("/disease-analysis/:diseaseAnalysisId")
.get(verifyJWT,getDiseaseAnalysisById)
.patch(verifyJWT, updateDiseaseAnalysis)
.delete(verifyJWT, deleteDiseaseAnalysis)

export default router