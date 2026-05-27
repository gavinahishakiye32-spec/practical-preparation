import { useState, useEffect } from 'react'
import axios from 'axios'

export default function Customers() {
    const [customers, setCustomers] = useState([])
    const [search, setSearch] = useState("")
    const [showModal, setShowModal] = useState(false)
    const [editing, setEditing] = useState(null)
    const [form, setForm] = useState({ name: "", email: "", phone: "", address: "" })
    const [loading, setLoading] = useState(false)

    const fetchData = () => {
        axios.get('http://localhost:5000/api/customers', {
            params: { search: search || undefined },
            withCredentials: true
        }).then(res => setCustomers(res.data)).catch(console.error)
    }

    useEffect(() => { fetchData() }, [search])

    const openCreate = () => {
        setEditing(null)
        setForm({ name: "", email: "", phone: "", address: "" })
        setShowModal(true)
    }

    const openEdit = (c) => {
        setEditing(c._id)
        setForm({ name: c.name, email: c.email || "", phone: c.phone || "", address: c.address || "" })
        setShowModal(true)
    }

    const handleSubmit = async () => {
        setLoading(true)
        try {
            if (editing) {
                await axios.put(`http://localhost:5000/api/customers/${editing}`, form, { withCredentials: true })
            } else {
                await axios.post('http://localhost:5000/api/customers', form, { withCredentials: true })
            }
            setShowModal(false)
            fetchData()
        } catch (err) {
            alert(err.response?.data?.message || "Error saving customer")
        } finally {
            setLoading(false)
        }
    }

    const handleDelete = async (id) => {
        if (!confirm("Delete this customer?")) return
        await axios.delete(`http://localhost:5000/api/customers/${id}`, { withCredentials: true })
        fetchData()
    }

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Customers</h1>
                    <p className="text-gray-500 text-sm mt-1">Manage your customers</p>
                </div>
                <button onClick={openCreate} className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-medium transition cursor-pointer">
                    + Add Customer
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
                <div className="p-4 border-b border-gray-100">
                    <input
                        type="text"
                        placeholder="Search by name, email or phone..."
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
                                <th className="px-4 py-3 text-sm font-semibold text-gray-600">Email</th>
                                <th className="px-4 py-3 text-sm font-semibold text-gray-600">Phone</th>
                                <th className="px-4 py-3 text-sm font-semibold text-gray-600">Address</th>
                                <th className="px-4 py-3 text-sm font-semibold text-gray-600">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {customers.map(c => (
                                <tr key={c._id} className="border-t border-gray-100 hover:bg-gray-50">
                                    <td className="px-4 py-3 font-medium text-gray-800">{c.name}</td>
                                    <td className="px-4 py-3 text-gray-600">{c.email || "-"}</td>
                                    <td className="px-4 py-3 text-gray-600">{c.phone || "-"}</td>
                                    <td className="px-4 py-3 text-gray-600 max-w-xs truncate">{c.address || "-"}</td>
                                    <td className="px-4 py-3">
                                        <div className="flex gap-2">
                                            <button onClick={() => openEdit(c)} className="text-blue-600 hover:text-blue-800 text-sm font-medium cursor-pointer">Edit</button>
                                            <button onClick={() => handleDelete(c._id)} className="text-red-600 hover:text-red-800 text-sm font-medium cursor-pointer">Delete</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {customers.length === 0 && (
                                <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-400">No customers found</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {showModal && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={() => setShowModal(false)}>
                    <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4" onClick={e => e.stopPropagation()}>
                        <h2 className="text-xl font-bold text-gray-800 mb-4">{editing ? "Edit Customer" : "Add Customer"}</h2>
                        <div className="space-y-3">
                            <input type="text" placeholder="Full name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                            <input type="email" placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                            <input type="text" placeholder="Phone" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                            <textarea placeholder="Address" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" rows={2} />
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
