'use client'
import { useEffect, useState } from "react"
import { CircleDollarSignIcon, ShoppingBasketIcon, StarIcon, TagsIcon } from "lucide-react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import Loading from "@/components/Loading"

export default function Dashboard() {
    const currency = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || '₹'
    const router = useRouter()

    const [loading, setLoading] = useState(true)
    const [stats, setStats] = useState({
        totalProducts: 0,
        totalEarnings: 0,
        totalOrders: 0,
        ratings: [],
    })

    const fetchDashboardData = async () => {
        try {
            const res = await fetch('/api/store/stats')
            const data = await res.json()
            if (data.success && data.stats) {
                setStats(data.stats)
            }
        } catch (e) {
            console.error("Failed to load store statistics:", e)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchDashboardData()
    }, [])

    if (loading) return <Loading />

    const dashboardCardsData = [
        { title: 'Total Products', value: stats.totalProducts, icon: ShoppingBasketIcon, color: "text-blue-600 bg-blue-50 border-blue-100" },
        { title: 'Total Earnings', value: currency + stats.totalEarnings.toLocaleString(), icon: CircleDollarSignIcon, color: "text-green-600 bg-green-50 border-green-100" },
        { title: 'Total Orders', value: stats.totalOrders, icon: TagsIcon, color: "text-purple-600 bg-purple-50 border-purple-100" },
        { title: 'Average Review', value: stats.ratings.length ? (stats.ratings.reduce((s, r) => s + r.rating, 0) / stats.ratings.length).toFixed(1) + " ★" : "0 ★", icon: StarIcon, color: "text-amber-600 bg-amber-50 border-amber-100" },
    ]

    return (
        <div className="text-slate-600 mb-28 max-w-5xl">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800">Nursery <span className="text-green-600">Dashboard</span></h1>
                    <p className="text-xs text-slate-400 mt-1">Overview of your nursery business metrics and reviews</p>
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

            <h2 className="text-xl font-bold text-slate-800 mt-12 mb-4">Customer Reviews ({stats.ratings.length})</h2>

            <div className="mt-4 space-y-4">
                {stats.ratings.length > 0 ? (
                    stats.ratings.map((review, index) => (
                        <div key={index} className="flex flex-col sm:flex-row gap-5 justify-between p-5 border border-slate-150 rounded-2xl bg-white shadow-2xs hover:border-green-150 transition">
                            <div className="flex gap-4">
                                <div className="size-10 rounded-full bg-green-50 text-green-700 flex items-center justify-center font-bold text-sm shrink-0">
                                    {review.user?.name ? review.user.name.charAt(0) : "U"}
                                </div>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <p className="font-semibold text-slate-800 text-sm">{review.user?.name || "Client"}</p>
                                        <span className="text-[10px] text-slate-400">{new Date(review.createdAt).toDateString()}</span>
                                    </div>
                                    <p className="mt-2 text-slate-500 text-xs leading-relaxed max-w-xl">{review.review}</p>
                                </div>
                            </div>
                            <div className="flex flex-col sm:items-end justify-between gap-3 shrink-0">
                                <div className="text-left sm:text-right">
                                    <p className="text-xs text-slate-400 capitalize">{review.product?.category.toLowerCase()}</p>
                                    <p className="font-semibold text-slate-800 text-sm">{review.product?.name}</p>
                                    <div className="flex items-center sm:justify-end mt-1">
                                        {Array(5).fill('').map((_, idx) => (
                                            <StarIcon key={idx} size={14} className="text-transparent" fill={review.rating >= idx + 1 ? "#F59E0B" : "#E2E8F0"} />
                                        ))}
                                    </div>
                                </div>
                                <button
                                    onClick={() => router.push(`/product/${review.product?.id}`)}
                                    className="text-xs bg-slate-50 hover:bg-green-50 hover:text-green-700 hover:border-green-200 border border-slate-200 px-4 py-1.5 rounded-lg transition"
                                >
                                    View Product
                                </button>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="text-center py-12 bg-slate-50 border border-slate-200 rounded-2xl p-6 text-slate-400 text-sm">
                        No reviews have been posted for your products yet.
                    </div>
                )}
            </div>
        </div>
    )
}