import {Router} from "express"
import { createCropCycle, getAllCropCycles,getCropCycleById, updateCropCycle, deleteCropCycle } from "../controllers/cropeCycle.controller.js"
import {verifyJWT} from "../middleware/auth.middleware.js"

const router = Router()

// Farm-specific crop routes
router.route("/farms/:farmId/crops")
    .post(verifyJWT, createCropCycle)
    .get(verifyJWT, getAllCropCycles);

// Individual crop routes
router.route("/crops/:cropCycleId")
    .get(verifyJWT, getCropCycleById)
    .patch(verifyJWT, updateCropCycle)
    .delete(verifyJWT, deleteCropCycle);

export default router