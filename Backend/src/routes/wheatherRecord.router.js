import { Router } from "express";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { createWeatherRecord, deleteWeatherRecord, getAllWeatherRecords, getWeatherRecordById, updateWeatherRecord } from "../controllers/wheatherRecord.controller.js";

const router = Router()

router.route("/")
.post(verifyJWT, createWeatherRecord)
.get(verifyJWT, getAllWeatherRecords)

router.route("/:wheatherId")
.get(verifyJWT, getWeatherRecordById)
.patch(verifyJWT, updateWeatherRecord)
.delete(verifyJWT, deleteWeatherRecord)

export default router