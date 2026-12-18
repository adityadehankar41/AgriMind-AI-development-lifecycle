import jwt from "jsonwebtoken";
import { asyncHandler } from "../utils/asynchandelar.js"
import { ApiError } from "../utils/ApiError.js"
import { User } from "../models/user.model.js"
import { ApiResponse } from "../utils/ApiResponse.js"
import { CropCycle } from "../models/cropCycle.model.js";
import { Farm } from "../models/farm.model.js";

const createFarm =  asyncHandler(async(req,res)=>{
    const {farmName,country,state,district,totalArea,areaUnit,soilType} = req.body

    if(!farmName||!country||!state||!district||!totalArea||!soilType){
        throw new ApiError(404, "all the fildes are required for rugistration")
    }

    const farm = await Farm.create({
        owner: req.user._id,
        farmName,
        country,
        state,
        district,
        totalArea,
        areaUnit,
        soilType
    })

    const createFarm = await Farm.findById(farm._id)

    if(!createFarm){
        throw new ApiError(404, "something went wrong while creating Farm")
    }

    return res
    .status(200)
    .json(new ApiResponse(200, "farm regustreated successfully"))
})

const getAllFarm = asyncHandler(async(req,res)=>{

    const farms = await Farm.find({
        owner: req.user._id
    })

    return res
    .status(200)
    .json(new ApiResponse(200, farms, "current farm is present"))
})

const getFarmById = asyncHandler(async(req,res)=>{
    const{farmId} = req.params
    const farm = await Farm.findOne({
        _id: farmId,
        owner: req.user._id
    })

    if(!farm){
        throw new ApiError(404,"Farm not found")
    }

    return res
    .status(200)
    .json(new ApiResponse(200, farm, "Farm fetch Successfully"))
})

const updateFarm = asyncHandler(async(req,res)=>{
    const {farmName,country,state,district,totalArea,areaUnit,soilType} = req.body

    const {farmId} = req.params

    if(!farmName||!country||!state||!district||!totalArea||!areaUnit||!soilType){
        throw new ApiError(404, "all the fildes are required")
    }

    const updateuserFarm = await Farm.findByIdAndUpdate(
        {
            _id: farmId,
            owner: req.user._id
        },
        {
            $set:{
                farmName:farmName,
                country:country,
                state:state,
                district:district,
                totalArea:totalArea,
                areaUnit:areaUnit,
                soilType:soilType
            }
        },
        {new:true,
            runValidators: true
        }
    )
    if (!updateuserFarm) {
        throw new ApiError(404, "Farm not found");
    }

    return res
    .status(200)
    .json(new ApiResponse(200,updateuserFarm,"status updates"))

})

const deleteFarm = asyncHandler(async(req,res)=>{
    const {farmId} = req.params

    const deleteFarm = await Farm.findOneAndDelete({
        _id: farmId,
        owner: req.user._id
    })
    if(!deleteFarm){
        throw new ApiError(404,"Farm not found")
    }

    return res
    .status(200)
    .json(new ApiResponse(200, deleteFarm,"Farm deleted successfully"))
})

const getFarmStats = asyncHandler(async (req, res) => {

    const { farmId } = req.params;

    // Find farm belonging to logged-in user
    const farm = await Farm.findOne({
        _id: farmId,
        owner: req.user._id
    });

    if (!farm) {
        throw new ApiError(404, "Farm not found");
    }

    // Count total crop cycles
    const totalCropCycles = await CropCycle.countDocuments({
        farm: farmId,
        owner: req.user._id
    });

    // Count active crop cycles
    const activeCropCycles = await CropCycle.countDocuments({
        farm: farmId,
        owner: req.user._id,
        status: "active"
    });

    const stats = {
        farmName: farm.farmName,
        totalArea: farm.totalArea,
        soilType: farm.soilType,
        totalCropCycles,
        activeCropCycles
    };

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                stats,
                "Farm statistics fetched successfully"
            )
        );
});
const updateFarmLocation = asyncHandler(async (req, res) => {

    const { farmId } = req.params;

    const { country, state, district, village, pincode, latitude, longitude } = req.body;

    if (!country || !state || !district) {
        throw new ApiError(400, "Country, state and district are required");
    }

    // Update farm location
    const updatedFarm = await Farm.findOneAndUpdate(
        {
            _id: farmId,
            owner: req.user._id
        },
        {
            $set: {
                "location.country": country,
                "location.state": state,
                "location.district": district,
                "location.village": village,
                "location.pincode": pincode,
                "location.coordinates.latitude": latitude,
                "location.coordinates.longitude": longitude
            }
        },
        {
            new: true,
            runValidators: true
        }
    );

    if (!updatedFarm) {
        throw new ApiError(404, "Farm not found");
    }

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                updatedFarm,
                "Farm location updated successfully"
            )
        );
});


export {
    createFarm,
    getAllFarm,
    getFarmById,
    updateFarm,
    deleteFarm,
    getFarmStats,
    updateFarmLocation
}