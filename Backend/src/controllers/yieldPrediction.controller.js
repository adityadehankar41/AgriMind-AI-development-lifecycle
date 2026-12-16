
import { YieldPrediction } from "../models/yieldPrediction.model.js";
import { Farm } from "../models/farm.model.js";
import { CropCycle } from "../models/cropCycle.model.js";

import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asynchandelar.js";


// 1. Create Yield Prediction
const createYieldPrediction = asyncHandler(async (req, res) => {

    const {
        farmId,
        cropCycleId,
        predictedYield,
        yieldUnit,
        predictedProduction,
        productionUnit,
        predictionRange,
        factors
    } = req.body;

    if (!farmId || !cropCycleId || predictedYield === undefined || !yieldUnit) {
        throw new ApiError(400, "Required fields are missing");
    }

    // Check farm
    const farm = await Farm.findOne({
        _id: farmId,
        owner: req.user._id
    });

    if (!farm) {
        throw new ApiError(404, "Farm not found");
    }

    // Check crop cycle
    const cropCycle = await CropCycle.findOne({
        _id: cropCycleId,
        farm: farmId,
        owner: req.user._id
    });

    if (!cropCycle) {
        throw new ApiError(404, "Crop cycle not found");
    }

    const prediction = await YieldPrediction.create({
        owner: req.user._id,
        farm: farmId,
        cropCycle: cropCycleId,
        predictedYield,
        yieldUnit,
        predictedProduction,
        productionUnit,
        predictionRange,
        factors,
        predictionStatus: "pending"
    });

    return res.status(201).json(
        new ApiResponse(
            201,
            prediction,
            "Yield prediction created successfully"
        )
    );
});


// 2. Get All Yield Predictions
const getAllYieldPredictions = asyncHandler(async (req, res) => {

    const { farmId } = req.query;

    const filter = {
        owner: req.user._id
    };

    if (farmId) {
        filter.farm = farmId;
    }

    const predictions = await YieldPrediction.find(filter)
        .populate("farm")
        .populate("cropCycle")
        .sort({ createdAt: -1 });

    return res.status(200).json(
        new ApiResponse(
            200,
            predictions,
            "Yield predictions fetched successfully"
        )
    );
});


// 3. Get Yield Prediction By ID
const getYieldPredictionById = asyncHandler(async (req, res) => {

    const { predictionId } = req.params;

    const prediction = await YieldPrediction.findOne({
        _id: predictionId,
        owner: req.user._id
    })
        .populate("farm")
        .populate("cropCycle");

    if (!prediction) {
        throw new ApiError(404, "Yield prediction not found");
    }

    return res.status(200).json(
        new ApiResponse(
            200,
            prediction,
            "Yield prediction fetched successfully"
        )
    );
});


// 4. Update Yield Prediction
const updateYieldPrediction = asyncHandler(async (req, res) => {

    const { predictionId } = req.params;

    const allowedFields = [
        "predictedYield",
        "yieldUnit",
        "predictedProduction",
        "productionUnit",
        "predictionRange",
        "factors"
    ];

    const updateData = {};

    for (const field of allowedFields) {
        if (req.body[field] !== undefined) {
            updateData[field] = req.body[field];
        }
    }

    if (Object.keys(updateData).length === 0) {
        throw new ApiError(400, "No fields provided for update");
    }

    const prediction = await YieldPrediction.findOneAndUpdate(
        {
            _id: predictionId,
            owner: req.user._id
        },
        {
            $set: updateData
        },
        {
            new: true,
            runValidators: true
        }
    );

    if (!prediction) {
        throw new ApiError(404, "Yield prediction not found");
    }

    return res.status(200).json(
        new ApiResponse(
            200,
            prediction,
            "Yield prediction updated successfully"
        )
    );
});


// 5. Delete Yield Prediction
const deleteYieldPrediction = asyncHandler(async (req, res) => {

    const { predictionId } = req.params;

    const prediction = await YieldPrediction.findOneAndDelete({
        _id: predictionId,
        owner: req.user._id
    });

    if (!prediction) {
        throw new ApiError(404, "Yield prediction not found");
    }

    return res.status(200).json(
        new ApiResponse(
            200,
            {},
            "Yield prediction deleted successfully"
        )
    );
});


export {
    createYieldPrediction,
    getAllYieldPredictions,
    getYieldPredictionById,
    updateYieldPrediction,
    deleteYieldPrediction
};
