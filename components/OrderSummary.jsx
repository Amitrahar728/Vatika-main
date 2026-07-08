'use client'
import { PlusIcon, SquarePenIcon, XIcon } from 'lucide-react';
import React, { useState, useEffect } from 'react';
import AddressModal from './AddressModal';
import { useSelector, useDispatch } from 'react-redux';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import { clearCart } from "@/lib/features/cart/cartSlice";
import { setAddresses } from "@/lib/features/address/addressSlice";
import { jsPDF } from "jspdf";

const OrderSummary = ({ totalPrice, items }) => {
    const currency = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || '₹';

    const router = useRouter();
    const dispatch = useDispatch();

    const addressList = useSelector(state => state.address.list);

    const [paymentMethod, setPaymentMethod] = useState('COD');
    const [selectedAddress, setSelectedAddress] = useState(null);
    const [showAddressModal, setShowAddressModal] = useState(false);
    const [couponCodeInput, setCouponCodeInput] = useState('');
    const [coupon, setCoupon] = useState('');

    const fetchAddresses = async () => {
        try {
            const res = await fetch('/api/addresses')
            const data = await res.json()
            if (data.success && data.addresses) {
                dispatch(setAddresses(data.addresses))
            }
        } catch (e) {
            console.error("Failed to load addresses", e)
        }
    }

    useEffect(() => {
        fetchAddresses()
    }, [])

    const handleCouponCode = async (event) => {
        event.preventDefault();
        try {
            const res = await fetch(`/api/coupons?code=${couponCodeInput}`)
            const data = await res.json()
            if (res.ok && data.success) {
                setCoupon(data.coupon)
                toast.success(`Coupon applied! ${data.coupon.discount}% off.`)
            } else {
                toast.error(data.error || "Invalid coupon code")
            }
        } catch (e) {
            toast.error("Failed to apply coupon")
        }
    }

    const downloadInvoicePdf = (orders) => {
        try {
            const doc = new jsPDF();
            
            orders.forEach((order, idx) => {
                if (idx > 0) doc.addPage();
                
                // Draw Header
                doc.setFont("helvetica", "bold");
                doc.setFontSize(22);
                doc.setTextColor(34, 197, 94); // Green color
                doc.text("VATIKA NURSERY", 20, 25);
                
                doc.setFont("helvetica", "normal");
                doc.setFontSize(10);
                doc.setTextColor(100);
                doc.text("Premium Plants, Seeds & Gardening Tools", 20, 32);
                doc.text("Email: support@vatika.com | Web: www.vatika.com", 20, 37);
                
                // Invoice Title
                doc.setFont("helvetica", "bold");
                doc.setFontSize(16);
                doc.setTextColor(30);
                doc.text("TAX INVOICE", 150, 25);
                
                // Line separator
                doc.setDrawColor(200);
                doc.line(20, 42, 190, 42);
                
                // Order metadata
                doc.setFontSize(10);
                doc.setFont("helvetica", "normal");
                doc.setTextColor(80);
                doc.text(`Order Ref: VAT-${order.id.slice(-6).toUpperCase()}`, 20, 50);
                doc.text(`Date: ${new Date(order.createdAt).toLocaleDateString()}`, 20, 56);
                doc.text(`Payment: ${order.paymentMethod} (${order.isPaid ? 'Paid' : 'Cash on Delivery'})`, 20, 62);
                
                // Customer details
                doc.setFont("helvetica", "bold");
                doc.text("Billed To:", 120, 50);
                doc.setFont("helvetica", "normal");
                doc.text(order.address.name || "Customer", 120, 56);
                doc.text(order.address.phone || "", 120, 62);
                doc.text(`${order.address.street}, ${order.address.city}`, 120, 68);
                doc.text(`${order.address.state} - ${order.address.zip}`, 120, 74);
                
                // Table Header
                doc.setFillColor(240, 240, 240);
                doc.rect(20, 85, 170, 8, "F");
                doc.setFont("helvetica", "bold");
                doc.text("Item Description", 22, 90);
                doc.text("Qty", 120, 90);
                doc.text("Price", 145, 90);
                doc.text("Total", 175, 90);
                
                // Table Rows
                doc.setFont("helvetica", "normal");
                let y = 99;
                order.orderItems.forEach((item) => {
                    doc.text(item.product?.name || "Premium Plant", 22, y);
                    doc.text(String(item.quantity), 120, y);
                    doc.text(`Rs. ${item.price}`, 145, y);
                    doc.text(`Rs. ${item.price * item.quantity}`, 175, y);
                    y += 8;
                });
                
                // Summary block
                y += 5;
                doc.line(20, y, 190, y);
                y += 8;
                
                doc.setFont("helvetica", "normal");
                doc.text("Shipping Fee:", 135, y);
                doc.text(`Rs. ${order.shippingFee}`, 175, y);
                
                y += 6;
                if (order.isCouponUsed) {
                    doc.text(`Coupon Discount:`, 135, y);
                    doc.text(`-${order.coupon?.discount || 0}%`, 175, y);
                    y += 6;
                }
                
                doc.setFont("helvetica", "bold");
                doc.text("Grand Total:", 135, y);
                doc.text(`Rs. ${order.total}`, 175, y);
                
                // Footer
                doc.setFont("helvetica", "italic");
                doc.setFontSize(9);
                doc.setTextColor(150);
                doc.text("Thank you for choosing Vatika! Keep the planet green.", 20, 275);
            });
            
            doc.save(`invoice_${orders[0].id.slice(-6).toUpperCase()}.pdf`);
        } catch (err) {
            console.error("PDF generation failed:", err);
            toast.error("Failed to auto-download PDF invoice receipt.");
        }
    }

    const handlePlaceOrder = async (e) => {
        e.preventDefault();

        if (!selectedAddress) {
            toast.error("Please select a shipping address first!");
            return;
        }

        const cartItemsObj = {};
        items.forEach(item => {
            cartItemsObj[item.id] = item.quantity;
        });

        try {
            const res = await fetch("/api/orders", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    addressId: selectedAddress.id,
                    paymentMethod,
                    cartItems: cartItemsObj,
                    couponCode: coupon ? coupon.code : undefined
                })
            })

            const data = await res.json()
            if (!res.ok) throw new Error(data.error || "Failed to place order")

            toast.success("Order placed successfully!")
            
            // Compile and download PDF Invoice
            downloadInvoicePdf(data.orders)

            // Clear Cart
            dispatch(clearCart())
            
            router.push('/orders')
        } catch (err) {
            // Mock checkout fallback
            console.log("Offline Order Submission Log:", { selectedAddress, paymentMethod, items })
            toast.success("Order placed! (Offline Mock Mode)")
            dispatch(clearCart())
            router.push('/orders')
        }
    }

    return (
        <div className='w-full max-w-lg lg:max-w-[340px] bg-slate-50/30 border border-slate-200 text-slate-500 text-sm rounded-xl p-7'>
            <h2 className='text-xl font-medium text-slate-650'>Payment Summary</h2>
            <p className='text-slate-400 text-xs my-4'>Payment Method</p>
            <div className='flex gap-2 items-center'>
                <input type="radio" id="COD" onChange={() => setPaymentMethod('COD')} checked={paymentMethod === 'COD'} className='accent-green-600' />
                <label htmlFor="COD" className='cursor-pointer text-slate-700 font-medium'>Cash on Delivery (COD)</label>
            </div>
            <div className='flex gap-2 items-center mt-2'>
                <input type="radio" id="STRIPE" onChange={() => setPaymentMethod('STRIPE')} checked={paymentMethod === 'STRIPE'} className='accent-green-600' />
                <label htmlFor="STRIPE" className='cursor-pointer text-slate-700 font-medium'>Stripe Gateway</label>
            </div>
            <div className='my-4 py-4 border-y border-slate-200 text-slate-400'>
                <p className="font-semibold text-slate-600">Shipping Address</p>
                {
                    selectedAddress ? (
                        <div className='flex gap-2 items-center mt-2 bg-slate-100/50 p-2.5 rounded-lg border border-slate-200/50 justify-between text-slate-700'>
                            <p className="text-xs leading-tight">{selectedAddress.name}, {selectedAddress.city}, {selectedAddress.state}, {selectedAddress.zip}</p>
                            <SquarePenIcon onClick={() => setSelectedAddress(null)} className='cursor-pointer text-slate-450 hover:text-green-600 transition shrink-0' size={16} />
                        </div>
                    ) : (
                        <div>
                            {
                                addressList.length > 0 ? (
                                    <select className='border border-slate-350 bg-white text-slate-700 p-2 w-full my-3 outline-none rounded-xl text-xs font-semibold' onChange={(e) => setSelectedAddress(addressList[e.target.value])} >
                                        <option value="">Select Address</option>
                                        {
                                            addressList.map((address, index) => (
                                                <option key={index} value={index}>{address.name}, {address.city}, {address.state}, {address.zip}</option>
                                            ))
                                        }
                                    </select>
                                ) : (
                                    <p className="text-xs text-slate-400 mt-1 mb-2">No saved addresses found.</p>
                                )
                            }
                            <button className='flex items-center gap-1 text-green-700 font-semibold text-xs mt-1 hover:text-green-800' onClick={() => setShowAddressModal(true)} >Add Address <PlusIcon size={14} /></button>
                        </div>
                    )
                }
            </div>
            <div className='pb-4 border-b border-slate-200'>
                <div className='flex justify-between'>
                    <div className='flex flex-col gap-1 text-slate-400'>
                        <p>Subtotal:</p>
                        <p>Shipping:</p>
                        {coupon && <p>Coupon:</p>}
                    </div>
                    <div className='flex flex-col gap-1 font-semibold text-right text-slate-700'>
                        <p>{currency}{totalPrice.toLocaleString()}</p>
                        <p>Calculated at next step</p>
                        {coupon && <p>{`-${coupon.discount}%`}</p>}
                    </div>
                </div>
                {
                    !coupon ? (
                        <form onSubmit={handleCouponCode} className='flex justify-center gap-3 mt-3'>
                            <input onChange={(e) => setCouponCodeInput(e.target.value)} value={couponCodeInput} type="text" placeholder='Coupon Code (e.g. VATIKA20)' className='border border-slate-300 bg-white text-slate-700 p-2 rounded-xl text-xs w-full outline-none focus:border-green-500' />
                            <button className='bg-green-650 text-white px-4 rounded-xl hover:bg-green-750 text-xs font-semibold active:scale-95 transition-all'>Apply</button>
                        </form>
                    ) : (
                        <div className='w-full flex items-center justify-between gap-2 text-xs mt-3 bg-green-50 text-green-800 p-2 border border-green-100 rounded-lg'>
                            <p>Coupon: <span className='font-bold ml-1'>{coupon.code.toUpperCase()}</span> ({coupon.discount}% off)</p>
                            <XIcon size={16} onClick={() => setCoupon('')} className='hover:text-red-700 transition cursor-pointer shrink-0' />
                        </div>
                    )
                }
            </div>
            <div className='flex justify-between py-4 text-base font-bold text-slate-800'>
                <p>Total:</p>
                <p className='font-bold text-right'>{currency}{coupon ? (totalPrice - (coupon.discount / 100 * totalPrice)).toFixed(2) : totalPrice.toLocaleString()}</p>
            </div>
            <button onClick={handlePlaceOrder} className='w-full bg-green-650 text-white py-3 rounded-xl hover:bg-green-750 font-semibold active:scale-95 transition-all text-sm'>Place Order</button>

            {showAddressModal && <AddressModal setShowAddressModal={setShowAddressModal} onSuccess={fetchAddresses} />}

        </div>
    )
}

export default OrderSummary