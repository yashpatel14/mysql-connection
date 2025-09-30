import cookieParser from 'cookie-parser'
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'



const app = express()

app.use(express.json())
app.use(express.urlencoded({extended:true}))
app.use(express.static('public'))
app.use(cookieParser())
app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials:true,
    methods:["POST","GET","PUT","DELETE","PATCH","HEAD","OPTIONS"]
}))

import userRoutes from './routes/user.routes.js'


app.use('api/v1/user',userRoutes)



export default app