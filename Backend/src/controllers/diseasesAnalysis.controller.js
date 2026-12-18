import {  diseaseAnalysis } from "../models/diseaseAnalysis.model.js";
import { Farm } from "../models/farm.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asynchandelar.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";

const createDiseaseAnalysis = asyncHandler(async(req,res)=>{
    const { farmId } = req.params
    const { cropeCycleId } = req.body

    const imageLocalPath = req.file?.path

    if(!imageLocalPath){
        throw new ApiError(400,"Crop image is required")
    }

    const farm = await Farm.findOne({
        _id: farmId,
        owner: req.user._id
    })

    if(!farm){
        throw new ApiError(400,"Crop Cycle not found")
    }

    const uploadImage = await uploadOnCloudinary(imageLocalPath)

    if(!uploadImage){
        throw new ApiError(400, "Image upload Failed")
    }
    if (!uploadImage?.secure_url || !uploadImage?.public_id) {
    throw new ApiError(400, "Image upload failed");
}

    const diseaseAnalysisRecord = await diseaseAnalysis.create({
        owner: req.user._id,
        farm: farmId,
        cropCycle: cropeCycleId || undefined,

        imageUrl: uploadImage.secure_url,
        imagePublicId: uploadImage.public_id,
        status: "pending"
    })


    return res
    .status(200)
    .json(new ApiResponse(200, diseaseAnalysisRecord,"Crop image uploaded successfully. Ready for disease prediction."))
})

const predictDisease = asyncHandler(async(req,res)=>{
    const { diseaseAnalysisId } = req.params

    const diseaseAnalysisRecord = await diseaseAnalysis.findOne({
        _id: diseaseAnalysisId,
        owner: req.user._id
    })
    console.log("Disease Analysis Record:", diseaseAnalysisRecord);


    if(!diseaseAnalysisRecord){
        throw new ApiError(404, "Disease analysis not found")
    }
    if(!diseaseAnalysisRecord.imageUrl){
        throw new ApiError(404, "crop image is not available")
    }

    const AI_SERVICE_URL = process.env.AI_SERVICE_URL

    if(!AI_SERVICE_URL){
        throw new ApiError(500, "AI service URL is not configured")
    }
    diseaseAnalysisRecord.status = "processing"
    await diseaseAnalysisRecord.save()

    try {

        // Send image URL to Python FastAPI
        const response = await fetch(
            `${AI_SERVICE_URL}/predict/disease`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    image_url: diseaseAnalysis.imageUrl
                }),
                signal: AbortSignal.timeout(60000)
            }
        );

        if (!response.ok) {
            throw new Error(`AI service returned status ${response.status}`);
        }

        const prediction = await response.json();

        // Save AI prediction
        diseaseAnalysis.predictedDisease = prediction.predictedDisease;
        diseaseAnalysis.confidence = prediction.confidence;
        diseaseAnalysis.severity = prediction.severity;
        diseaseAnalysis.severityPercentage = prediction.severityPercentage;
        diseaseAnalysis.symptoms = prediction.symptoms;
        diseaseAnalysis.modelVersion = prediction.modelVersion;

        diseaseAnalysis.status = "completed";

        await diseaseAnalysis.save();

        return res
            .status(200)
            .json(
                new ApiResponse(
                    200,
                    diseaseAnalysisRecord,
                    "Disease prediction completed successfully"
                )
            );

    } catch (error) {

        diseaseAnalysis.status = "failed";
        await diseaseAnalysis.save();

        throw new ApiError(
            502,
            `Disease prediction failed: ${error.message}`
        );
    }
})

const getAllDiseaseAnalyses = asyncHandler(async (req, res) => {

    const { farmId } = req.params;
    const farm = await Farm.findOne({
        _id: farmId,
        owner: req.user._id
    });

    if (!farm) {
        throw new ApiError(404, "Farm not found");
    }

    const diseaseAnalyses = await diseaseAnalysis.find({
        farm: farmId,
        owner: req.user._id
    }).sort({ createdAt: -1 });

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                diseaseAnalyses,
                "Disease analysis records fetched successfully"
            )
        );
});

const getDiseaseAnalysisById = asyncHandler(async (req, res) => {

    const { diseaseAnalysisId } = req.params;

    const diseaseAnalysisRecord = await diseaseAnalysis.findOne({
        _id: diseaseAnalysisId,
        owner: req.user._id
    });

    if (!diseaseAnalysisRecord) {
        throw new ApiError(404, "Disease analysis not found");
    }

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                diseaseAnalysisRecord,
                "Disease analysis fetched successfully"
            )
        );
});

const updateDiseaseAnalysis = asyncHandler(async (req, res) => {

    const { diseaseAnalysisId } = req.params;

    const allowedFields = [
        "symptoms"
    ];

    const updates = {};

    for (const field of allowedFields) {

        if (req.body[field] !== undefined) {
            updates[field] = req.body[field];
        }

    }

    if (Object.keys(updates).length === 0) {
        throw new ApiError(400, "Please provide valid fields to update");
    }

    const updatedDiseaseAnalysis = await diseaseAnalysis.findOneAndUpdate(
        {
            _id: diseaseAnalysisId,
            owner: req.user._id
        },
        {
            $set: updates
        },
        {
            new: true,
            runValidators: true
        }
    );

    if (!updatedDiseaseAnalysis) {
        throw new ApiError(404, "Disease analysis not found");
    }

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                updatedDiseaseAnalysis,
                "Disease analysis updated successfully"
            )
        );
});

const deleteDiseaseAnalysis = asyncHandler(async (req, res) => {

    const { diseaseAnalysisId } = req.params;

    const deletedDiseaseAnalysis = await diseaseAnalysis.findOneAndDelete({
        _id: diseaseAnalysisId,
        owner: req.user._id
    });

    if (!deletedDiseaseAnalysis) {
        throw new ApiError(404, "Disease analysis not found");
    }

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                deletedDiseaseAnalysis,
                "Disease analysis deleted successfully"
            )
        );
});

export{
    createDiseaseAnalysis,
    predictDisease,
    getAllDiseaseAnalyses,
    getDiseaseAnalysisById,
    updateDiseaseAnalysis,
    deleteDiseaseAnalysis
}