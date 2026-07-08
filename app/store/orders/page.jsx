'use client'
import { useEffect, useState } from "react"
import toast from "react-hot-toast"
import Loading from "@/components/Loading"
import { Eye, X } from "lucide-react"

export default function StoreOrders() {
    const currency = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || '₹'

    const [orders, setOrders] = useState([])
    const [loading, setLoading] = useState(true)
    const [selectedOrder, setSelectedOrder] = useState(null)
    const [isModalOpen, setIsModalOpen] = useState(false)

    const fetchOrders = async () => {
        try {
            const res = await fetch('/api/orders')
            const data = await res.json()
            if (data.success && data.orders) {
                setOrders(data.orders)
            } else {
                setOrders([])
            }
        } catch (e) {
            console.error("Failed to fetch orders:", e)
            setOrders([])
        } finally {
            setLoading(false)
        }
    }

    const updateOrderStatus = async (orderId, status) => {
        try {
            const res = await fetch(`/api/orders/${orderId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status })
            })

            const data = await res.json()
            if (!res.ok) throw new Error(data.error || "Failed to update order status")

            toast.success("Order status updated!")
            fetchOrders()
        } catch (err) {
            toast.error(err.message)
        }
    }

    const openModal = (order) => {
        setSelectedOrder(order)
        setIsModalOpen(true)
    }

    const closeModal = () => {
        setSelectedOrder(null)
        setIsModalOpen(false)
    }

    useEffect(() => {
        fetchOrders()
    }, [])

    if (loading) return <Loading />

    return (
        <div className="text-slate-650 max-w-5xl mb-28">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800">Nursery <span className="text-green-600">Orders</span></h1>
                    <p className="text-xs text-slate-400 mt-1">View chronological sales orders, delivery addresses, and manage dispatch timelines.</p>
                </div>
            </div>

            {orders.length === 0 ? (
                <div className="text-center py-20 bg-slate-50 border border-slate-200 rounded-2xl p-6 text-slate-400 text-sm">
                    No orders have been placed for your store yet.
                </div>
            ) : (
                <div className="overflow-x-auto rounded-2xl border border-slate-150 shadow-2xs">
                    <table className="w-full text-left text-sm bg-white">
                        <thead className="bg-slate-50 text-slate-400 text-xs font-semibold uppercase tracking-wider">
                            <tr>
                                <th className="px-5 py-4 w-16">Sr. No.</th>
                                <th className="px-5 py-4">Customer</th>
                                <th className="px-5 py-4">Total</th>
                                <th className="px-5 py-4">Payment</th>
                                <th className="px-5 py-4">Status</th>
                                <th className="px-5 py-4">Date</th>
                                <th className="px-5 py-4 text-center">View</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-150 text-slate-700 font-medium">
                            {orders.map((order, index) => (
                                <tr
                                    key={order.id}
                                    className="hover:bg-slate-50/50 transition cursor-pointer"
                                    onClick={() => openModal(order)}
                                >
                                    <td className="px-5 py-4 text-green-700 font-bold">{index + 1}</td>
                                    <td className="px-5 py-4">
                                        <div>
                                            <p className="text-slate-800 text-sm">{order.user?.name || "Customer"}</p>
                                            <p className="text-[10px] text-slate-400 font-light">{order.user?.email}</p>
                                        </div>
                                    </td>
                                    <td className="px-5 py-4 text-slate-800 font-bold">{currency}{order.total.toLocaleString()}</td>
                                    <td className="px-5 py-4 text-xs font-semibold text-slate-500">{order.paymentMethod}</td>
                                    <td className="px-5 py-4" onClick={(e) => e.stopPropagation()}>
                                        <select
                                            value={order.status}
                                            onChange={e => updateOrderStatus(order.id, e.target.value)}
                                            className="border border-slate-200 px-3 py-1.5 rounded-lg outline-none text-xs bg-white text-slate-700 font-semibold"
                                        >
                                            <option value="PENDING">PENDING</option>
                                            <option value="PROCESSING">PROCESSING</option>
                                            <option value="SHIPPED">SHIPPED</option>
                                            <option value="DELIVERED">DELIVERED</option>
                                            <option value="CANCELLED">CANCELLED</option>
                                        </select>
                                    </td>
                                    <td className="px-5 py-4 text-xs text-slate-400 font-light">
                                        {new Date(order.createdAt).toLocaleString()}
                                    </td>
                                    <td className="px-5 py-4 text-center">
                                        <button className="text-slate-400 hover:text-green-700 p-2 hover:bg-slate-100 rounded-lg transition">
                                            <Eye size={16} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Order Details Modal */}
            {isModalOpen && selectedOrder && (
                <div onClick={closeModal} className="fixed inset-0 bg-black/55 backdrop-blur-xs flex items-center justify-center p-6 z-50">
                    <div onClick={e => e.stopPropagation()} className="bg-white rounded-2xl max-w-xl w-full p-6 relative shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto text-slate-700 text-xs font-semibold">
                        <div className="flex justify-between items-center border-b border-slate-100 pb-3 mb-4">
                            <h3 className="text-lg font-bold text-slate-800">Order Delivery Manifest</h3>
                            <button onClick={closeModal} className="text-slate-450 hover:text-slate-600"><X size={20} /></button>
                        </div>

                        {/* Customer Details */}
                        <div className="bg-slate-50 p-4 border border-slate-155 rounded-xl space-y-2 mb-4 text-slate-600">
                            <h4 className="text-xs uppercase tracking-wider text-slate-400 font-bold mb-1">Customer & Address</h4>
                            <p><span className="text-slate-800 font-bold">Name:</span> {selectedOrder.user?.name || selectedOrder.address?.name}</p>
                            <p><span className="text-slate-800 font-bold">Email:</span> {selectedOrder.user?.email || selectedOrder.address?.email}</p>
                            <p><span className="text-slate-800 font-bold">Phone:</span> {selectedOrder.address?.phone}</p>
                            <p className="leading-relaxed">
                                <span className="text-slate-800 font-bold">Shipping Address:</span>{" "}
                                {`${selectedOrder.address?.street}, ${selectedOrder.address?.city}, ${selectedOrder.address?.state} - ${selectedOrder.address?.zip}, ${selectedOrder.address?.country}`}
                            </p>
                        </div>

                        {/* Products */}
                        <div className="space-y-3.5 mb-5">
                            <h4 className="text-xs uppercase tracking-wider text-slate-400 font-bold mb-2">Purchased Items</h4>
                            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                                {selectedOrder.orderItems.map((item, i) => (
                                    <div key={i} className="flex items-center gap-3 border border-slate-150 rounded-xl p-3 bg-white">
                                        <div className="size-12 bg-slate-50 flex items-center justify-center rounded-lg border border-slate-150 overflow-hidden relative shrink-0">
                                            <img
                                                src={item.product?.images?.[0]?.src || item.product?.images?.[0] || "https://images.unsplash.com/photo-1463936575829-25148e1db1b8?auto=format&fit=crop&q=80&w=100"}
                                                alt=""
                                                className="h-10 w-auto object-cover"
                                            />
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-slate-855 text-xs font-bold leading-tight">{item.product?.name}</p>
                                            <p className="text-[10px] text-slate-400 font-light mt-0.5">Quantity: {item.quantity}</p>
                                        </div>
                                        <span className="font-bold text-slate-800 text-sm">{currency}{(item.price * item.quantity).toLocaleString()}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Payment Summary */}
                        <div className="border-t border-slate-100 pt-4 flex justify-between items-center text-sm font-bold text-slate-800">
                            <div>
                                <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">Payment Method</span>
                                <span className="text-slate-600 font-semibold">{selectedOrder.paymentMethod} • {selectedOrder.isPaid ? "Paid" : "Cash on Delivery"}</span>
                            </div>
                            <div className="text-right">
                                <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">Total Revenue</span>
                                <span className="text-green-600 text-lg">{currency}{selectedOrder.total.toLocaleString()}</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
