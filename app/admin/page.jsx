'use client'
import Loading from "@/components/Loading"
import OrdersAreaChart from "@/components/OrdersAreaChart"
import { CircleDollarSignIcon, ShoppingBasketIcon, StoreIcon, TagsIcon, Trash2 } from "lucide-react"
import { useEffect, useState } from "react"
import toast from "react-hot-toast"

export default function AdminDashboard() {
    const currency = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || '₹'

    const [loading, setLoading] = useState(true)
    const [dashboardData, setDashboardData] = useState({
        products: 0,
        revenue: 0,
        orders: 0,
        stores: 0,
        allOrders: [],
    })

    const [allProducts, setAllProducts] = useState([])
    const [searchQuery, setSearchQuery] = useState("")

    const fetchDashboardData = async () => {
        try {
            // Stats
            const res = await fetch('/api/admin/stats')
            const data = await res.json()
            if (data.success && data.stats) {
                setDashboardData(data.stats)
            } else {
                setDashboardData({
                    products: 0,
                    revenue: 0,
                    orders: 0,
                    stores: 0,
                    allOrders: [],
                })
            }

            // Load all listings for override panel
            const prodRes = await fetch('/api/products')
            const prodData = await prodRes.json()
            if (prodData.success) {
                setAllProducts(prodData.products)
            }
        } catch (e) {
            console.error("Failed to load dashboard data:", e)
        } finally {
            setLoading(false)
        }
    }

    const handleDeleteOverride = async (productId) => {
        if (!confirm("ADMIN WARNING: Delete this listing from the database immediately?")) return
        try {
            const res = await fetch(`/api/products/${productId}`, { method: "DELETE" })
            const data = await res.json()
            if (!res.ok) throw new Error(data.error || "Failed to override delete product")
            toast.success("Listing deleted successfully")
            fetchDashboardData()
        } catch (err) {
            toast.error(err.message)
        }
    }

    useEffect(() => {
        fetchDashboardData()
    }, [])

    if (loading) return <Loading />

    const dashboardCardsData = [
        { title: 'Total Products', value: dashboardData.products, icon: ShoppingBasketIcon, color: "text-blue-600 bg-blue-50 border-blue-100" },
        { title: 'Total Revenue', value: currency + dashboardData.revenue.toLocaleString(), icon: CircleDollarSignIcon, color: "text-green-600 bg-green-50 border-green-100" },
        { title: 'Total Orders', value: dashboardData.orders, icon: TagsIcon, color: "text-purple-600 bg-purple-50 border-purple-100" },
        { title: 'Total Nurseries', value: dashboardData.stores, icon: StoreIcon, color: "text-amber-600 bg-amber-50 border-amber-100" },
    ]

    const filteredListings = allProducts.filter(p => 
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.store?.name.toLowerCase().includes(searchQuery.toLowerCase())
    )

    return (
        <div className="text-slate-650 max-w-5xl mb-28">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800">Admin <span className="text-green-600">Dashboard</span></h1>
                    <p className="text-xs text-slate-400 mt-1">Platform analytics and administrative override controls</p>
                </div>
            </div>

            {/* Metric Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 my-8">
                {dashboardCardsData.map((card, index) => (
                    <div key={index} className="flex items-center justify-between border border-slate-150 p-5 rounded-2xl bg-white shadow-xs">
                        <div className="flex flex-col gap-1.5">
                            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{card.title}</span>
                            <b className="text-2xl font-bold text-slate-800">{card.value}</b>
                        </div>
                        <card.icon size={22} className={`size-11 p-2 rounded-full border ${card.color}`} />
                    </div>
                ))}
            </div>

            {/* Area Chart */}
            {dashboardData.allOrders && dashboardData.allOrders.length > 0 && (
                <div className="bg-white border border-slate-150 rounded-2xl p-6 shadow-2xs my-8">
                    <h3 className="text-base font-bold text-slate-800 mb-4">Platform Revenue Trend</h3>
                    <OrdersAreaChart allOrders={dashboardData.allOrders} />
                </div>
            )}

            {/* Listing Override Panel */}
            <div className="bg-white border border-slate-150 rounded-2xl p-6 shadow-2xs mt-10">
                <h3 className="text-base font-bold text-slate-800 mb-2">Platform Override Panel</h3>
                <p className="text-xs text-slate-400 mb-4">Search and immediately remove malicious, incorrect, or pending product entries across the site.</p>
                
                <input
                    type="text"
                    placeholder="Search by product name or nursery owner..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full max-w-md border border-slate-200 focus:border-green-500 bg-white p-2.5 rounded-xl text-sm outline-none transition mb-4 font-semibold text-slate-700"
                />

                {filteredListings.length > 0 ? (
                    <div className="overflow-x-auto border border-slate-150 rounded-xl">
                        <table className="w-full text-left text-xs text-slate-600 bg-white">
                            <thead className="bg-slate-50 text-slate-400 font-bold uppercase tracking-wider">
                                <tr>
                                    <th className="px-4 py-3">Product Name</th>
                                    <th className="px-4 py-3">Nursery Store</th>
                                    <th className="px-4 py-3">Price</th>
                                    <th className="px-4 py-3 text-center">Override Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-150 font-semibold text-slate-700">
                                {filteredListings.map((p) => (
                                    <tr key={p.id} className="hover:bg-slate-50/50">
                                        <td className="px-4 py-3">{p.name}</td>
                                        <td className="px-4 py-3 text-slate-500">{p.store?.name}</td>
                                        <td className="px-4 py-3">{currency}{p.price}</td>
                                        <td className="px-4 py-3 text-center">
                                            <button
                                                onClick={() => handleDeleteOverride(p.id)}
                                                className="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded-lg transition"
                                                title="Delete entry immediately"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <p className="text-xs text-slate-400 italic">No listings found to override.</p>
                )}
            </div>
        </div>
    )
}