
import mongoose from "mongoose";

const weatherRecordSchema = new mongoose.Schema(
    {
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },

        farm: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Farm",
            required: true,
            index: true
        },

        temperature: {
            type: Number,
            required: true
        },

        feelsLike: {
            type: Number,
            default: null
        },

        humidity: {
            type: Number,
            min: 0,
            max: 100
        },

        rainfall: {
            type: Number,
            min: 0,
            default: 0
        },

        windSpeed: {
            type: Number,
            min: 0,
            default: 0
        },

        weatherCondition: {
            type: String,
            default: "unknown"
        },

        forecastType: {
            type: String,
            enum: ["current", "hourly", "daily"],
            default: "current"
        },

        forecastDate: {
            type: Date,
            required: true
        },

        source: {
            type: String,
            default: null
        },

        fetchedAt: {
            type: Date,
            default: Date.now
        }
    },
    {
        timestamps: true
    }
);

weatherRecordSchema.index({ farm: 1, forecastDate: 1 });

export const WeatherRecord = mongoose.model(
    "WeatherRecord",
    weatherRecordSchema
);
