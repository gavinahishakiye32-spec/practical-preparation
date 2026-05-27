import Supplier from "../models/Supplier.js"

export const getSuppliers = async (req, res) => {
    try {
        const { search } = req.query
        let query = {}
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: "i" } },
                { contactPerson: { $regex: search, $options: "i" } }
            ]
        }
        const suppliers = await Supplier.find(query).sort({ createdAt: -1 })
        res.json(suppliers)
    } catch (err) {
        res.status(500).json({ message: err.message })
    }
}

export const getSupplier = async (req, res) => {
    try {
        const supplier = await Supplier.findById(req.params.id)
        if (!supplier) return res.status(404).json({ message: "Supplier not found" })
        res.json(supplier)
    } catch (err) {
        res.status(500).json({ message: err.message })
    }
}

export const createSupplier = async (req, res) => {
    try {
        const supplier = await Supplier.create(req.body)
        res.status(201).json(supplier)
    } catch (err) {
        res.status(400).json({ message: err.message })
    }
}

export const updateSupplier = async (req, res) => {
    try {
        const supplier = await Supplier.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
        if (!supplier) return res.status(404).json({ message: "Supplier not found" })
        res.json(supplier)
    } catch (err) {
        res.status(400).json({ message: err.message })
    }
}

export const deleteSupplier = async (req, res) => {
    try {
        const supplier = await Supplier.findByIdAndDelete(req.params.id)
        if (!supplier) return res.status(404).json({ message: "Supplier not found" })
        res.json({ message: "Supplier deleted" })
    } catch (err) {
        res.status(500).json({ message: err.message })
    }
}
