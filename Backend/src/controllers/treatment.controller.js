import { diseaseAnalysis } from "../models/diseaseAnalysis.model.js";
import { Treatment } from "../models/treatment.model.js";
import { asyncHandler } from "../utils/asynchandelar.js";
import { ApiResponse } from "../utils/ApiResponse.js";

const createTreatment = asyncHandler(async(req,res)=>{
    const {
        diseaseAnalysisId,
        diseaseName,
        cropName,
        country,
        organicTreatments,
        chemicalTreatments,
        generalPrecautions
    } = req.body;
    if (!diseaseAnalysisId || !diseaseName || !cropName || !country) {
        throw new ApiError(400, "Required fields are missing");
    }

    const diseaseAnalysisRecord = await diseaseAnalysis.findOne({
        _id: diseaseAnalysisId,
        owner: req.user._id
    })

    if (!diseaseAnalysisRecord) {
        throw new ApiError(404, "Disease analysis not found");
    }

    const treatment = await Treatment.create({
        owner: req.user._id,
        diseaseAnalysis: diseaseAnalysisId,
        diseaseName,
        cropName,
        country,
        organicTreatments: organicTreatments || [],
        chemicalTreatments: chemicalTreatments || [],
        generalPrecautions: generalPrecautions || [],
        reviewStatus: "pending"
    })

    return res
    .status(200)
    .json(200, treatment, "Treatment created successfully")


})

const getAllTreatments = asyncHandler(async (req, res) => {
    const { diseaseAnalysisId } = req.query;

    const filter = {
        owner: req.user._id
    };

    if (diseaseAnalysisId) {
        filter.diseaseAnalysis = diseaseAnalysisId;
    }

    const treatments = await Treatment.find(filter)
        .populate("diseaseAnalysis")
        .sort({ createdAt: -1 });

    return res.status(200).json(
        new ApiResponse(
            200,
            treatments,
            "Treatments fetched successfully"
        )
    );
});

const getTreatmentById = asyncHandler(async (req, res) => {
    const { treatmentId } = req.params;

    const treatment = await Treatment.findOne({
        _id: treatmentId,
        owner: req.user._id
    }).populate("diseaseAnalysis");

    if (!treatment) {
        throw new ApiError(404, "Treatment not found");
    }

    return res.status(200).json(
        new ApiResponse(
            200,
            treatment,
            "Treatment fetched successfully"
        )
    );
});

const updateTreatment = asyncHandler(async (req, res) => {
    const { treatmentId } = req.params;

    const allowedFields = [
        "diseaseName",
        "cropName",
        "country",
        "organicTreatments",
        "chemicalTreatments",
        "generalPrecautions"
    ];

    const updateData = {};

    for (const field of allowedFields) {
        if (req.body[field] !== undefined) {
            updateData[field] = req.body[field];
        }
    }

    if (Object.keys(updateData).length === 0) {
        throw new ApiError(400, "No valid fields provided for update");
    }

    const treatment = await Treatment.findOneAndUpdate(
        {
            _id: treatmentId,
            owner: req.user._id
        },
        {
            $set: {
                ...updateData,
                reviewStatus: "pending",
                reviewedBy: null,
                verifiedAt: null
            }
        },
        {
            new: true,
            runValidators: true
        }
    );

    if (!treatment) {
        throw new ApiError(404, "Treatment not found");
    }

    return res.status(200).json(
        new ApiResponse(
            200,
            treatment,
            "Treatment updated successfully"
        )
    );
});


const deleteTreatment = asyncHandler(async (req, res) => {
    const { treatmentId } = req.params;

    const treatment = await Treatment.findOneAndDelete({
        _id: treatmentId,
        owner: req.user._id
    });

    if (!treatment) {
        throw new ApiError(404, "Treatment not found");
    }

    return res.status(200).json(
        new ApiResponse(
            200,
            {},
            "Treatment deleted successfully"
        )
    );
});


export {
    createTreatment,
    getAllTreatments,
    getTreatmentById,
    updateTreatment,
    deleteTreatment
}