
import { WeatherRecord } from "../models/wheatherRecord.model.js";
import { Farm } from "../models/farm.model.js";

import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asynchandelar.js";


// 1. Create Weather Record
const createWeatherRecord = asyncHandler(async (req, res) => {

    const {
        farmId,
        temperature,
        feelsLike,
        humidity,
        rainfall,
        windSpeed,
        weatherCondition,
        forecastType,
        forecastDate,
        source
    } = req.body;

    if (!farmId || temperature === undefined || !forecastDate) {
        throw new ApiError(400, "Required fields are missing");
    }

    // Check farm ownership
    const farm = await Farm.findOne({
        _id: farmId,
        owner: req.user._id
    });

    if (!farm) {
        throw new ApiError(404, "Farm not found");
    }

    const weatherRecord = await WeatherRecord.create({
        owner: req.user._id,
        farm: farmId,
        temperature,
        feelsLike,
        humidity,
        rainfall,
        windSpeed,
        weatherCondition,
        forecastType,
        forecastDate,
        source
    });

    return res.status(201).json(
        new ApiResponse(
            201,
            weatherRecord,
            "Weather record created successfully"
        )
    );
});


// 2. Get All Weather Records
const getAllWeatherRecords = asyncHandler(async (req, res) => {

    const { farmId } = req.query;

    const filter = {
        owner: req.user._id
    };

    if (farmId) {
        filter.farm = farmId;
    }

    const weatherRecords = await WeatherRecord.find(filter)
        .populate("farm")
        .sort({ forecastDate: -1 });

    return res.status(200).json(
        new ApiResponse(
            200,
            weatherRecords,
            "Weather records fetched successfully"
        )
    );
});


// 3. Get Weather Record By ID
const getWeatherRecordById = asyncHandler(async (req, res) => {

    const { wheatherId } = req.params;

    const weatherRecord = await WeatherRecord.findOne({
        _id: wheatherId,
        owner: req.user._id
    }).populate("farm");

    if (!weatherRecord) {
        throw new ApiError(404, "Weather record not found");
    }

    return res.status(200).json(
        new ApiResponse(
            200,
            weatherRecord,
            "Weather record fetched successfully"
        )
    );
});


// 4. Update Weather Record
const updateWeatherRecord = asyncHandler(async (req, res) => {

    const { wheatherId } = req.params;

    const allowedFields = [
        "temperature",
        "feelsLike",
        "humidity",
        "rainfall",
        "windSpeed",
        "weatherCondition",
        "forecastType",
        "forecastDate",
        "source"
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

    const weatherRecord = await WeatherRecord.findOneAndUpdate(
        {
            _id: wheatherId,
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

    if (!weatherRecord) {
        throw new ApiError(404, "Weather record not found");
    }

    return res.status(200).json(
        new ApiResponse(
            200,
            weatherRecord,
            "Weather record updated successfully"
        )
    );
});


// 5. Delete Weather Record
const deleteWeatherRecord = asyncHandler(async (req, res) => {

    const { wheatherId } = req.params;

    const weatherRecord = await WeatherRecord.findOneAndDelete({
        _id: wheatherId,
        owner: req.user._id
    });

    if (!weatherRecord) {
        throw new ApiError(404, "Weather record not found");
    }

    return res.status(200).json(
        new ApiResponse(
            200,
            {},
            "Weather record deleted successfully"
        )
    );
});


export {
    createWeatherRecord,
    getAllWeatherRecords,
    getWeatherRecordById,
    updateWeatherRecord,
    deleteWeatherRecord
};
