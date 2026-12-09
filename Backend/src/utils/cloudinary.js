import {v2 as cloudinary} from "cloudinary"
import fs from "node:fs/promises"
import "dotenv/config"

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
})

const uploadOnCloudinary = async(localFilePath) => {
    if(!localFilePath){
        return null
    }
    try{
        const response = await cloudinary.uploader.upload(localFilePath,{
            resource_type: "auto",
        });
        console.log("Image uploaded:", response.secure_url);
        
        return response
    } catch(error){
        console.error("Cloudinary upload Failed",error.message);
        console.error("HTTP code:", error.http_code)

        return null
    } finally{
        try {
            await fs.unlink(localFilePath);
            console.log("Temporary file deleted successfully.")
        } catch(error){
            if(error.code !== "ENOENT"){
                console.error("Cloude not delete temporary file:", error.message)
            }
        }
    }
}

export {uploadOnCloudinary}