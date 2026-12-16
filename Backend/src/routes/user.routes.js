import {Router} from "express"
import { loginUser, registerUser, refreshAccessToken, updateprofileImage, changeCurrentPassword, getCurrentUser } from "../controllers/user.controller.js"
import { verifyJWT } from "../middleware/auth.middleware.js"
import { upload } from "../middleware/multer.middleware.js"

const router = Router()

router.route("/register").post(
    upload.fields([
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
router.route("/profile-Image").patch(verifyJWT,upload.single("profileImage"), updateprofileImage)
router.route("/change-password").post(verifyJWT,changeCurrentPassword)
router.route("/user-detail").get(verifyJWT,getCurrentUser)
router.route("/update-User").patch(verifyJWT)


export default router