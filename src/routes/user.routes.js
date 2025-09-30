import { Router } from "express";
import { upload } from "../middlewares/multer.middleware.js";
import { changeCurrentPassword, getCurrentUser, login, logout, register } from "../controllers/user.controllers.js";
import { veryfyJWT } from "../middlewares/auth.middleware.js";


const router = Router()

router.route('/register').post(upload.single('avatar'),register)
router.route('/login').post(login)
router.route('/logout').post(veryfyJWT,logout)
router.route('/current-user').get(veryfyJWT,getCurrentUser)
router.route('/change-password').post(veryfyJWT,changeCurrentPassword)

export default router