import express from 'express'
import cors from 'cors'
import cookieParser from "cookie-parser";

const app = express()

app.use(cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true
}))
app.use(express.json({limit:"16kb"}))// this is to get data from form json
app.use(express.urlencoded({extended:true, limit:"16kb"})) //this is use to get url data
app.use(express.static("public")) // this is for images or file or any thing to store in our device
app.use(cookieParser()) //this is for cookis from userbrowser


import userRouter from './routes/user.routes.js'
import farmRouter from"./routes/farm.routes.js"
import cropCycle from "./routes/cropCycle.routes.js"
import soilAnalysis from "./routes/soilAnalysis.router.js"
import diseasesAnalysisRouter from "./routes/diseasesAnalysis.routes.js"
import treatmentRouter from "./routes/treatment.routes.js"
import cropRecommendationRouter from "./routes/cropRecommendation.routes.js"
import yieldPredictionRouter from"./routes/yieldPrediction.routes.js"
import wheatherRecordRouter from "./routes/wheatherRecord.router.js"
import farmTaskRouter from "./routes/farmTask.routes.js"
import chatSessionRouter from "./routes/chatSession.routes.js"
import chatMessageRouter from "./routes/chatMessage.router.js"



app.use("/api/v1/users", userRouter)
app.use("/api/v1/farm", farmRouter)
app.use("/api/v1/cropCycle", cropCycle)
app.use("/api/v1/soilAnalysis", soilAnalysis)
app.use("/api/v1/diseasesAnalysis", diseasesAnalysisRouter)
app.use("/api/v1/treatment", treatmentRouter)
app.use("/api/v1/crop-recommendations", cropRecommendationRouter);
app.use("/api/v1/yield-Prediction", yieldPredictionRouter);
app.use("/api/v1/wheather-Record", wheatherRecordRouter);
app.use("/api/v1/farm-Task", farmTaskRouter);
app.use("/api/v1/chat-sessions", chatSessionRouter);
app.use("/api/v1/chat-Message", chatMessageRouter);

export {app}