import { useState, useEffect } from 'react'
import axios from 'axios'

export default function Products() {
    const [products, setProducts] = useState([])
    const [suppliers, setSuppliers] = useState([])
    const [search, setSearch] = useState("")
    const [showModal, setShowModal] = useState(false)
    const [editing, setEditing] = useState(null)
    const [form, setForm] = useState({ name: "", description: "", price: "", stock: "", supplier: "" })
    const [loading, setLoading] = useState(false)

    const fetchProducts = () => {
        axios.get('http://localhost:5000/api/products', {
            params: { search: search || undefined },
            withCredentials: true
        }).then(res => setProducts(res.data)).catch(console.error)
    }

    const fetchSuppliers = () => {
        axios.get('http://localhost:5000/api/suppliers', { withCredentials: true })
            .then(res => setSuppliers(res.data)).catch(console.error)
    }

    useEffect(() => { fetchProducts() }, [search])
    useEffect(() => { fetchSuppliers() }, [])

    const openCreate = () => {
        setEditing(null)
        setForm({ name: "", description: "", price: "", stock: "", supplier: "" })
        setShowModal(true)
    }

    const openEdit = (p) => {
        setEditing(p._id)
        setForm({
            name: p.name,
            description: p.description || "",
            price: p.price,
            stock: p.stock,
            supplier: p.supplier?._id || p.supplier || ""
        })
        setShowModal(true)
    }

    const handleSubmit = async () => {
        const payload = { ...form, price: Number(form.price), stock: Number(form.stock) }
        if (!payload.supplier) delete payload.supplier
        setLoading(true)
        try {
            if (editing) {
                await axios.put(`http://localhost:5000/api/products/${editing}`, payload, { withCredentials: true })
            } else {
                await axios.post('http://localhost:5000/api/products', payload, { withCredentials: true })
            }
            setShowModal(false)
            fetchProducts()
        } catch (err) {
            alert(err.response?.data?.message || "Error saving product")
        } finally {
            setLoading(false)
        }
    }

    const handleDelete = async (id) => {
        if (!confirm("Delete this product?")) return
        await axios.delete(`http://localhost:5000/api/products/${id}`, { withCredentials: true })
        fetchProducts()
    }

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Products</h1>
                    <p className="text-gray-500 text-sm mt-1">Manage your product inventory</p>
                </div>
                <button onClick={openCreate} className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-medium transition cursor-pointer">
                    + Add Product
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
                <div className="p-4 border-b border-gray-100">
                    <input
                        type="text"
                        placeholder="Search products..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="w-full sm:w-80 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 text-left">
                            <tr>
                                <th className="px-4 py-3 text-sm font-semibold text-gray-600">Name</th>
                                <th className="px-4 py-3 text-sm font-semibold text-gray-600">Description</th>
                                <th className="px-4 py-3 text-sm font-semibold text-gray-600">Price</th>
                                <th className="px-4 py-3 text-sm font-semibold text-gray-600">Stock</th>
                                <th className="px-4 py-3 text-sm font-semibold text-gray-600">Supplier</th>
                                <th className="px-4 py-3 text-sm font-semibold text-gray-600">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.map(p => (
                                <tr key={p._id} className="border-t border-gray-100 hover:bg-gray-50">
                                    <td className="px-4 py-3 font-medium text-gray-800">{p.name}</td>
                                    <td className="px-4 py-3 text-gray-600 max-w-xs truncate">{p.description || "-"}</td>
                                    <td className="px-4 py-3 text-gray-800">${p.price.toFixed(2)}</td>
                                    <td className="px-4 py-3">
                                        <span className={`px-2 py-1 rounded text-sm font-medium ${p.stock <= 5 ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}>
                                            {p.stock}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-gray-600">{p.supplier?.name || "-"}</td>
                                    <td className="px-4 py-3">
                                        <div className="flex gap-2">
                                            <button onClick={() => openEdit(p)} className="text-blue-600 hover:text-blue-800 text-sm font-medium cursor-pointer">Edit</button>
                                            <button onClick={() => handleDelete(p._id)} className="text-red-600 hover:text-red-800 text-sm font-medium cursor-pointer">Delete</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {products.length === 0 && (
                                <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-400">No products found</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {showModal && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={() => setShowModal(false)}>
                    <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4" onClick={e => e.stopPropagation()}>
                        <h2 className="text-xl font-bold text-gray-800 mb-4">{editing ? "Edit Product" : "Add Product"}</h2>
                        <div className="space-y-3">
                            <input type="text" placeholder="Product name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                            <input type="text" placeholder="Description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                            <input type="number" placeholder="Price" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                            <input type="number" placeholder="Stock quantity" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                            <select value={form.supplier} onChange={e => setForm({ ...form, supplier: e.target.value })} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                                <option value="">No supplier</option>
                                {suppliers.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
                            </select>
                        </div>
                        <div className="flex justify-end gap-3 mt-6">
                            <button onClick={() => setShowModal(false)} className="px-4 py-2 text-gray-600 hover:text-gray-800 font-medium cursor-pointer">Cancel</button>
                            <button onClick={handleSubmit} disabled={loading} className="px-5 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg font-medium cursor-pointer">
                                {loading ? "Saving..." : (editing ? "Update" : "Create")}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
