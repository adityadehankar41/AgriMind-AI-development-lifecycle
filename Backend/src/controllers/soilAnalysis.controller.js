import { CropCycle } from "../models/cropCycle.model.js";
import { Farm } from "../models/farm.model.js";
import { SoilAnalysis } from "../models/soilAnalysis.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asynchandelar.js";

const createSoilAnalysis = asyncHandler(async(req,res)=>{
    const {farmId} = req.params
    const {cropCycleId,
        soilType,
        pH,
        nitrogen,
        phosphorus,
        potassium,
        moisture,
        testedAt} = req.body

        if(!soilType ||
        pH == null ||
        nitrogen == null ||
        phosphorus == null ||
        potassium == null){
            throw new ApiError(400, "Required soil details are missing")
        }

        const farm = await Farm.findOne({
            _id: farmId,
            owner: req.user._id
        })

        if(!farm){
            throw new ApiError(404, "Farm not found")
        }

        if(cropCycleId){
            const cropCycle = await CropCycle.findOne({
                _id: cropCycleId,
                farm: farmId,
                owner: req.user._id
            })

            if(!cropCycle){
                throw new ApiError(404," Crop cycle not found")
            }
        }

        const soilAnalysisRecord  = await SoilAnalysis.create({
            owner: req.user._id,
            farm: farmId,
            cropCycleId: cropCycleId || undefined,
            soilType,
            pH,
            nitrogen,
            phosphorus,
            potassium,
            moisture,
            testedAt
        })

        return res
        .status(201)
        .json(new ApiResponse(201, soilAnalysisRecord ,"soil Analysis record create successfully"))

})

const getAllSoilAnalyses = asyncHandler(async(req,res)=>{
    const{ farmId } = req.params

    const farm = await Farm.findOne({
        _id: farmId,
        owner: req.user._id
    })

    if(!farm){
        throw new ApiError(404,"Farm not found")
    }

    const soilAnalysis = await SoilAnalysis.find({
        farm:farmId,
        owner: req.user._id
    }).sort({testedAt: -1})

    return res
    .status(200)
    .json(
        new ApiResponse(200,soilAnalysis,"Soil anaysis records fetched successfully")
    )

})

const getSoilAnalysisById = asyncHandler(async(req,res)=>{
    const{ soilAnalysisId } = req.params

    const soilAnalysis = await SoilAnalysis.findOne({
        _id: soilAnalysisId,
        owner: req.user._id
    })

    if(!soilAnalysis){
        throw new ApiError(404, "Soil analysis record not found")
    }

    return res
    .status(200)
    .json(new ApiResponse(200, soilAnalysis,"Soil analysis fetched successfully"))

})

const updateSoilAnalysis = asyncHandler(async (req, res) => {

    const { soilAnalysisId } = req.params;

    const allowedFields = [
        "soilType",
        "pH",
        "nitrogen",
        "phosphorus",
        "potassium",
        "moisture",
        "testedAt"
    ];

    const updates = {};

    for (const field of allowedFields) {
        if (req.body[field] !== undefined) {
            updates[field] = req.body[field];
        }
    }

    if (Object.keys(updates).length === 0) {
        throw new ApiError(400, "Please provide at least one field to update");
    }

    const updatedSoilAnalysis = await SoilAnalysis.findOneAndUpdate(
        {
            _id: soilAnalysisId,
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

    if (!updatedSoilAnalysis) {
        throw new ApiError(404, "Soil analysis record not found");
    }

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                updatedSoilAnalysis,
                "Soil analysis updated successfully"
            )
        );
});

const deleteSoilAnalysis = asyncHandler(async (req, res) => {

    const { soilAnalysisId } = req.params;

    const deletedSoilAnalysis = await SoilAnalysis.findOneAndDelete({
        _id: soilAnalysisId,
        owner: req.user._id
    });

    if (!deletedSoilAnalysis) {
        throw new ApiError(404, "Soil analysis record not found");
    }

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                deletedSoilAnalysis,
                "Soil analysis deleted successfully"
            )
        );
});


export {
    createSoilAnalysis,
    getAllSoilAnalyses,
    getSoilAnalysisById,
    updateSoilAnalysis,
    deleteSoilAnalysis
}