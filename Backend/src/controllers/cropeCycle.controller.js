import { CropCycle } from "../models/cropCycle.model.js"
import { Farm } from "../models/farm.model.js"
import { ApiError } from "../utils/ApiError.js"
import { ApiResponse } from "../utils/ApiResponse.js"
import { asyncHandler } from "../utils/asynchandelar.js"

const createCropCycle = asyncHandler(async(req,res)=>{
    const {farmId} = req.params
    const {cropName,
        cropVariety,
        area,
        areaUnit,
        sowingDate,
        expectedHarvestDate,
        growthStage} = req.body

    if(!cropName||!cropVariety||!area||!areaUnit||!sowingDate||!expectedHarvestDate||!growthStage){
        throw new ApiError(404, "all the filed are required")
    }
    const farm = await Farm.findOne({
        _id : farmId,
        owner : req.user._id
    })

    if(!farm){
        throw new ApiError(404, "Farm not found")
    }

    const cropCycle = await CropCycle.create({
        owner: req.user._id,
        farm: farmId,
        cropeName,
        cropeVariety,
        area,
        areaUnit,
        sowingDate,
        expectedHarvestDate,
        growthStage
    })
    
    return res
    .status(200)
    .json(
        new ApiResponse(
            201,
            cropCycle,
            "crop added successfully"
        )
    )
})

const getAllCropCycle = asyncHandler(async(req,res)=>{
    const {farmId} = req.params

    const farm = await Farm.findOne({
        _id:farmId,
        owner: req.user._id
    })

    if(!farm){
        throw new ApiError(404, "Farm not found")
    }

    const cropCycles = await CropCycle.find({
        farm: farm,
        owner: req.user._id
    })

    return res
    .status(201)
    .json(
        new ApiResponse(
            201,
            cropCycles,
            "All crop cycle fetched successfully"
        )
    )

})

const getCropCycleById = asyncHandler(async (req, res) => {

    const { cropCycleId } = req.params;

    const cropCycle = await CropCycle.findOne({
        _id: cropCycleId,
        owner: req.user._id
    });

    if (!cropCycle) {
        throw new ApiError(404, "Crop cycle not found");
    }

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                cropCycle,
                "Crop cycle fetched successfully"
            )
        );
});

const updateCropCycle = asyncHandler(async (req, res) => {

    const { cropCycleId } = req.params;

    const allowedFields = [
        "cropName",
        "cropVariety",
        "area",
        "areaUnit",
        "sowingDate",
        "expectedHarvestDate",
        "actualHarvestDate",
        "growthStage",
        "status"
    ];

    const updates = {};

    // Only allow specified fields to be updated
    for (const field of allowedFields) {
        if (req.body[field] !== undefined) {
            updates[field] = req.body[field];
        }
    }

    if (Object.keys(updates).length === 0) {
        throw new ApiError(400, "Please provide at least one field to update");
    }

    if (updates.area !== undefined && Number(updates.area) <= 0) {
        throw new ApiError(400, "Crop area must be greater than zero");
    }

    const updatedCropCycle = await CropCycle.findOneAndUpdate(
        {
            _id: cropCycleId,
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

    if (!updatedCropCycle) {
        throw new ApiError(404, "Crop cycle not found");
    }

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                updatedCropCycle,
                "Crop cycle updated successfully"
            )
        );
});

const deleteCropCycle = asyncHandler(async (req, res) => {

    const { cropCycleId } = req.params;

    const deletedCropCycle = await CropCycle.findOneAndDelete({
        _id: cropCycleId,
        owner: req.user._id
    });

    if (!deletedCropCycle) {
        throw new ApiError(404, "Crop cycle not found");
    }

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                deletedCropCycle,
                "Crop cycle deleted successfully"
            )
        );
});

export{
    createCropCycle,
    getAllCropCycle,
    getCropCycleById,
    updateCropCycle,
    deleteCropCycle
}