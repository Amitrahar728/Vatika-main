'use client'
import { useState, useEffect } from "react";
import { User, MapPin, Heart, Plus, Trash2, Calendar, Phone, Mail, Award } from "lucide-react";
import toast from "react-hot-toast";
import Image from "next/image";
import ProductCard from "@/components/ProductCard";

export default function ProfilePage() {
  const [activeTab, setActiveTab] = useState("profile");
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [wishlist, setWishlist] = useState([]);

  // Address form states
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [addressName, setAddressName] = useState("");
  const [addressEmail, setAddressEmail] = useState("");
  const [addressStreet, setAddressStreet] = useState("");
  const [addressCity, setAddressCity] = useState("");
  const [addressState, setAddressState] = useState("");
  const [addressZip, setAddressZip] = useState("");
  const [addressCountry, setAddressCountry] = useState("India");
  const [addressPhone, setAddressPhone] = useState("");

  const fetchProfile = async () => {
    try {
      const res = await fetch("/api/auth/me");
      const data = await res.json();
      if (data.success) {
        setUser(data.user);
        // Load wishlist products
        if (data.user.wishlist) {
          setWishlist(data.user.wishlist.map((w) => w.product));
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: addressName,
          email: addressEmail,
          street: addressStreet,
          city: addressCity,
          state: addressState,
          zip: addressZip,
          country: addressCountry,
          phone: addressPhone,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to add address");

      toast.success("Shipping address saved!");
      setShowAddressModal(false);
      
      // Reset form
      setAddressName("");
      setAddressEmail("");
      setAddressStreet("");
      setAddressCity("");
      setAddressState("");
      setAddressZip("");
      setAddressPhone("");

      fetchProfile();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDeleteAddress = async (addressId) => {
    try {
      const res = await fetch(`/api/addresses/${addressId}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete address");

      toast.success("Address removed");
      fetchProfile();
    } catch (err) {
      toast.error(err.message);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  if (loading) {
    return <div className="text-center py-24 text-slate-500 font-medium">Loading your profile...</div>;
  }

  if (!user) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center text-slate-500">
        <p className="text-xl font-semibold">Please sign in to view your profile</p>
        <a href="/login" className="mt-4 px-6 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-full transition font-semibold text-sm">Sign In</a>
      </div>
    );
  }

  return (
    <div className="min-h-screen mx-6 text-slate-700 py-10">
      <div className="max-w-5xl mx-auto flex flex-col md:flex-row gap-8 items-start">
        
        {/* Sidebar Nav */}
        <aside className="w-full md:w-64 bg-slate-50 border border-slate-200/60 rounded-2xl p-5 space-y-2 shrink-0">
          <div className="flex items-center gap-3 pb-4 mb-3 border-b border-slate-200">
            <div className="size-12 bg-green-100 text-green-700 flex items-center justify-center rounded-full font-bold text-lg">
              {user.name.charAt(0)}
            </div>
            <div>
              <p className="font-semibold text-slate-800 leading-tight">{user.name}</p>
              <span className="text-xs text-slate-400 font-medium capitalize">{user.role.toLowerCase()}</span>
            </div>
          </div>
          <button
            onClick={() => setActiveTab("profile")}
            className={`w-full flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm transition font-medium ${activeTab === "profile" ? "bg-green-600 text-white" : "text-slate-600 hover:bg-slate-100"}`}
          >
            <User size={16} /> My Account
          </button>
          <button
            onClick={() => setActiveTab("addresses")}
            className={`w-full flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm transition font-medium ${activeTab === "addresses" ? "bg-green-600 text-white" : "text-slate-600 hover:bg-slate-100"}`}
          >
            <MapPin size={16} /> Saved Addresses
          </button>
          <button
            onClick={() => setActiveTab("wishlist")}
            className={`w-full flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm transition font-medium ${activeTab === "wishlist" ? "bg-green-600 text-white" : "text-slate-600 hover:bg-slate-100"}`}
          >
            <Heart size={16} /> Wishlist ({wishlist.length})
          </button>
        </aside>

        {/* Content Box */}
        <main className="flex-1 bg-white p-6 md:p-8 rounded-2xl border border-slate-150 shadow-xs min-h-[50vh]">
          
          {/* Tab 1: Account Settings */}
          {activeTab === "profile" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-800">Account Details</h2>
                <p className="text-sm text-slate-500">Manage your profile information and mobile verification</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4">
                <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <Mail className="text-green-600" size={20} />
                  <div>
                    <span className="text-xs text-slate-400 block font-medium">Email Address</span>
                    <span className="text-sm font-semibold text-slate-700">{user.email}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <Phone className="text-green-600" size={20} />
                  <div>
                    <span className="text-xs text-slate-400 block font-medium">Mobile Contact</span>
                    <span className="text-sm font-semibold text-slate-700">{user.mobile || "Not specified"}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <Calendar className="text-green-600" size={20} />
                  <div>
                    <span className="text-xs text-slate-400 block font-medium">Date of Birth</span>
                    <span className="text-sm font-semibold text-slate-700">{user.dob ? new Date(user.dob).toDateString() : "Not specified"}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <Award className="text-green-600" size={20} />
                  <div>
                    <span className="text-xs text-slate-400 block font-medium">Verified Status</span>
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-bold inline-block mt-0.5">Verified</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: Addresses */}
          {activeTab === "addresses" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-2xl font-bold text-slate-800">Saved Addresses</h2>
                  <p className="text-sm text-slate-500">Manage multiple saved shipping locations for fast checkout</p>
                </div>
                <button
                  onClick={() => setShowAddressModal(true)}
                  className="flex items-center gap-1 bg-green-650 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition"
                >
                  <Plus size={16} /> Add Address
                </button>
              </div>

              {user.Address && user.Address.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
                  {user.Address.map((addr) => (
                    <div key={addr.id} className="relative p-5 border border-slate-200 rounded-xl bg-slate-50/30 hover:border-green-300 transition">
                      <button
                        onClick={() => handleDeleteAddress(addr.id)}
                        className="absolute top-4 right-4 text-red-500 hover:bg-red-50 p-2 rounded-full transition"
                      >
                        <Trash2 size={16} />
                      </button>
                      <p className="font-semibold text-slate-800 text-sm mb-1">{addr.name}</p>
                      <p className="text-xs text-slate-500 mb-1">{addr.phone}</p>
                      <p className="text-xs text-slate-500 mb-2 leading-relaxed">
                        {addr.street}, {addr.city}, {addr.state} - {addr.zip}, {addr.country}
                      </p>
                      <span className="text-[10px] text-green-700 font-bold bg-green-50 px-2.5 py-0.5 rounded-full">PINCODE: {addr.zip}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 bg-slate-50 rounded-xl border border-slate-200/60 p-6 text-slate-500 text-sm">
                  No saved addresses found. Add an address to simplify your checkout.
                </div>
              )}
            </div>
          )}

          {/* Tab 3: Wishlist */}
          {activeTab === "wishlist" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-800">My Wishlist</h2>
                <p className="text-sm text-slate-500">Your favorite botanical items bookmarked</p>
              </div>

              {wishlist.length > 0 ? (
                <div className="grid grid-cols-2 gap-6 pt-4">
                  {wishlist.map((product) => (
                    <div key={product.id} className="relative group">
                      <ProductCard product={product} />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 bg-slate-50 rounded-xl border border-slate-200/60 p-6 text-slate-500 text-sm">
                  Your wishlist is empty. Browse the shop to bookmark your favorites!
                </div>
              )}
            </div>
          )}

        </main>
      </div>

      {/* Add Address Modal */}
      {showAddressModal && (
        <div className="fixed inset-0 bg-black/55 backdrop-blur-xs flex items-center justify-center p-6 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 relative shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold text-slate-800 mb-4">Add Shipping Address</h3>
            
            <form onSubmit={handleAddAddress} className="space-y-3.5 text-xs text-slate-650">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Amit Patel"
                  value={addressName}
                  onChange={(e) => setAddressName(e.target.value)}
                  className="w-full p-2.5 outline-none border border-slate-200 focus:border-green-500 rounded-lg text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Email</label>
                  <input
                    type="email"
                    required
                    placeholder="name@example.com"
                    value={addressEmail}
                    onChange={(e) => setAddressEmail(e.target.value)}
                    className="w-full p-2.5 outline-none border border-slate-200 focus:border-green-500 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Phone</label>
                  <input
                    type="tel"
                    required
                    placeholder="Mobile number"
                    value={addressPhone}
                    onChange={(e) => setAddressPhone(e.target.value)}
                    className="w-full p-2.5 outline-none border border-slate-200 focus:border-green-500 rounded-lg text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Street Address</label>
                <input
                  type="text"
                  required
                  placeholder="Flat No, Apartment, Street details"
                  value={addressStreet}
                  onChange={(e) => setAddressStreet(e.target.value)}
                  className="w-full p-2.5 outline-none border border-slate-200 focus:border-green-500 rounded-lg text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">City</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Pune"
                    value={addressCity}
                    onChange={(e) => setAddressCity(e.target.value)}
                    className="w-full p-2.5 outline-none border border-slate-200 focus:border-green-500 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">State</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Maharashtra"
                    value={addressState}
                    onChange={(e) => setAddressState(e.target.value)}
                    className="w-full p-2.5 outline-none border border-slate-200 focus:border-green-500 rounded-lg text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Pincode</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 411001"
                    value={addressZip}
                    onChange={(e) => setAddressZip(e.target.value)}
                    className="w-full p-2.5 outline-none border border-slate-200 focus:border-green-500 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Country</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. India"
                    value={addressCountry}
                    onChange={(e) => setAddressCountry(e.target.value)}
                    className="w-full p-2.5 outline-none border border-slate-200 focus:border-green-500 rounded-lg text-sm"
                  />
                </div>
              </div>

              <div className="flex gap-3 justify-end pt-4 border-t border-slate-100 mt-4">
                <button
                  type="button"
                  onClick={() => setShowAddressModal(false)}
                  className="px-4 py-2 border border-slate-200 rounded-lg hover:bg-slate-50 transition text-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition text-sm font-semibold"
                >
                  Save Address
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
