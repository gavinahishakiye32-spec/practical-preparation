import { useState, useRef } from 'react'
import axios from 'axios'

export default function Reports() {
    const [report, setReport] = useState(null)
    const [loading, setLoading] = useState(false)
    const [dates, setDates] = useState({ startDate: "", endDate: "" })
    const printRef = useRef()

    const generateReport = async () => {
        if (!dates.startDate || !dates.endDate) {
            alert("Please select both start and end dates")
            return
        }
        setLoading(true)
        try {
            const res = await axios.get('http://localhost:5000/api/sales/report/export', {
                params: dates,
                withCredentials: true
            })
            setReport(res.data)
        } catch (err) {
            alert("Error generating report")
        } finally {
            setLoading(false)
        }
    }

    const handlePrint = () => {
        const content = printRef.current
        const win = window.open("", "_blank")
        win.document.write(`
            <html>
            <head>
                <title>Sales Report</title>
                <style>
                    body { font-family: Arial, sans-serif; padding: 40px; }
                    h1 { color: #1e40af; }
                    table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                    th, td { padding: 10px 12px; text-align: left; border-bottom: 1px solid #ddd; }
                    th { background: #1e40af; color: white; }
                    .summary { display: flex; gap: 20px; margin: 20px 0; }
                    .summary div { background: #f3f4f6; padding: 15px; border-radius: 8px; flex: 1; }
                    .summary .label { font-size: 14px; color: #666; }
                    .summary .value { font-size: 24px; font-weight: bold; color: #1e40af; }
                    .total-row { font-weight: bold; background: #eff6ff; }
                </style>
            </head>
            <body>
                ${content.innerHTML}
                <script>
                    window.print();
                    window.close();
                <\/script>
            </body>
            </html>
        `)
        win.document.close()
    }

    const formatDate = (d) => new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })

    return (
        <div>
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-800">Sales Reports</h1>
                <p className="text-gray-500 text-sm mt-1">Generate and print sales reports</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 mb-6">
                <div className="flex flex-wrap items-end gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                        <input type="date" value={dates.startDate} onChange={e => setDates({ ...dates, startDate: e.target.value })}
                            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                        <input type="date" value={dates.endDate} onChange={e => setDates({ ...dates, endDate: e.target.value })}
                            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                    <button onClick={generateReport} disabled={loading}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-medium transition cursor-pointer disabled:opacity-50">
                        {loading ? "Generating..." : "Generate Report"}
                    </button>
                </div>
            </div>

            {report && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <div ref={printRef}>
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <h2 className="text-xl font-bold text-gray-800">DAB Enterprise - Sales Report</h2>
                                <p className="text-gray-500 text-sm">
                                    {new Date(dates.startDate).toLocaleDateString()} - {new Date(dates.endDate).toLocaleDateString()}
                                </p>
                            </div>
                            <button onClick={handlePrint}
                                className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-medium transition cursor-pointer flex items-center gap-2">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                                </svg>
                                Print Report
                            </button>
                        </div>

                        <div className="bg-gray-50 rounded-lg p-4 mb-6 flex gap-6">
                            <div>
                                <p className="text-sm text-gray-500">Total Sales</p>
                                <p className="text-2xl font-bold text-blue-600">{report.totalSales}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Total Revenue</p>
                                <p className="text-2xl font-bold text-blue-600">${report.totalRevenue.toFixed(2)}</p>
                            </div>
                        </div>

                        <table className="w-full">
                            <thead>
                                <tr className="bg-blue-900 text-white">
                                    <th className="px-3 py-2.5 text-left text-sm font-semibold">Invoice</th>
                                    <th className="px-3 py-2.5 text-left text-sm font-semibold">Customer</th>
                                    <th className="px-3 py-2.5 text-left text-sm font-semibold">Items</th>
                                    <th className="px-3 py-2.5 text-right text-sm font-semibold">Total</th>
                                    <th className="px-3 py-2.5 text-left text-sm font-semibold">Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {report.sales.map(s => (
                                    <tr key={s._id} className="border-t border-gray-100">
                                        <td className="px-3 py-2.5 font-medium text-blue-600">{s.invoiceNumber}</td>
                                        <td className="px-3 py-2.5 text-gray-800">{s.customerName}</td>
                                        <td className="px-3 py-2.5 text-gray-600">{s.items.length}</td>
                                        <td className="px-3 py-2.5 text-right font-medium text-gray-800">${s.totalAmount.toFixed(2)}</td>
                                        <td className="px-3 py-2.5 text-gray-500 text-sm">{formatDate(s.date)}</td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot>
                                <tr className="border-t-2 border-gray-200 bg-blue-50">
                                    <td colSpan={3} className="px-3 py-2.5 text-right font-bold text-gray-800">Grand Total</td>
                                    <td className="px-3 py-2.5 text-right font-bold text-blue-600 text-lg">${report.totalRevenue.toFixed(2)}</td>
                                    <td></td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                </div>
            )}
        </div>
    )
}
