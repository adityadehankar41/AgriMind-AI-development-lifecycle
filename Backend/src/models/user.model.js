import mongoose, {Schema} from "mongoose";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt"

const userschema = new Schema({
    username:{
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        index: true

    },
    email:{
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    fullName:{
        type: String,
        required: true,
        trim: true,
        index: true
    },
    phone:{
        type: String,
        required: true,
        unique: true
    },
    password:{
        type: String,
        required: [true, 'Password is required']
    },
    role:{
        type: String
    },
    profileImage:{
        type:String
    },
    country:{
        type:String,
        required:true
    },
    preferredLanguage:{
        type: String
    },
    refreshToken:{
        type: String
    },
    // isVerified:{
    //     type: Boolean
    // },
    // isActive:{
    //     type: Boolean
    // }            this is use if required 
    
},{timestamps: true})


userschema.pre("save", async function () {
    if (!this.isModified("password")) return;

    this.password = await bcrypt.hash(this.password, 10);
});

userschema.methods.isPasswordValid = async function (password) {
    return await bcrypt.compare(password, this.password);
};

userschema.methods.generateAccessToken = function(){
    return jwt.sign(
        {
            _id: this._id,
            email: this.email,
            username: this.username,
            fullName: this.fullName
        },
        process.env.ACCESS_TOKEN_SECRET,
        {
            expiresIn: process.env.ACCESS_TOKEN_EXPIRY
        }
    )
}
userschema.methods.generateRefreshToken = function(){
    return jwt.sign(
        {
            _id: this._id
        },
        process.env.REFRESH_TOKEN_SECRET,
        {
            expiresIn: process.env.REFRESH_TOKEN_EXPIRY
        }
    )
}


export const User = mongoose.model("User", userschema)


// import mongoose, { Schema } from "mongoose";
// import jwt from "jsonwebtoken";
// import bcrypt from "bcrypt";

// const userschema = new Schema({
//     username: {
//         type: String,
//         required: true,
//         unique: true,
//         lowercase: true,
//         trim: true,
//         index: true
//     },

//     email: {
//         type: String,
//         required: true,
//         unique: true,
//         lowercase: true,
//         trim: true
//     },

//     fullName: {
//         type: String,
//         required: true,
//         trim: true,
//         index: true
//     },

//     phone: {
//         type: String,
//         required: true,
//         unique: true
//     },

//     password: {
//         type: String,
//         required: [true, "Password is required"]
//     },

//     role: {
//         type: String,
//         default: "farmer"
//     },

//     profileImage: {
//         type: String
//     },

//     country: {
//         type: String,
//         required: true
//     },

//     preferredLanguage: {
//         type: String
//     },

//     refreshToken: {
//         type: String
//     }

// }, { timestamps: true });


// // Hash password before saving
// userschema.pre("save", async function () {
//     if (!this.isModified("password")) return;

//     this.password = await bcrypt.hash(this.password, 10);
// });


// // Compare password during login
// userschema.methods.isPasswordValid = async function (password) {
//     return await bcrypt.compare(password, this.password);
// };


// // Generate access token
// userschema.methods.generateAccessToken = function () {
//     return jwt.sign(
//         {
//             _id: this._id,
//             email: this.email,
//             username: this.username,
//             fullName: this.fullName
//         },
//         process.env.ACCESS_TOKEN_SECRET,
//         {
//             expiresIn: process.env.ACCESS_TOKEN_EXPIRY
//         }
//     );
// };


// // Generate refresh token
// userschema.methods.generateRefreshToken = function () {
//     return jwt.sign(
//         {
//             _id: this._id
//         },
//         process.env.REFRESH_TOKEN_SECRET,
//         {
//             expiresIn: process.env.REFRESH_TOKEN_EXPIRY
//         }
//     );
// };


// export const User = mongoose.model("User", userschema);
