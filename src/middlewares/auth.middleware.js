import jwt from 'jsonwebtoken'
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { pool } from '../db/index.js';

export const veryfyJWT = asyncHandler(async (req, res, next) => {
    try {
        const accessToken  = req.cookies.accessToken;
    
        if(!accessToken ){
            throw new ApiError(401,"Unauthorized")
        }
    
        const decodeToken = jwt.verify(accessToken,process.env.ACCESS_TOKEN_SECRET)
        const [rows] = await pool.query("SELECT * FROM users WHERE id = ?",[decodeToken.user_id])
    
        if(rows.length === 0){
            throw new ApiError(401,"Unauthorized")
        }
    
        req.user = rows[0]
        next()
        
    } catch (error) {
        throw new ApiError(401, error?.message || "Invalid access token");
    }
})