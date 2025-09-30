import app from "./app.js";
import { connectDB } from "./db/index.js";
import dotenv from 'dotenv';

dotenv.config({
    path:'./.env'
});

const PORT = process.env.PORT || 8080

connectDB()
.then(() => {
    app.listen(PORT,()=>{
        console.log(`🚀 Server running on port ${PORT}`);
    })
})
.catch((error) => {
    console.error("❌ MySQL connection error:", error);
    process.exit(1);
});