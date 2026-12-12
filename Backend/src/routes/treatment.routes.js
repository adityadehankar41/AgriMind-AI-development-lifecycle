import { Router } from "express";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { createTreatment, deleteTreatment, getAllTreatments, getTreatmentById, updateTreatment } from "../controllers/treatment.controller.js";

const router = Router()

router.route("/")
.post(verifyJWT, createTreatment)
.get(verifyJWT, getAllTreatments)

router.route("/:treatmentId")
.get(verifyJWT, getTreatmentById)
.patch(verifyJWT, updateTreatment)
.delete(verifyJWT, deleteTreatment)


export default router