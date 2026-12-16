
import { FarmTask } from "../models/farmTask.model.js";
import { Farm } from "../models/farm.model.js";
import { CropCycle } from "../models/cropCycle.model.js";

import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asynchandelar.js";


// 1. Create Farm Task
const createFarmTask = asyncHandler(async (req, res) => {

    const {
        farmId,
        cropCycleId,
        title,
        description,
        taskType,
        dueDate,
        reminderEnabled,
        reminderDate
    } = req.body;

    if (!farmId || !title || !dueDate) {
        throw new ApiError(400, "Farm ID, title and due date are required");
    }

    // Check farm
    const farm = await Farm.findOne({
        _id: farmId,
        owner: req.user._id
    });

    if (!farm) {
        throw new ApiError(404, "Farm not found");
    }

    // Check crop cycle if provided
    if (cropCycleId) {
        const cropCycle = await CropCycle.findOne({
            _id: cropCycleId,
            farm: farmId,
            owner: req.user._id
        });

        if (!cropCycle) {
            throw new ApiError(404, "Crop cycle not found");
        }
    }

    const task = await FarmTask.create({
        owner: req.user._id,
        farm: farmId,
        cropCycle: cropCycleId || null,
        title,
        description,
        taskType,
        dueDate,
        reminderEnabled,
        reminderDate
    });

    return res.status(201).json(
        new ApiResponse(201, task, "Farm task created successfully")
    );
});


// 2. Get All Farm Tasks
const getAllFarmTasks = asyncHandler(async (req, res) => {

    const { farmId, status } = req.query;

    const filter = {
        owner: req.user._id
    };

    if (farmId) {
        filter.farm = farmId;
    }

    if (status) {
        filter.status = status;
    }

    const tasks = await FarmTask.find(filter)
        .populate("farm")
        .populate("cropCycle")
        .sort({ dueDate: 1 });

    return res.status(200).json(
        new ApiResponse(200, tasks, "Farm tasks fetched successfully")
    );
});


// 3. Get Farm Task By ID
const getFarmTaskById = asyncHandler(async (req, res) => {

    const { taskId } = req.params;

    const task = await FarmTask.findOne({
        _id: taskId,
        owner: req.user._id
    })
        .populate("farm")
        .populate("cropCycle");

    if (!task) {
        throw new ApiError(404, "Farm task not found");
    }

    return res.status(200).json(
        new ApiResponse(200, task, "Farm task fetched successfully")
    );
});


// 4. Update Farm Task
const updateFarmTask = asyncHandler(async (req, res) => {

    const { taskId } = req.params;

    const allowedFields = [
        "title",
        "description",
        "taskType",
        "dueDate",
        "status",
        "reminderEnabled",
        "reminderDate"
    ];

    const updateData = {};

    for (const field of allowedFields) {
        if (req.body[field] !== undefined) {
            updateData[field] = req.body[field];
        }
    }

    // Set completion date when task is completed
    if (updateData.status === "completed") {
        updateData.completedAt = new Date();
    } else if (updateData.status === "pending" || updateData.status === "skipped") {
        updateData.completedAt = null;
    }

    if (Object.keys(updateData).length === 0) {
        throw new ApiError(400, "No fields provided for update");
    }

    const task = await FarmTask.findOneAndUpdate(
        {
            _id: taskId,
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

    if (!task) {
        throw new ApiError(404, "Farm task not found");
    }

    return res.status(200).json(
        new ApiResponse(200, task, "Farm task updated successfully")
    );
});


// 5. Delete Farm Task
const deleteFarmTask = asyncHandler(async (req, res) => {

    const { taskId } = req.params;

    const task = await FarmTask.findOneAndDelete({
        _id: taskId,
        owner: req.user._id
    });

    if (!task) {
        throw new ApiError(404, "Farm task not found");
    }

    return res.status(200).json(
        new ApiResponse(200, {}, "Farm task deleted successfully")
    );
});


export {
    createFarmTask,
    getAllFarmTasks,
    getFarmTaskById,
    updateFarmTask,
    deleteFarmTask
};
