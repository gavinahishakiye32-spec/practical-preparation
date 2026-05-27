import { Router } from "express"
import {
    getSales, getSale, createSale, deleteSale, getSalesReport
} from "../controllers/saleController.js"

const router = Router()

router.get("/report/export", getSalesReport)
router.get("/", getSales)
router.get("/:id", getSale)
router.post("/", createSale)
router.delete("/:id", deleteSale)

export default router
