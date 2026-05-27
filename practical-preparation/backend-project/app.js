import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import connectDb from './config/dbConfig.js'
import session from 'express-session'
import userRouter from './routes/authRoute.js'
import productRoutes from './routes/productRoutes.js'
import customerRoutes from './routes/customerRoutes.js'
import supplierRoutes from './routes/supplierRoutes.js'
import saleRoutes from './routes/saleRoutes.js'
import { getDashboardStats } from './controllers/saleController.js'

const app = express()

dotenv.config()

app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true
}))

connectDb()

app.use(express.json())

app.use(session({
    secret: "mysecretkey",
    resave: true,
    saveUninitialized: true,
    cookie: {
        secure: false,
        httpOnly: true,
        sameSite: "lax",
        maxAge: 1000 * 60 * 60 * 24
    }
}))

app.use("/auth", userRouter)
app.use("/api/products", productRoutes)
app.use("/api/customers", customerRoutes)
app.use("/api/suppliers", supplierRoutes)
app.use("/api/sales", saleRoutes)
app.get("/api/dashboard/stats", getDashboardStats)

app.listen(5000, () => {
    console.log('Server is running on port 5000')
})
