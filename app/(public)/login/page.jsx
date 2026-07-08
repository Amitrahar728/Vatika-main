'use client'
import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/";

  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);

  // Form states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [role, setRole] = useState("CLIENT"); // CLIENT or OWNER

  // Store profile fields (for nursery owner registration)
  const [nurseryName, setNurseryName] = useState("");
  const [nurseryAddress, setNurseryAddress] = useState("");
  const [registerPincode, setRegisterPincode] = useState("");

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        // Sign In logic
        const response = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || "Login failed");
        }

        toast.success("Welcome back to Vatika!");
        
        // Refresh page & redirect
        router.refresh();
        if (data.user.role === "ADMIN") {
          router.push("/admin");
        } else if (data.user.role === "OWNER") {
          router.push("/store");
        } else {
          router.push(redirect);
        }
      } else {
        // Sign Up logic
        const payload = {
          name,
          email,
          password,
          mobile,
          role,
          nurseryName: role === "OWNER" ? nurseryName : undefined,
          nurseryAddress: role === "OWNER" ? nurseryAddress : undefined,
          registerPincode: role === "OWNER" ? registerPincode : undefined,
        };

        const response = await fetch("/api/auth/signup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || "Signup failed");
        }

        toast.success(
          role === "OWNER"
            ? "Registration successful! Admin review is pending for your nursery."
            : "Signup successful! You can now log in."
        );
        setIsLogin(true);
      }
    } catch (err) {
      toast.error(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center py-12 px-6">
      <div className="bg-white p-8 sm:p-10 rounded-2xl shadow-xl border border-slate-100 max-w-md w-full transition duration-300">
        
        {/* Title */}
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-slate-800">
            {isLogin ? "Welcome to " : "Join "}
            <span className="text-green-600">Vatika</span>
          </h2>
          <p className="text-sm text-slate-500 mt-2">
            {isLogin ? "Sign in to manage your garden" : "Register to start buying or selling plants"}
          </p>
        </div>

        {/* Tab switcher */}
        <div className="flex bg-slate-100 p-1 rounded-lg mb-6">
          <button
            onClick={() => { setIsLogin(true); setError(""); }}
            className={`flex-1 py-2 text-sm font-medium rounded-md transition ${isLogin ? "bg-white text-green-700 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
          >
            Sign In
          </button>
          <button
            onClick={() => { setIsLogin(false); setError(""); }}
            className={`flex-1 py-2 text-sm font-medium rounded-md transition ${!isLogin ? "bg-white text-green-700 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
          >
            Register
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleAuth} className="space-y-4 text-sm text-slate-600">
          
          {!isLogin && (
            <>
              <div>
                <label className="block font-medium mb-1.5 text-slate-700">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="Enter your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-2.5 outline-none border border-slate-200 focus:border-green-500 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-medium mb-1.5 text-slate-700">Mobile Number</label>
                <input
                  type="tel"
                  placeholder="e.g. +91 98765 43210"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  className="w-full p-2.5 outline-none border border-slate-200 focus:border-green-500 rounded-lg"
                />
              </div>
              
              <div>
                <label className="block font-medium mb-1.5 text-slate-700">I want to register as a:</label>
                <div className="flex gap-4 mt-1">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="role"
                      value="CLIENT"
                      checked={role === "CLIENT"}
                      onChange={() => setRole("CLIENT")}
                      className="accent-green-600"
                    />
                    Customer
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="role"
                      value="OWNER"
                      checked={role === "OWNER"}
                      onChange={() => setRole("OWNER")}
                      className="accent-green-600"
                    />
                    Nursery Owner
                  </label>
                </div>
              </div>

              {role === "OWNER" && (
                <div className="bg-green-50/50 p-4 border border-green-100 rounded-lg space-y-3">
                  <p className="text-xs font-semibold text-green-800 uppercase tracking-wider">Nursery Profile Details</p>
                  <div>
                    <label className="block text-xs font-medium mb-1 text-slate-700">Nursery Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Green Meadows Nursery"
                      value={nurseryName}
                      onChange={(e) => setNurseryName(e.target.value)}
                      className="w-full p-2 text-xs outline-none border border-slate-200 focus:border-green-500 rounded"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1 text-slate-700">Operating Address</label>
                    <input
                      type="text"
                      required
                      placeholder="Nursery operating location"
                      value={nurseryAddress}
                      onChange={(e) => setNurseryAddress(e.target.value)}
                      className="w-full p-2 text-xs outline-none border border-slate-200 focus:border-green-500 rounded"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1 text-slate-700">Registration Pincode</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 110001"
                      value={registerPincode}
                      onChange={(e) => setRegisterPincode(e.target.value)}
                      className="w-full p-2 text-xs outline-none border border-slate-200 focus:border-green-500 rounded"
                    />
                  </div>
                </div>
              )}
            </>
          )}

          <div>
            <label className="block font-medium mb-1.5 text-slate-700">Email Address</label>
            <input
              type="email"
              required
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-2.5 outline-none border border-slate-200 focus:border-green-500 rounded-lg"
            />
          </div>

          <div>
            <label className="block font-medium mb-1.5 text-slate-700">Password</label>
            <input
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-2.5 outline-none border border-slate-200 focus:border-green-500 rounded-lg"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-600 text-white font-medium py-3 rounded-lg hover:bg-green-700 active:scale-98 transition duration-200 mt-2 disabled:opacity-50"
          >
            {loading ? "Processing..." : isLogin ? "Sign In" : "Register"}
          </button>
        </form>

      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh] flex items-center justify-center text-slate-500 font-medium">Loading login panel...</div>}>
      <LoginForm />
    </Suspense>
  );
}

// Small mock helper to clear compiler linting if any state relies on error state
let setError = (msg) => {};
