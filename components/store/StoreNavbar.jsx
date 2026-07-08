'use client'
import Link from "next/link"
import { useRouter } from "next/navigation"
import { LogOut } from "lucide-react"
import toast from "react-hot-toast"

const StoreNavbar = () => {
    const router = useRouter()

    const handleLogout = async () => {
        try {
            const res = await fetch('/api/auth/logout', { method: 'POST' })
            if (res.ok) {
                toast.success("Successfully logged out")
                router.push('/login')
                router.refresh()
            }
        } catch (e) {
            console.error("Logout failed", e)
        }
    }

    return (
        <div className="flex items-center justify-between px-12 py-3 border-b border-slate-200 transition-all bg-white z-30 relative">
            <Link href="/" className="relative text-4xl font-semibold text-slate-700">
                <span className="text-green-600 font-bold">Vatika</span><span className="text-green-600 text-5xl leading-0">.</span>
                <p className="absolute text-[9px] font-semibold -top-1 -right-9 px-2.5 py-0.5 rounded-full flex items-center gap-2 text-white bg-green-600">
                    Store
                </p>
            </Link>
            <div className="flex items-center gap-4 text-slate-650 text-sm font-semibold">
                <p>Hi, Seller</p>
                <button
                    onClick={handleLogout}
                    className="flex items-center gap-1 bg-slate-100 hover:bg-red-50 hover:text-red-700 text-slate-500 px-3 py-1.5 rounded-xl border border-slate-200 transition font-bold"
                    title="Log Out"
                >
                    <LogOut size={14} /> Logout
                </button>
            </div>
        </div>
    )
}

export default StoreNavbar