import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js"
import { ApiError } from "../utils/ApiError.js"
import { ApiResponse } from "../utils/ApiResponse.js"
import { asyncHandler } from "../utils/asynchandelar.js"
import { uploadOnCloudinary } from "../utils/cloudinary.js"

const generateAccessAndRefereshTokens = async(userId)=>{
    try {
        const user = await User.findById(userId)
        const accessToken = user.generateAccessToken();
        const refreshToken = user.generateRefreshToken();

        user.refreshToken = refreshToken
        await user.save({validateBeforeSave: false})

        return{
            accessToken,
            refreshToken
        }

    } catch (error) {
        console.log("JWT Error:", error);
        throw new ApiError(500,"Something went wrong while generating refresh and access token")
    }
}


const registerUser = asyncHandler( async(req,res)=>{
    // get user details from frontend 
    // validation - not empty
    // check if user alredy exists: username, email
    // check for image, check for avatar 
    // upload them to cloudinary, avatar 
    // create user object - create entry in db
    // remove password and refresh token field from response
    //check for user creation
    // return res 

    const {fullName,email, username, password,phone,country} = req.body
    if(
        [fullName, email, username, password,country].some((field)=>field?.trim()=="")
    ){
        throw new ApiError(400, "All fields are required")
    }

    const existedUser = await User.findOne({$or: [{username},{email}]})

    if(existedUser){
        throw new ApiError(409, "user alredy exist")
    }
   

    // const profileImageLocalPath = req.file?.profileImage[0]?.path
    const profileImageLocalPath = req.file?.path;
    
    if (!profileImageLocalPath) {
    throw new ApiError(400, "Profile image is required");}

    const profileImage = await uploadOnCloudinary(profileImageLocalPath)

    const user = await User.create({
        fullName,
        profileImage: profileImage?.url || "",
        email,
        password,
        username: username.toLowerCase(),
        phone,
        country
    })
    
    const createdUser = await User.findById(user._id).select("-password -refreshToken")

    if(!createdUser){
        throw new ApiError(500,"Something went Wrong while regustering the user")
    }

    return res.status(201).json(
        new ApiResponse(200, createdUser, "User regidter successfully")
    )

})


const loginUser = asyncHandler( async(req,res)=>{
    
   console.log("BODY:", req.body);
console.log("CONTENT TYPE:", req.headers["content-type"]);


const { username, email, password } = req.body;

    if(!username && !password){
        throw new ApiError(400, "username or email is required")
    }

    const user = await User.findOne({
        $or: [{username}]
    })

    if(!user){
        throw new ApiError(404,"user dosent exist")
    }

    const isPasswordValid = await user.isPasswordValid(password)

    if (!isPasswordValid){
        throw new ApiError(401, "Invalid user crediential....")
    }

    const{accessToken, refreshToken} = await generateAccessAndRefereshTokens(user._id)
    console.log(accessToken)


    const loggedInUser = await User.findById(user._id).select("-password -refreshToken")

    const options = {
        httpOnly:true,
        secure: true
    }

    return res
    .status(200)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(
        new ApiResponse(
            200,
            {
                user: loggedInUser, accessToken, refreshToken
            },
            "User logged in Successfully"
        )
    )
    
})

const logoutUser = asyncHandler(async(req,res)=>{
    await User.findByIdAndUpdate(
        req.user._id,
        {
            $unset:{
                refreshToken: 1   // remove the field from the document 
            }
        },
        {
            new: true  // in return response it will give new value 
        }
    )

    const options = {
        httpOnly:true,
        secure: true
    }
    return res
    .status(200)
    .clearCookie("accessToken",options)
    .clearCookie("refreshToken",options)
    .json(new ApiResponse(200,{}, "user logout successfully"))
})

const refreshAccessToken = asyncHandler(async(req,res)=>{
    const iscomingRefreshToken = req.cookies.refreshToken || req.body.refreshToken

    if(!iscomingRefreshToken){
        throw new ApiError(401, "unthorize request")
    }
    
    try {
        const decodedToken = jwt.verify(iscomingRefreshToken,
            process.env.REFRESH_TOKEN_SECRET
        )  

        const user = await User.findById(decodedToken?._id)

        if(!user){
            throw new ApiError(401, "refresh token is expired or userd")
        }
        const options ={
            httpOnly:true,
            secure: true
        }
        const{accessToken,newrefreshToken} = await generateAccessAndRefereshTokens(user._id)
    
        return res
        .status(200)
        .cookie("accessToken", accessToken)
        .cookie("refreshToken", newrefreshToken)
        .json (
            new ApiResponse(
                200,
                {accessToken,refreshToken: newrefreshToken},
                "Access token Refreshed"
            )
    
        )
    } catch(error){
        throw new ApiError(401, error?.message ||"Invalid refresh token")
    }

})

const updateprofileImage = asyncHandler(async(req,res)=>{
    const ProfileImagepath = req.file?.path

    if(!ProfileImagepath){
        throw new ApiError(400, "cover image file is missing")
    }

    const profileImage = await uploadOnCloudinary(ProfileImagepath)

    if(!profileImage){
        throw new ApiError(400,"error while uploading the image")
    }

    const user = await User.findByIdAndUpdate(req.user?._id,
        {
            $set:{
                profileImage: profileImage.url
            }
        },
        {
            new:true
        }
    ).select("-password")

    return res
    .status(200)
    .json(new ApiResponse(200,user, "Profile Image uploaded successfully"))

})

const changeCurrentPassword = asyncHandler(async(req,res)=>{
    const {oldPassword, newPassword} = req.body
    const user = await User.findById(req.user?._id)

    const ispasswordCorrect = await user.isPasswordValid(oldPassword)

    if(!ispasswordCorrect){
        throw new ApiError(404, "Invalid old Password")
    }

    user.password = newPassword
    await user.save({validateBeforeSave: false})

    return res.status(200)
    .json(new ApiResponse(200,{},"Password change successfully"))

})

const getCurrentUser = asyncHandler(async(req,res)=>{
    return res
    .status(200)
    .json(new ApiResponse(200, req.user,"current user fetches successfully"))
})

const updateAccountDetail = asyncHandler(async(req,res)=>{
    const {fullName, email, phone, country} = req.body

    if(!fullName || !email || !phone || !country){
        throw new ApiError(400, "all fields are required")
    }

    const user = await User.findByIdAndUpdate(
        req.user?._id,
        {
            $set:{
                fullName: fullName,
                email: email,
                phone: phone,
                country: country
            }
        },
        {new:true}
    ).select("-password")

    return res
    .status(200)
    .json(new ApiResponse(200,user, "account details updates successfully"))
})



export {
    registerUser,
    loginUser,
    logoutUser,
    refreshAccessToken,
    updateprofileImage,
    changeCurrentPassword,
    getCurrentUser,
    updateAccountDetail
}