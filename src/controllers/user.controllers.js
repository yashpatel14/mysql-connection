import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { pool } from "../db/index.js";
import { checkPassword, hashPassword } from "../utils/helper.js";
import jwt from "jsonwebtoken"

const generateAccessAndRefreshToken = async (user_id) => {
    try {
      const [rows] = await pool.query("SELECT * FROM users WHERE id = ?", [user_id]);
  
      if (rows.length === 0) {
        throw new ApiError(400, "User not found");
      }
  
      const user = rows[0];
  
      const accessToken = jwt.sign(
        { user_id: user.id, email: user.email },
        process.env.ACCESS_TOKEN_SECRET,
        { expiresIn: process.env.ACCESS_TOKEN_EXPIRY }
      );
  
      const refreshToken = jwt.sign(
        { user_id: user.id, email: user.email },
        process.env.REFRESH_TOKEN_SECRET,
        { expiresIn: process.env.REFRESH_TOKEN_EXPIRY }
      );
  
      // Save refresh token in DB
      await pool.query("UPDATE users SET refresh_token = ? WHERE id = ?", [refreshToken, user.id]);
  
      return { accessToken, refreshToken };
    } catch (error) {
      throw new ApiError(500, "Something went wrong while generating tokens");
    }
  };

const register = asyncHandler(async(req,res)=>{
    const {username,email,password} = req.body

    if(!username ||!email || !password){
        throw new ApiError(400,"All fields are required")
    }

    const [rows] = await pool.query("SELECT * FROM users WHERE email = ?",[email])

    if(rows.length > 0){
        throw new ApiError(400,"User already exists")
    }

    const avatarLocatPath = req.file.path;

    if(!avatarLocatPath){
        throw new ApiError(400,"Avatar is required")
    }

    const hashedPassword = await hashPassword(password)

    const [user] = await pool.query("INSERT INTO users(username,email,password,avatar) VALUES(?,?,?,?)",[username,email,hashedPassword,avatarLocatPath])

    const [createdUser] = await pool.query("SELECT username,email,avatar FROM users WHERE id = ?",[user.id])

    if(!createdUser){
        throw new ApiError(400,"User not created")
    }

    return res
    .status(201)
    .json(new ApiResponse(201,createdUser,"User created successfully"))

})

const login = asyncHandler(async(req,res)=>{
    const {email,password} = req.body

    if(!email || !password){
        throw new ApiError(400,"All fields are required")
    }

    const [rows] = await pool.query("SELECT * FROM users WHERE email = ?",[email])

    if(rows.length === 0){
        throw new ApiError(400,"User not found")
    }

    const checkPassword = await checkPassword(password,rows[0].password)

    if(!checkPassword){
        throw new ApiError(400,"Password is incorrect")
    }

    const {accessToken,refreshToken} = await generateAccessAndRefreshToken(rows[0].id)

    const options = {
        httpOnly: true,
        secure: true,
        sameSite: "None",
      };
    
      return res
        .status(200)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", refreshToken, options)
        .json(
          new ApiResponse(200, { user: { id: user.id, username: user.username, email: user.email } }, "User logged in successfully")
        );


})

const logout = asyncHandler(async(req,res)=>{
    const userId = req.user?.id; // assuming user info comes from auth middleware

  if (!userId) {
    throw new ApiError(400, "User ID is required for logout");
  }

  // Clear refresh token from DB
  await pool.query("UPDATE users SET refresh_token = NULL WHERE id = ?", [userId]);

  const options = {
    httpOnly: true,
    secure: true,
    sameSite: "None"
  };

  return res
    .status(200)
    .clearCookie("accessToken", options)
    .clearCookie("refreshToken", options)
    .json(
      new ApiResponse(
        200,
        {},
        "User logout successful !!!"
      )
    );
})

const changeCurrentPassword = asyncHandler(async(req,res)=>{
    const {currentPassword,newPassword} = req.body

    const user_id = req.user.id

    const [rows] = await pool.query("SELECT * FROM users WHERE id = ?",[user_id])

    if(rows.length === 0){
        throw new ApiError(400,"User not found")
    }

    const checkPassword = await checkPassword(currentPassword,rows[0].password)

    if(!checkPassword){
        throw new ApiError(400,"Current password is incorrect")
    }

    const hashedPassword = await hashPassword(newPassword)

    await pool.query("UPDATE users SET password = ? WHERE id = ?",[hashedPassword,user_id])

    return res
    .status(200)
    .json(new ApiResponse(200,{},"Password changed successfully"))

})

const getCurrentUser = asyncHandler(async(req,res)=>{
    const user_id = req.user.id

    const [rows] = await pool.query("SELECT username,email,avatar FROM users WHERE id = ?",[user_id])

    if(rows.length === 0){
        throw new ApiError(400,"User not found")
    }

    return res
    .status(200)
    .json(new ApiResponse(200,rows[0],"User found successfully"))
})

export {register,login,logout,changeCurrentPassword,getCurrentUser}