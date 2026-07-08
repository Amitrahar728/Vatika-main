'use client'
import { Suspense, useState, useEffect } from "react";
import { MoveLeftIcon, SlidersHorizontal, Star, Search, Tag, X } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSelector } from "react-redux";
import ProductCard from "@/components/ProductCard";

function ShopContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // Query params
  const initialSearch = searchParams.get("search") || "";
  const initialCategory = searchParams.get("category") || "ALL";
  const initialSort = searchParams.get("sort") || "latest";

  const products = useSelector((state) => state.product.list);

  // States
  const [search, setSearch] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [priceRange, setPriceRange] = useState(2000); // max price bound
  const [minRating, setMinRating] = useState(0);
  const [sort, setSort] = useState(initialSort);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  useEffect(() => {
    setSearch(searchParams.get("search") || "");
    setSelectedCategory(searchParams.get("category") || "ALL");
    setSort(searchParams.get("sort") || "latest");
  }, [searchParams]);

  // Filtering
  const filteredProducts = products.filter((product) => {
    // Search filter
    const matchesSearch =
      product.name.toLowerCase().includes(search.toLowerCase()) ||
      product.description.toLowerCase().includes(search.toLowerCase());

    // Category filter
    const matchesCategory =
      selectedCategory === "ALL" ||
      product.category.toUpperCase() === selectedCategory.toUpperCase();

    // Price filter
    const matchesPrice = product.price <= priceRange;

    // Rating filter
    const avgRating =
      product.rating && product.rating.length > 0
        ? product.rating.reduce((acc, r) => acc + r.rating, 0) / product.rating.length
        : 0;
    const matchesRating = minRating === 0 || avgRating >= minRating;

    return matchesSearch && matchesCategory && matchesPrice && matchesRating;
  });

  // Sorting
  const sortedProducts = [...filteredProducts];
  if (sort === "price-asc") {
    sortedProducts.sort((a, b) => a.price - b.price);
  } else if (sort === "price-desc") {
    sortedProducts.sort((a, b) => b.price - a.price);
  } else if (sort === "discount") {
    const getDisc = (p) => ((p.mrp - p.price) / p.mrp) * 100;
    sortedProducts.sort((a, b) => getDisc(b) - getDisc(a));
  } else {
    // latest
    sortedProducts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  const handleReset = () => {
    setSearch("");
    setSelectedCategory("ALL");
    setPriceRange(2000);
    setMinRating(0);
    setSort("latest");
    router.push("/shop");
  };

  const categoriesList = ["ALL", "PLANTS", "SEEDS", "SAPPLINGS", "ACCESSORIES", "EQUIPMENTS"];

  return (
    <div className="min-h-screen mx-6 text-slate-800 py-6">
      <div className="max-w-7xl mx-auto">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5 mb-6">
          <div>
            <h1 className="text-3xl font-semibold text-slate-800 flex items-center gap-2">
              Browse <span className="text-green-600 font-bold">Vatika</span> Marketplace
            </h1>
            <p className="text-slate-500 text-sm mt-1">Showing {sortedProducts.length} of {products.length} products</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowMobileFilters(true)}
              className="lg:hidden flex items-center gap-1.5 px-4 py-2 border border-slate-200 rounded-full hover:bg-slate-50 transition text-sm font-medium"
            >
              <SlidersHorizontal size={16} /> Filters
            </button>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="border border-slate-200 px-4 py-2.5 rounded-full outline-none text-sm bg-white font-medium text-slate-650"
            >
              <option value="latest">Latest Arrivals</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="discount">Biggest Discounts</option>
            </select>
          </div>
        </div>

        <div className="flex gap-8 items-start">
          
          {/* Filters Side Panel - Desktop */}
          <aside className="hidden lg:block w-64 bg-slate-50/50 p-6 rounded-2xl border border-slate-200/60 shrink-0 space-y-6 sticky top-6">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-slate-800 text-base">Filters</h3>
              <button onClick={handleReset} className="text-xs text-green-600 hover:text-green-700 font-semibold">Reset All</button>
            </div>

            {/* Categories */}
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Category</p>
              <div className="space-y-1">
                {categoriesList.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`w-full text-left px-3 py-1.5 rounded-lg text-sm transition font-medium ${selectedCategory === cat ? "bg-green-600 text-white" : "text-slate-650 hover:bg-slate-100"}`}
                  >
                    {cat.charAt(0) + cat.slice(1).toLowerCase()}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Slider */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Max Price</p>
                <span className="text-sm font-bold text-slate-700">₹{priceRange}</span>
              </div>
              <input
                type="range"
                min="50"
                max="3000"
                step="50"
                value={priceRange}
                onChange={(e) => setPriceRange(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-green-600"
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-1 font-medium">
                <span>₹50</span>
                <span>₹3000</span>
              </div>
            </div>

            {/* Ratings Filter */}
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Min Rating</p>
              <div className="space-y-1.5">
                {[4, 3, 2, 0].map((star) => (
                  <button
                    key={star}
                    onClick={() => setMinRating(star)}
                    className={`w-full flex items-center gap-1.5 px-2 py-1 rounded text-sm transition font-medium ${minRating === star ? "bg-green-50 text-green-700 border border-green-200" : "text-slate-600 hover:bg-slate-100"}`}
                  >
                    {star === 0 ? (
                      <span>All Ratings</span>
                    ) : (
                      <>
                        <span className="flex items-center gap-0.5 text-amber-500"><Star size={14} fill="currentColor" /> {star}★ & above</span>
                      </>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* Product Grid Area */}
          <main className="flex-1">
            
            {/* Active search query display */}
            {search && (
              <div className="flex items-center gap-2 mb-4 bg-slate-50 border border-slate-150 px-4 py-2 rounded-xl text-sm max-w-fit">
                <span>Search results for: <strong className="text-slate-800">"{search}"</strong></span>
                <button onClick={() => setSearch("")} className="text-slate-400 hover:text-slate-600"><X size={16} /></button>
              </div>
            )}

            {sortedProducts.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6 xl:gap-8 mb-32">
                {sortedProducts.map((product) => (
                  <div key={product.id} className="animate-fadeIn">
                    <ProductCard product={product} />
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-[50vh] text-center p-6 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                <p className="text-lg font-semibold text-slate-500">No products match your filters</p>
                <p className="text-sm text-slate-400 mt-1">Try resetting the filters or modifying your search</p>
                <button onClick={handleReset} className="mt-4 px-6 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-full transition">Reset Filters</button>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Mobile Filters Modal */}
      {showMobileFilters && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex justify-end">
          <div className="w-80 max-w-full bg-white h-full p-6 overflow-y-auto flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
                <h3 className="font-semibold text-slate-800 text-lg">Filters</h3>
                <button onClick={() => setShowMobileFilters(false)} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
              </div>

              {/* Categories */}
              <div className="mb-6">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Category</p>
                <div className="grid grid-cols-2 gap-2">
                  {categoriesList.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`text-center py-2 rounded-lg text-xs transition font-medium ${selectedCategory === cat ? "bg-green-600 text-white" : "bg-slate-100 text-slate-655 hover:bg-slate-200"}`}
                    >
                      {cat.charAt(0) + cat.slice(1).toLowerCase()}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Slider */}
              <div className="mb-6">
                <div className="flex justify-between items-center mb-2">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Max Price</p>
                  <span className="text-sm font-bold text-slate-700">₹{priceRange}</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="3000"
                  step="50"
                  value={priceRange}
                  onChange={(e) => setPriceRange(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-green-600"
                />
              </div>

              {/* Ratings */}
              <div className="mb-6">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Min Rating</p>
                <div className="space-y-2">
                  {[4, 3, 2, 0].map((star) => (
                    <button
                      key={star}
                      onClick={() => setMinRating(star)}
                      className={`w-full flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm transition font-medium ${minRating === star ? "bg-green-50 text-green-700 border border-green-200" : "bg-slate-50 text-slate-600"}`}
                    >
                      {star === 0 ? "All Ratings" : `${star}★ & above`}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-6 border-t border-slate-100 pt-4">
              <button
                onClick={() => { handleReset(); setShowMobileFilters(false); }}
                className="flex-1 py-2.5 border border-slate-200 rounded-lg text-slate-500 hover:bg-slate-50 transition text-sm font-semibold"
              >
                Reset
              </button>
              <button
                onClick={() => setShowMobileFilters(false)}
                className="flex-1 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-lg transition text-sm font-semibold"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Shop() {
  return (
    <Suspense fallback={<div className="text-center py-20 text-slate-500">Loading Vatika Marketplace...</div>}>
      <ShopContent />
    </Suspense>
  );
}