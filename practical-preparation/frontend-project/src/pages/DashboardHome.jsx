import { useState, useEffect } from 'react'
import axios from 'axios'

const colorMap = {
    blue: { bg: "bg-blue-100", text: "text-blue-600" },
    green: { bg: "bg-green-100", text: "text-green-600" },
    purple: { bg: "bg-purple-100", text: "text-purple-600" },
    orange: { bg: "bg-orange-100", text: "text-orange-600" },
}

export default function DashboardHome() {
    const [stats, setStats] = useState(null)

    useEffect(() => {
        axios.get('http://localhost:5000/api/dashboard/stats', { withCredentials: true })
            .then(res => setStats(res.data))
            .catch(console.error)
    }, [])

    const cards = [
        { label: "Total Products", value: stats?.totalProducts ?? 0, color: "blue", icon: "M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" },
        { label: "Total Customers", value: stats?.totalCustomers ?? 0, color: "green", icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" },
        { label: "Total Suppliers", value: stats?.totalSuppliers ?? 0, color: "purple", icon: "M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" },
        { label: "Total Sales", value: stats?.totalSales ?? 0, color: "orange", icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" },
    ]

    return (
        <div>
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
                <p className="text-gray-500 mt-1">Overview of your business</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {cards.map((card, i) => {
                    const c = colorMap[card.color]
                    return (
                        <div key={i} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                            <div className="flex items-center justify-between mb-3">
                                <div className={`w-11 h-11 ${c.bg} rounded-lg flex items-center justify-center`}>
                                    <svg className={`w-5 h-5 ${c.text}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={card.icon} />
                                    </svg>
                                </div>
                            </div>
                            <p className="text-2xl font-bold text-gray-800">{card.value}</p>
                            <p className="text-gray-500 text-sm">{card.label}</p>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
