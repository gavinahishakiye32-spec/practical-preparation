import Sale from "../models/Sale.js"
import Product from "../models/Product.js"
import Customer from "../models/Customer.js"
import Supplier from "../models/Supplier.js"

const generateInvoice = () => {
    const date = new Date()
    const y = date.getFullYear()
    const m = String(date.getMonth() + 1).padStart(2, "0")
    const d = String(date.getDate()).padStart(2, "0")
    const rand = Math.floor(Math.random() * 9999).toString().padStart(4, "0")
    return `INV-${y}${m}${d}-${rand}`
}

export const getSales = async (req, res) => {
    try {
        const { search, startDate, endDate } = req.query
        let query = {}
        if (search) {
            query.$or = [
                { invoiceNumber: { $regex: search, $options: "i" } },
                { customerName: { $regex: search, $options: "i" } }
            ]
        }
        if (startDate && endDate) {
            query.date = {
                $gte: new Date(startDate),
                $lte: new Date(endDate + "T23:59:59.999Z")
            }
        }
        const sales = await Sale.find(query).populate("customer", "name").sort({ createdAt: -1 })
        res.json(sales)
    } catch (err) {
        res.status(500).json({ message: err.message })
    }
}

export const getSale = async (req, res) => {
    try {
        const sale = await Sale.findById(req.params.id).populate("customer", "name email phone").populate("items.product", "name")
        if (!sale) return res.status(404).json({ message: "Sale not found" })
        res.json(sale)
    } catch (err) {
        res.status(500).json({ message: err.message })
    }
}

export const createSale = async (req, res) => {
    const { customerId, items } = req.body

    if (!customerId || !items || items.length === 0) {
        return res.status(400).json({ message: "Customer and items are required" })
    }

    try {
        const customer = await Customer.findById(customerId)
        if (!customer) return res.status(404).json({ message: "Customer not found" })

        const saleItems = []
        let totalAmount = 0

        for (const item of items) {
            const product = await Product.findById(item.productId)
            if (!product) return res.status(404).json({ message: `Product ${item.productId} not found` })
            if (product.stock < item.quantity) {
                return res.status(400).json({ message: `Insufficient stock for ${product.name}. Available: ${product.stock}` })
            }

            const subtotal = product.price * item.quantity
            saleItems.push({
                product: product._id,
                productName: product.name,
                quantity: item.quantity,
                unitPrice: product.price,
                subtotal
            })
            totalAmount += subtotal

            product.stock -= item.quantity
            await product.save()
        }

        const sale = await Sale.create({
            invoiceNumber: generateInvoice(),
            customer: customer._id,
            customerName: customer.name,
            items: saleItems,
            totalAmount
        })

        const populated = await Sale.findById(sale._id)
            .populate("customer", "name email phone")
            .populate("items.product", "name")

        res.status(201).json(populated)
    } catch (err) {
        res.status(500).json({ message: err.message })
    }
}

export const deleteSale = async (req, res) => {
    try {
        const sale = await Sale.findByIdAndDelete(req.params.id)
        if (!sale) return res.status(404).json({ message: "Sale not found" })
        res.json({ message: "Sale deleted" })
    } catch (err) {
        res.status(500).json({ message: err.message })
    }
}

export const getSalesReport = async (req, res) => {
    try {
        const { startDate, endDate } = req.query
        let query = {}
        if (startDate && endDate) {
            query.date = {
                $gte: new Date(startDate),
                $lte: new Date(endDate + "T23:59:59.999Z")
            }
        }
        const sales = await Sale.find(query)
            .populate("customer", "name email phone")
            .populate("items.product", "name")
            .sort({ date: -1 })

        const summary = {
            totalSales: sales.length,
            totalRevenue: sales.reduce((sum, s) => sum + s.totalAmount, 0),
            sales
        }

        res.json(summary)
    } catch (err) {
        res.status(500).json({ message: err.message })
    }
}

export const getDashboardStats = async (req, res) => {
    try {
        const totalProducts = await Product.countDocuments()
        const totalCustomers = await Customer.countDocuments()
        const totalSuppliers = await Supplier.countDocuments()
        const totalSales = await Sale.countDocuments()
        const totalRevenueArr = await Sale.aggregate([
            { $group: { _id: null, total: { $sum: "$totalAmount" } } }
        ])
        const totalRevenue = totalRevenueArr[0]?.total || 0
        const lowStock = await Product.countDocuments({ stock: { $lte: 5 } })

        res.json({
            totalProducts,
            totalCustomers,
            totalSuppliers,
            totalSales,
            totalRevenue,
            lowStock
        })
    } catch (err) {
        res.status(500).json({ message: err.message })
    }
}
