import {Router} from "express"
import { verifyJWT } from "../middleware/auth.middleware.js"
import { createFarm, deleteFarm, getAllFarm, getFarmById, getFarmStats, updateFarm, updateFarmLocation } from "../controllers/farm.controller.js"

const router = Router()

router.route("/creat-farm").post(verifyJWT,createFarm)
router.route("/get-allfarms").get(verifyJWT,getAllFarm)
router.route("/:farmId").get(verifyJWT, getFarmById)
router.route("/:farmId").patch(verifyJWT, updateFarm)
router.route("/:farmId").delete(verifyJWT,deleteFarm)
router.route("/:farmId/stats").get(verifyJWT,getFarmStats)
router.route("/:farmId/location").patch(verifyJWT,updateFarmLocation)


export default router