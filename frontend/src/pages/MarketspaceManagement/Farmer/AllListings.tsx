// frontend/src/pages/AllListings/AllListings.tsx
import React, { useEffect, useState } from "react";
import { Search, Filter, MapPin, Star, TrendingUp, Package, Loader2 } from "lucide-react";
import ListingCard from "../../../components/ListingCard";
import { getAllListings } from "../../../api/listingApi";

interface Listing {
    _id: string;
    title: string;
    price: number;
    farmLocation: string;
    rating?: number;
    description?: string;
    quantity?: number;
    yield?: number;
    certification?: string[];
    images: {
        farm: string[];
        products: string[];
        certifications: string[];
        map?: string;
    };
    UserID?: string;
}

const AllListings: React.FC = () => {
    const [listings, setListings] = useState<Listing[]>([]);
    const [filteredListings, setFilteredListings] = useState<Listing[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedFilter, setSelectedFilter] = useState<"all" | "organic" | "high-rated">("all");
    const [sortBy, setSortBy] = useState<"recent" | "price-low" | "price-high" | "rating">("recent");

    useEffect(() => {
        const fetchListings = async () => {
            try {
                const res = await getAllListings();
                setListings(res.data);
                setFilteredListings(res.data);
            } catch (err) {
                console.error("Failed to fetch listings:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchListings();
    }, []);

    // Filter and sort listings
    useEffect(() => {
        let result = [...listings];

        // Search filter
        if (searchTerm) {
            result = result.filter((listing) =>
                listing.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                listing.farmLocation.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        // Category filter
        if (selectedFilter === "organic") {
            result = result.filter((listing) =>
                listing.certification?.some((cert) =>
                    cert.toLowerCase().includes("organic")
                )
            );
        } else if (selectedFilter === "high-rated") {
            result = result.filter((listing) => (listing.rating || 0) >= 4.5);
        }

        // Sorting
        switch (sortBy) {
            case "price-low":
                result.sort((a, b) => a.price - b.price);
                break;
            case "price-high":
                result.sort((a, b) => b.price - a.price);
                break;
            case "rating":
                result.sort((a, b) => (b.rating || 0) - (a.rating || 0));
                break;
            default:
                // Keep original order (most recent)
                break;
        }

        setFilteredListings(result);
    }, [searchTerm, selectedFilter, sortBy, listings]);

    return (
        <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
            {/* Hero Section */}
            <div className="relative overflow-hidden bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 text-white">
                <div className="absolute inset-0 bg-black/10"></div>
                <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48cGF0aCBkPSJNMzYgMzRjMC0yLjIxLTEuNzktNC00LTRzLTQgMS43OS00IDQgMS43OSA0IDQgNCA0LTEuNzkgNC00em0wLTEwYzAtMi4yMS0xLjc5LTQtNC00cy00IDEuNzktNCA0IDEuNzkgNCA0IDQgNC0xLjc5IDQtNHoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-20"></div>

                <div className="relative max-w-7xl mx-auto px-6 py-16">
                    <div className="text-center space-y-4">
                        <h1 className="text-5xl md:text-6xl font-bold tracking-tight">
                            Marketplace
                        </h1>
                        <p className="text-xl md:text-2xl text-emerald-100 max-w-2xl mx-auto">
                            Discover premium agricultural products from certified farms
                        </p>

                        {/* Search Bar */}
                        <div className="max-w-3xl mx-auto pt-8">
                            <div className="relative">
                                <Search className="absolute left-5 top-1/2 transform -translate-y-1/2 text-gray-400 w-6 h-6" />
                                <input
                                    type="text"
                                    placeholder="Search for products, farms, or locations..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full pl-16 pr-6 py-5 rounded-2xl text-gray-800 text-lg shadow-2xl focus:outline-none focus:ring-4 focus:ring-white/50 transition-all"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Filters Section */}
            <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-gray-200 shadow-sm">
                <div className="max-w-7xl mx-auto px-6 py-6">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        {/* Category Filters */}
                        <div className="flex flex-wrap items-center gap-3">
                            <Filter className="w-5 h-5 text-gray-600" />
                            <button
                                onClick={() => setSelectedFilter("all")}
                                className={`px-5 py-2.5 rounded-full font-semibold transition-all ${selectedFilter === "all"
                                        ? "bg-emerald-600 text-white shadow-lg scale-105"
                                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                                    }`}
                            >
                                All Products
                            </button>
                            <button
                                onClick={() => setSelectedFilter("organic")}
                                className={`px-5 py-2.5 rounded-full font-semibold transition-all ${selectedFilter === "organic"
                                        ? "bg-emerald-600 text-white shadow-lg scale-105"
                                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                                    }`}
                            >
                                🌿 Organic
                            </button>
                            <button
                                onClick={() => setSelectedFilter("high-rated")}
                                className={`px-5 py-2.5 rounded-full font-semibold transition-all ${selectedFilter === "high-rated"
                                        ? "bg-emerald-600 text-white shadow-lg scale-105"
                                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                                    }`}
                            >
                                ⭐ Top Rated
                            </button>
                        </div>

                        {/* Sort Dropdown */}
                        <div className="flex items-center gap-3">
                            <TrendingUp className="w-5 h-5 text-gray-600" />
                            <select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value as any)}
                                className="px-5 py-2.5 rounded-full bg-gray-100 text-gray-700 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer hover:bg-gray-200 transition-all"
                            >
                                <option value="recent">Most Recent</option>
                                <option value="price-low">Price: Low to High</option>
                                <option value="price-high">Price: High to Low</option>
                                <option value="rating">Highest Rated</option>
                            </select>
                        </div>
                    </div>
                </div>
            </div>

            {/* Stats Bar */}
            <div className="max-w-7xl mx-auto px-6 py-6">
                <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 shadow-sm">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="flex items-center gap-4">
                            <div className="bg-emerald-100 p-3 rounded-xl">
                                <Package className="w-6 h-6 text-emerald-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-gray-800">{filteredListings.length}</p>
                                <p className="text-gray-600 text-sm">Available Listings</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="bg-blue-100 p-3 rounded-xl">
                                <MapPin className="w-6 h-6 text-blue-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-gray-800">
                                    {new Set(filteredListings.map(l => l.farmLocation)).size}
                                </p>
                                <p className="text-gray-600 text-sm">Farm Locations</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="bg-amber-100 p-3 rounded-xl">
                                <Star className="w-6 h-6 text-amber-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-gray-800">
                                    {filteredListings.filter(l => (l.rating || 0) >= 4.5).length}
                                </p>
                                <p className="text-gray-600 text-sm">Premium Quality</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Listings Grid */}
            <div className="max-w-7xl mx-auto px-6 pb-20">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-32">
                        <Loader2 className="w-16 h-16 text-emerald-600 animate-spin mb-4" />
                        <p className="text-gray-600 text-lg font-medium">Loading marketplace...</p>
                    </div>
                ) : filteredListings.length === 0 ? (
                    <div className="text-center py-32">
                        <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-16 shadow-sm max-w-2xl mx-auto">
                            <Package className="w-24 h-24 text-gray-300 mx-auto mb-6" />
                            <h3 className="text-3xl font-bold text-gray-800 mb-4">No listings found</h3>
                            <p className="text-gray-600 text-lg mb-8">
                                {searchTerm
                                    ? `No results for "${searchTerm}". Try adjusting your search.`
                                    : "No listings match your current filters."}
                            </p>
                            <button
                                onClick={() => {
                                    setSearchTerm("");
                                    setSelectedFilter("all");
                                }}
                                className="px-8 py-3 bg-emerald-600 text-white rounded-full font-semibold hover:bg-emerald-700 transition-all shadow-lg hover:shadow-xl"
                            >
                                Clear Filters
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {filteredListings.map((listing) => (
                            <ListingCard
                                key={listing._id}
                                id={listing._id}
                                title={listing.title}
                                price={listing.price}
                                farmLocation={listing.farmLocation}
                                rating={listing.rating}
                                images={listing.images}
                                certification={listing.certification}
                                fullListing={listing}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default AllListings;