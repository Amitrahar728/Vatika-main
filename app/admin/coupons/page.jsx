'use client'
import { useEffect, useState } from "react"
import { format } from "date-fns"
import toast from "react-hot-toast"
import { Trash2, Tag } from "lucide-react"

export default function AdminCoupons() {
    const [coupons, setCoupons] = useState([])

    const [newCoupon, setNewCoupon] = useState({
        code: '',
        description: '',
        discount: '',
        forNewUser: false,
        forMember: false,
        isPublic: true,
        expiresAt: new Date()
    })

    const fetchCoupons = async () => {
        try {
            const res = await fetch('/api/coupons')
            const data = await res.json()
            if (data.success && data.coupons) {
                setCoupons(data.coupons)
            } else {
                setCoupons([])
            }
        } catch (e) {
            console.error("Failed to load coupons:", e)
            setCoupons([])
        }
    }

    const handleAddCoupon = async (e) => {
        e.preventDefault()
        const payload = {
            ...newCoupon,
            discount: Number(newCoupon.discount),
            expiresAt: newCoupon.expiresAt.toString()
        }

        try {
            const res = await fetch("/api/coupons", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            })

            const data = await res.json()
            if (!res.ok) throw new Error(data.error || "Failed to create coupon")

            toast.success("Coupon code created!")
            fetchCoupons()
            setNewCoupon({
                code: '',
                description: '',
                discount: '',
                forNewUser: false,
                forMember: false,
                isPublic: true,
                expiresAt: new Date()
            })
        } catch (err) {
            toast.error(err.message)
        }
    }

    const handleChange = (e) => {
        setNewCoupon({ ...newCoupon, [e.target.name]: e.target.value })
    }

    const deleteCoupon = async (code) => {
        if (!confirm(`Delete coupon code ${code}?`)) return
        try {
            const res = await fetch(`/api/coupons/${code}`, { method: "DELETE" })
            const data = await res.json()
            if (!res.ok) throw new Error(data.error || "Failed to delete coupon")

            toast.success("Coupon code removed!")
            fetchCoupons()
        } catch (err) {
            toast.error(err.message)
        }
    }

    useEffect(() => {
        fetchCoupons();
    }, [])

    return (
        <div className="text-slate-655 mb-40 max-w-4xl">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800">Platform <span className="text-green-600">Coupons</span></h1>
                    <p className="text-xs text-slate-400 mt-1">Manage global discount campaigns and user validation metrics.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
                {/* Add Coupon Form */}
                <form onSubmit={handleAddCoupon} className="bg-white border border-slate-150 rounded-2xl p-6 shadow-2xs space-y-4 text-xs text-slate-700 font-semibold md:col-span-1">
                    <h2 className="text-base font-bold text-slate-800 border-b border-slate-100 pb-2 flex items-center gap-1.5"><Tag size={16} className="text-green-600" /> Create Coupon</h2>
                    
                    <div className="space-y-3">
                        <div>
                            <label className="block text-slate-600 mb-1">Coupon Code</label>
                            <input type="text" placeholder="e.g. VATIKA30" className="w-full p-2.5 border border-slate-200 focus:border-green-500 outline-none rounded-lg uppercase text-xs font-semibold"
                                name="code" value={newCoupon.code} onChange={handleChange} required
                            />
                        </div>
                        <div>
                            <label className="block text-slate-600 mb-1">Discount Percentage (%)</label>
                            <input type="number" placeholder="Percentage" min={1} max={100} className="w-full p-2.5 border border-slate-200 focus:border-green-500 outline-none rounded-lg text-xs font-semibold"
                                name="discount" value={newCoupon.discount} onChange={handleChange} required
                            />
                        </div>
                        <div>
                            <label className="block text-slate-600 mb-1">Campaign Description</label>
                            <input type="text" placeholder="Description of the deal" className="w-full p-2.5 border border-slate-200 focus:border-green-500 outline-none rounded-lg text-xs font-semibold"
                                name="description" value={newCoupon.description} onChange={handleChange} required
                            />
                        </div>
                        <div>
                            <label className="block text-slate-600 mb-1">Coupon Expiry Date</label>
                            <input type="date" className="w-full p-2.5 border border-slate-200 focus:border-green-500 outline-none rounded-lg text-xs font-semibold text-slate-500"
                                name="expiresAt" value={newCoupon.expiresAt instanceof Date ? format(newCoupon.expiresAt, 'yyyy-MM-dd') : newCoupon.expiresAt} 
                                onChange={(e) => setNewCoupon({ ...newCoupon, expiresAt: new Date(e.target.value) })} required
                            />
                        </div>
                    </div>

                    <div className="space-y-2.5 pt-2 border-t border-slate-100 text-slate-500 font-medium">
                        <div className="flex items-center gap-2">
                            <label className="relative inline-flex items-center cursor-pointer text-gray-900">
                                <input type="checkbox" className="sr-only peer"
                                    name="forNewUser" checked={newCoupon.forNewUser}
                                    onChange={(e) => setNewCoupon({ ...newCoupon, forNewUser: e.target.checked })}
                                />
                                <div className="w-9 h-5 bg-slate-200 rounded-full peer peer-checked:bg-green-600 transition-colors duration-200"></div>
                                <span className="dot absolute left-1 top-1 w-3 h-3 bg-white rounded-full transition-transform duration-200 ease-in-out peer-checked:translate-x-4"></span>
                            </label>
                            <p className="text-xs">Limit to New Customers</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <label className="relative inline-flex items-center cursor-pointer text-gray-900">
                                <input type="checkbox" className="sr-only peer"
                                    name="forMember" checked={newCoupon.forMember}
                                    onChange={(e) => setNewCoupon({ ...newCoupon, forMember: e.target.checked })}
                                />
                                <div className="w-9 h-5 bg-slate-200 rounded-full peer peer-checked:bg-green-600 transition-colors duration-200"></div>
                                <span className="dot absolute left-1 top-1 w-3 h-3 bg-white rounded-full transition-transform duration-200 ease-in-out peer-checked:translate-x-4"></span>
                            </label>
                            <p className="text-xs">Limit to Premium Members</p>
                        </div>
                    </div>

                    <button className="w-full mt-4 p-2.5 rounded-lg bg-green-600 text-white font-semibold text-xs active:scale-98 transition">Add Campaign Coupon</button>
                </form>

                {/* List Coupons */}
                <div className="md:col-span-2">
                    {coupons.length > 0 ? (
                        <div className="overflow-x-auto rounded-2xl border border-slate-150 shadow-2xs">
                            <table className="w-full text-left text-xs bg-white">
                                <thead className="bg-slate-50 text-slate-400 font-bold uppercase tracking-wider">
                                    <tr>
                                        <th className="py-4 px-4">Code</th>
                                        <th className="py-4 px-4">Discount</th>
                                        <th className="py-4 px-4">Expires</th>
                                        <th className="py-4 px-4">Targeting</th>
                                        <th className="py-4 px-4 text-center">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-150 text-slate-700 font-medium">
                                    {coupons.map((coupon) => (
                                        <tr key={coupon.code} className="hover:bg-slate-50/50 transition">
                                            <td className="py-4 px-4">
                                                <div>
                                                    <p className="font-bold text-slate-800 text-sm">{coupon.code}</p>
                                                    <p className="text-[10px] text-slate-400 font-light truncate max-w-xs">{coupon.description}</p>
                                                </div>
                                            </td>
                                            <td className="py-4 px-4 text-sm font-bold text-green-700">{coupon.discount}% OFF</td>
                                            <td className="py-4 px-4 text-slate-505">{format(new Date(coupon.expiresAt), 'yyyy-MM-dd')}</td>
                                            <td className="py-4 px-4">
                                                <div className="flex flex-col gap-1 text-[10px]">
                                                    {coupon.forNewUser && <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded font-bold w-fit">New Users</span>}
                                                    {coupon.forMember && <span className="bg-purple-50 text-purple-700 px-2 py-0.5 rounded font-bold w-fit">Members</span>}
                                                    {!coupon.forNewUser && !coupon.forMember && <span className="bg-slate-50 text-slate-505 px-2 py-0.5 rounded font-bold w-fit">Public Deal</span>}
                                                </div>
                                            </td>
                                            <td className="py-4 px-4 text-center">
                                                <button
                                                    onClick={() => deleteCoupon(coupon.code)}
                                                    className="text-red-500 hover:text-red-800 hover:bg-red-50 p-2 rounded-lg transition"
                                                    title="Delete"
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
                        <div className="text-center py-20 bg-slate-50 border border-dashed border-slate-200 rounded-2xl p-6 text-slate-400 text-sm">
                            No active coupon campaigns listed. Add a campaign to populate this view.
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}