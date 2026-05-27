import { useState, useEffect } from 'react'
import axios from 'axios'

export default function Sales() {
    const [sales, setSales] = useState([])
    const [customers, setCustomers] = useState([])
    const [products, setProducts] = useState([])
    const [search, setSearch] = useState("")
    const [showModal, setShowModal] = useState(false)
    const [viewSale, setViewSale] = useState(null)
    const [form, setForm] = useState({ customerId: "", items: [{ productId: "", quantity: 1 }] })
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)

    const fetchSales = () => {
        axios.get('http://localhost:5000/api/sales', {
            params: { search: search || undefined },
            withCredentials: true
        }).then(res => setSales(res.data)).catch(console.error)
    }

    useEffect(() => {
        fetchSales()
        axios.get('http://localhost:5000/api/customers', { withCredentials: true }).then(res => setCustomers(res.data)).catch(console.error)
        axios.get('http://localhost:5000/api/products', { withCredentials: true }).then(res => setProducts(res.data)).catch(console.error)
    }, [])

    useEffect(() => { fetchSales() }, [search])

    const openCreate = () => {
        setError("")
        setForm({ customerId: "", items: [{ productId: "", quantity: 1 }] })
        setShowModal(true)
    }

    const addItem = () => {
        setForm({ ...form, items: [...form.items, { productId: "", quantity: 1 }] })
    }

    const removeItem = (i) => {
        const items = form.items.filter((_, idx) => idx !== i)
        setForm({ ...form, items })
    }

    const updateItem = (i, field, value) => {
        const items = [...form.items]
        items[i][field] = field === "quantity" ? Number(value) : value
        setForm({ ...form, items })
    }

    const handleSubmit = async () => {
        setError("")
        if (!form.customerId) { setError("Select a customer"); return }
        const validItems = form.items.filter(i => i.productId && i.quantity > 0)
        if (validItems.length === 0) { setError("Add at least one product"); return }

        setLoading(true)
        try {
            const res = await axios.post('http://localhost:5000/api/sales', {
                customerId: form.customerId,
                items: validItems.map(i => ({ productId: i.productId, quantity: i.quantity }))
            }, { withCredentials: true })
            setShowModal(false)
            fetchSales()
            setViewSale(res.data)
        } catch (err) {
            setError(err.response?.data?.message || "Error creating sale")
        } finally {
            setLoading(false)
        }
    }

    const handleDelete = async (id) => {
        if (!confirm("Delete this sale?")) return
        await axios.delete(`http://localhost:5000/api/sales/${id}`, { withCredentials: true })
        fetchSales()
    }

    const formatDate = (d) => new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Sales</h1>
                    <p className="text-gray-500 text-sm mt-1">Record and manage sales</p>
                </div>
                <button onClick={openCreate} className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-medium transition cursor-pointer">
                    + New Sale
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
                <div className="p-4 border-b border-gray-100">
                    <input
                        type="text"
                        placeholder="Search by invoice or customer..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="w-full sm:w-80 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 text-left">
                            <tr>
                                <th className="px-4 py-3 text-sm font-semibold text-gray-600">Invoice</th>
                                <th className="px-4 py-3 text-sm font-semibold text-gray-600">Customer</th>
                                <th className="px-4 py-3 text-sm font-semibold text-gray-600">Items</th>
                                <th className="px-4 py-3 text-sm font-semibold text-gray-600">Total</th>
                                <th className="px-4 py-3 text-sm font-semibold text-gray-600">Date</th>
                                <th className="px-4 py-3 text-sm font-semibold text-gray-600">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sales.map(s => (
                                <tr key={s._id} className="border-t border-gray-100 hover:bg-gray-50">
                                    <td className="px-4 py-3 font-medium text-blue-600">{s.invoiceNumber}</td>
                                    <td className="px-4 py-3 text-gray-800">{s.customerName}</td>
                                    <td className="px-4 py-3 text-gray-600">{s.items.length}</td>
                                    <td className="px-4 py-3 font-semibold text-gray-800">${s.totalAmount.toFixed(2)}</td>
                                    <td className="px-4 py-3 text-gray-500 text-sm">{formatDate(s.date)}</td>
                                    <td className="px-4 py-3">
                                        <div className="flex gap-2">
                                            <button onClick={() => setViewSale(s)} className="text-blue-600 hover:text-blue-800 text-sm font-medium cursor-pointer">View</button>
                                            <button onClick={() => handleDelete(s._id)} className="text-red-600 hover:text-red-800 text-sm font-medium cursor-pointer">Delete</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {sales.length === 0 && (
                                <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-400">No sales found</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {showModal && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={() => setShowModal(false)}>
                    <div className="bg-white rounded-xl p-6 w-full max-w-lg mx-4 max-h-[80vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                        <h2 className="text-xl font-bold text-gray-800 mb-4">New Sale</h2>

                        {error && <div className="bg-red-50 text-red-600 px-4 py-2 rounded-lg mb-4 text-sm">{error}</div>}

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Customer</label>
                                <select value={form.customerId} onChange={e => setForm({ ...form, customerId: e.target.value })} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 dashboardfocus:ring-blue-500 bg-white">
                                    <option value="">Select customer</option>
                                    {customers.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                                </select>
                            </div>

                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <label className="text-sm font-medium text-gray-700">Items</label>
                                    <button onClick={addItem} className="text-blue-600 hover:text-blue-800 text-sm font-medium cursor-pointer">+ Add item</button>
                                </div>
                                {form.items.map((item, i) => (
                                    <div key={i} className="flex gap-2 mb-2">
                                        <select value={item.productId} onChange={e => updateItem(i, "productId", e.target.value)} className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-sm">
                                            <option value="">Select product</option>
                                            {products.map(p => (
                                                <option key={p._id} value={p._id} disabled={p.stock === 0}>
                                                    {p.name} - ${p.price} ({p.stock} in stock)
                                                </option>
                                            ))}
                                        </select>
                                        <input type="number" min="1" value={item.quantity} onChange={e => updateItem(i, "quantity", e.target.value)} className="w-20 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
                                        {form.items.length > 1 && (
                                            <button onClick={() => removeItem(i)} className="text-red-500 hover:text-red-700 text-sm cursor-pointer">X</button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 mt-6">
                            <button onClick={() => setShowModal(false)} className="px-4 py-2 text-gray-600 hover:text-gray-800 font-medium cursor-pointer">Cancel</button>
                            <button onClick={handleSubmit} disabled={loading} className="px-5 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg font-medium cursor-pointer">
                                {loading ? "Creating..." : "Create Sale"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {viewSale && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={() => setViewSale(null)}>
                    <div className="bg-white rounded-xl p-6 w-full max-w-2xl mx-4 max-h-[80vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold text-gray-800">Invoice #{viewSale.invoiceNumber}</h2>
                            <button onClick={() => setViewSale(null)} className="text-gray-400 hover:text-gray-600 text-xl cursor-pointer">&times;</button>
                        </div>

                        <div className="mb-4">
                            <p className="text-gray-600"><span className="font-medium">Customer:</span> {viewSale.customerName}</p>
                            <p className="text-gray-600"><span className="font-medium">Date:</span> {formatDate(viewSale.date)}</p>
                        </div>

                        <table className="w-full mb-4">
                            <thead>
                                <tr className="bg-gray-50">
                                    <th className="px-3 py-2 text-left text-sm font-semibold text-gray-600">Product</th>
                                    <th className="px-3 py-2 text-right text-sm font-semibold text-gray-600">Qty</th>
                                    <th className="px-3 py-2 text-right text-sm font-semibold text-gray-600">Price</th>
                                    <th className="px-3 py-2 text-right text-sm font-semibold text-gray-600">Subtotal</th>
                                </tr>
                            </thead>
                            <tbody>
                                {viewSale.items.map((item, i) => (
                                    <tr key={i} className="border-t border-gray-100">
                                        <td className="px-3 py-2 text-gray-800">{item.productName}</td>
                                        <td className="px-3 py-2 text-right text-gray-600">{item.quantity}</td>
                                        <td className="px-3 py-2 text-right text-gray-600">${item.unitPrice.toFixed(2)}</td>
                                        <td className="px-3 py-2 text-right font-medium text-gray-800">${item.subtotal.toFixed(2)}</td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot>
                                <tr className="border-t-2 border-gray-200">
                                    <td colSpan={3} className="px-3 py-2 text-right font-bold text-gray-800">Total</td>
                                    <td className="px-3 py-2 text-right font-bold text-blue-600 text-lg">${viewSale.totalAmount.toFixed(2)}</td>
                                </tr>
                            </tfoot>
                        </table>

                        <div className="flex justify-end">
                            <button onClick={() => window.print()} className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg font-medium transition cursor-pointer">
                                Print Invoice
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
