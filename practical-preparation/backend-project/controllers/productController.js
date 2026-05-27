import Product from "../models/Product.js"

export const getProducts = async (req, res) => {
    try {
        const { search } = req.query
        let query = {}
        if (search) {
            query.name = { $regex: search, $options: "i" }
        }
        const products = await Product.find(query).populate("supplier", "name").sort({ createdAt: -1 })
        res.json(products)
    } catch (err) {
        res.status(500).json({ message: err.message })
    }
}

export const getProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id).populate("supplier", "name")
        if (!product) return res.status(404).json({ message: "Product not found" })
        res.json(product)
    } catch (err) {
        res.status(500).json({ message: err.message })
    }
}

export const createProduct = async (req, res) => {
    try {
        const product = await Product.create(req.body)
        res.status(201).json(product)
    } catch (err) {
        res.status(400).json({ message: err.message })
    }
}

export const updateProduct = async (req, res) => {
    try {
        const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
        if (!product) return res.status(404).json({ message: "Product not found" })
        res.json(product)
    } catch (err) {
        res.status(400).json({ message: err.message })
    }
}

export const deleteProduct = async (req, res) => {
    try {
        const product = await Product.findByIdAndDelete(req.params.id)
        if (!product) return res.status(404).json({ message: "Product not found" })
        res.json({ message: "Product deleted" })
    } catch (err) {
        res.status(500).json({ message: err.message })
    }
}
