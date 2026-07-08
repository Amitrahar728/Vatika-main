'use client'
import { Search, ShoppingCart, User, LogOut, ChevronDown } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { useSelector } from "react-redux";

const Navbar = () => {

    const router = useRouter();

    const [search, setSearch] = useState('')
    const [user, setUser] = useState(null)
    const [showDropdown, setShowDropdown] = useState(false)
    const cartCount = useSelector(state => state.cart.total)

    const handleSearch = (e) => {
        e.preventDefault()
        router.push(`/shop?search=${search}`)
    }

    const fetchUser = async () => {
        try {
            const res = await fetch('/api/auth/me')
            const data = await res.json()
            if (data.success) {
                setUser(data.user)
            } else {
                setUser(null)
            }
        } catch (e) {
            setUser(null)
        }
    }

    const handleLogout = async () => {
        try {
            await fetch('/api/auth/logout', { method: 'POST' })
            setUser(null)
            router.push('/')
            router.refresh()
        } catch (e) {
            console.error("Logout failed", e)
        }
    }

    useEffect(() => {
        fetchUser()
    }, [])

    return (
        <nav className="relative bg-white z-40">
            <div className="mx-6">
                <div className="flex items-center justify-between max-w-7xl mx-auto py-4 transition-all">

                    <Link href="/" className="relative text-4xl font-semibold text-slate-700">
                        <span className="text-green-600 font-bold">Vatika</span><span className="text-green-600 text-5xl leading-0">.</span>
                        <p className="absolute text-[9px] font-semibold -top-1 -right-8 px-2 p-0.5 rounded-full flex items-center gap-2 text-white bg-green-600">
                            nursery
                        </p>
                    </Link>

                    {/* Desktop Menu */}
                    <div className="hidden sm:flex items-center gap-4 lg:gap-8 text-slate-600 text-sm font-medium">
                        <Link href="/" className="hover:text-green-600 transition">Home</Link>
                        <Link href="/shop" className="hover:text-green-600 transition">Shop</Link>
                        <Link href="/about" className="hover:text-green-600 transition">About Us</Link>
                        <Link href="/contact" className="hover:text-green-600 transition">Contact Us</Link>

                        <form onSubmit={handleSearch} className="hidden xl:flex items-center w-xs text-sm gap-2 bg-slate-100 px-4 py-2.5 rounded-full">
                            <Search size={16} className="text-slate-600" />
                            <input className="w-full bg-transparent outline-none placeholder-slate-500 text-slate-700" type="text" placeholder="Search plants, seeds..." value={search} onChange={(e) => setSearch(e.target.value)} required />
                        </form>

                        <Link href="/cart" className="relative flex items-center gap-2 text-slate-600 hover:text-green-600 transition">
                            <ShoppingCart size={18} />
                            Cart
                            <span className="absolute -top-2 left-3 text-[9px] font-bold text-white bg-green-600 size-4 flex items-center justify-center rounded-full">{cartCount}</span>
                        </Link>

                        {user ? (
                            <div className="relative">
                                <button onClick={() => setShowDropdown(!showDropdown)} className="flex items-center gap-1.5 px-4 py-2 bg-green-50 hover:bg-green-100 text-green-700 transition rounded-full border border-green-200">
                                    <User size={16} />
                                    <span>{user.name.split(" ")[0]}</span>
                                    <ChevronDown size={14} />
                                </button>
                                {showDropdown && (
                                    <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-150 rounded-xl shadow-lg py-2 text-slate-700 text-sm z-50">
                                        <div className="px-4 py-2 border-b border-slate-100 text-xs font-semibold text-slate-400 tracking-wider">
                                            {user.role} PANEL
                                        </div>
                                        {user.role === "ADMIN" && (
                                            <Link href="/admin" className="block px-4 py-2 hover:bg-slate-50 hover:text-green-600">Admin Dashboard</Link>
                                        )}
                                        {user.role === "OWNER" && (
                                            <Link href="/store" className="block px-4 py-2 hover:bg-slate-50 hover:text-green-600">Nursery Owner Panel</Link>
                                        )}
                                        <Link href="/profile" className="block px-4 py-2 hover:bg-slate-50 hover:text-green-600">My Profile</Link>
                                        <Link href="/orders" className="block px-4 py-2 hover:bg-slate-50 hover:text-green-600">My Orders</Link>
                                        <button onClick={handleLogout} className="w-full text-left flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50">
                                            <LogOut size={14} />
                                            Logout
                                        </button>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <Link href="/login" className="px-6 py-2 bg-green-600 hover:bg-green-700 transition text-white rounded-full">
                                Login
                            </Link>
                        )}

                    </div>

                    {/* Mobile User Button  */}
                    <div className="sm:hidden flex items-center gap-4">
                        <Link href="/cart" className="relative text-slate-600">
                            <ShoppingCart size={22} />
                            <span className="absolute -top-2 -right-2 text-[8px] font-bold text-white bg-green-600 size-4 flex items-center justify-center rounded-full">{cartCount}</span>
                        </Link>
                        {user ? (
                            <Link href="/profile" className="p-1.5 bg-green-50 text-green-700 rounded-full border border-green-200">
                                <User size={18} />
                            </Link>
                        ) : (
                            <Link href="/login" className="px-5 py-1.5 bg-green-600 hover:bg-green-700 text-sm transition text-white rounded-full">
                                Login
                            </Link>
                        )}
                    </div>
                </div>
            </div>
            <hr className="border-gray-200" />
        </nav>
    )
}

export default Navbar