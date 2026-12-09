import {Router} from "express"
import { loginUser, registerUser,loginUser, refreshAccessToken } from "../controllers/user.controller"
import { verifyJWT } from "../middleware/auth.middleware"

const router = Router()

router.route("/register").post(
    uploadOnCloudinary.fields([
        {
            name: "profileImage",
            maxCount: 1
        }
    ]),
    registerUser
)

router.route("/login").post(loginUser)
router.route("/logout").post(verifyJWT, loginUser)
router.route("/refresh-token").post(refreshAccessToken)


export default router