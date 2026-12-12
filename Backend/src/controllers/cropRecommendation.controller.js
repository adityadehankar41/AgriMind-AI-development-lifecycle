
import mongoose from "mongoose";

import { CropRecommendation } from "../models/cropRecommendation.model.js";
import { Farm } from "../models/farm.model.js";
import { SoilAnalysis } from "../models/soilAnalysis.model.js";

import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";


// Helper: Validate MongoDB ObjectId
const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);


// Helper: Allow only inputFactors fields defined in the model
const allowedInputFactorFields = [
    "soilType",
    "ph",
    "nitrogen",
    "phosphorus",
    "potassium",
    "temperature",
    "rainfall",
    "location"
];

const filterInputFactors = (inputFactors) => {
    const filteredFactors = {};

    for (const field of allowedInputFactorFields) {
        if (inputFactors[field] !== undefined) {
            filteredFactors[field] = inputFactors[field];
        }
    }

    return filteredFactors;
};


const createCropRecommendation = asyncHandler(async (req, res) => {
    const {
        farmId,
        soilAnalysisId,
        season,
        recommendations,
        inputFactors
    } = req.body;

    if (!farmId || !season) {
        throw new ApiError(400, "Farm ID and season are required");
    }

    if (!isValidId(farmId)) {
        throw new ApiError(400, "Invalid farm ID");
    }

    if (
        !["kharif", "rabi", "zaid", "spring", "summer", "winter", "other"]
            .includes(season)
    ) {
        throw new ApiError(400, "Invalid season");
    }

    if (recommendations !== undefined && !Array.isArray(recommendations)) {
        throw new ApiError(400, "Recommendations must be an array");
    }

    // Check whether farm belongs to logged-in user
    const farm = await Farm.findOne({
        _id: farmId,
        owner: req.user._id
    });

    if (!farm) {
        throw new ApiError(404, "Farm not found");
    }

    // Validate optional soil analysis
    let soilAnalysis = null;

    if (soilAnalysisId) {
        if (!isValidId(soilAnalysisId)) {
            throw new ApiError(400, "Invalid soil analysis ID");
        }

        soilAnalysis = await SoilAnalysis.findOne({
            _id: soilAnalysisId,
            farm: farmId,
            owner: req.user._id
        });

        if (!soilAnalysis) {
            throw new ApiError(
                404,
                "Soil analysis not found for this farm"
            );
        }
    }

    const cropRecommendation = await CropRecommendation.create({
        owner: req.user._id,
        farm: farmId,
        soilAnalysis: soilAnalysis?._id || null,
        season,
        recommendations: recommendations || [],
        inputFactors: inputFactors
            ? filterInputFactors(inputFactors)
            : {},
        status: "pending"
    });

    return res.status(201).json(
        new ApiResponse(
            201,
            cropRecommendation,
            "Crop recommendation created successfully"
        )
    );
});


// 2. Get All Crop Recommendations
const getAllCropRecommendations = asyncHandler(async (req, res) => {
    const { farmId } = req.query;

    const filter = {
        owner: req.user._id
    };

    if (farmId) {
        if (!isValidId(farmId)) {
            throw new ApiError(400, "Invalid farm ID");
        }

        const farm = await Farm.findOne({
            _id: farmId,
            owner: req.user._id
        });

        if (!farm) {
            throw new ApiError(404, "Farm not found");
        }

        filter.farm = farmId;
    }

    const recommendations = await CropRecommendation.find(filter)
        .populate("farm")
        .populate("soilAnalysis")
        .sort({ createdAt: -1 });

    return res.status(200).json(
        new ApiResponse(
            200,
            recommendations,
            "Crop recommendations fetched successfully"
        )
    );
});


// 3. Get Crop Recommendation By ID
const getCropRecommendationById = asyncHandler(async (req, res) => {
    const { recommendationId } = req.params;

    if (!isValidId(recommendationId)) {
        throw new ApiError(400, "Invalid recommendation ID");
    }

    const recommendation = await CropRecommendation.findOne({
        _id: recommendationId,
        owner: req.user._id
    })
        .populate("farm")
        .populate("soilAnalysis");

    if (!recommendation) {
        throw new ApiError(404, "Crop recommendation not found");
    }

    return res.status(200).json(
        new ApiResponse(
            200,
            recommendation,
            "Crop recommendation fetched successfully"
        )
    );
});


// 4. Update Crop Recommendation
const updateCropRecommendation = asyncHandler(async (req, res) => {
    const { recommendationId } = req.params;

    if (!isValidId(recommendationId)) {
        throw new ApiError(400, "Invalid recommendation ID");
    }

    const allowedFields = [
        "season",
        "recommendations",
        "inputFactors"
    ];

    const updateData = {};

    // Update only permitted fields
    for (const field of allowedFields) {
        if (req.body[field] !== undefined) {
            updateData[field] = req.body[field];
        }
    }

    if (updateData.season !== undefined) {
        const validSeasons = [
            "kharif", "rabi", "zaid",
            "spring", "summer", "winter", "other"
        ];

        if (!validSeasons.includes(updateData.season)) {
            throw new ApiError(400, "Invalid season");
        }
    }

    if (updateData.recommendations !== undefined) {
        if (!Array.isArray(updateData.recommendations)) {
            throw new ApiError(400, "Recommendations must be an array");
        }
    }

    if (updateData.inputFactors !== undefined) {
        if (
            !updateData.inputFactors ||
            typeof updateData.inputFactors !== "object" ||
            Array.isArray(updateData.inputFactors)
        ) {
            throw new ApiError(400, "Input factors must be an object");
        }

        updateData.inputFactors = filterInputFactors(
            updateData.inputFactors
        );
    }

    if (Object.keys(updateData).length === 0) {
        throw new ApiError(400, "No valid fields provided for update");
    }

    const recommendation = await CropRecommendation.findOneAndUpdate(
        {
            _id: recommendationId,
            owner: req.user._id
        },
        {
            $set: updateData
        },
        {
            new: true,
            runValidators: true
        }
    )
        .populate("farm")
        .populate("soilAnalysis");

    if (!recommendation) {
        throw new ApiError(404, "Crop recommendation not found");
    }

    return res.status(200).json(
        new ApiResponse(
            200,
            recommendation,
            "Crop recommendation updated successfully"
        )
    );
});


// 5. Delete Crop Recommendation
const deleteCropRecommendation = asyncHandler(async (req, res) => {
    const { recommendationId } = req.params;

    if (!isValidId(recommendationId)) {
        throw new ApiError(400, "Invalid recommendation ID");
    }

    const recommendation = await CropRecommendation.findOneAndDelete({
        _id: recommendationId,
        owner: req.user._id
    });

    if (!recommendation) {
        throw new ApiError(404, "Crop recommendation not found");
    }

    return res.status(200).json(
        new ApiResponse(
            200,
            {},
            "Crop recommendation deleted successfully"
        )
    );
});


export {
    createCropRecommendation,
    getAllCropRecommendations,
    getCropRecommendationById,
    updateCropRecommendation,
    deleteCropRecommendation
};



