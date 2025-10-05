import React, { useState, useEffect } from "react";
import AddListing from "./AddListing";
import EditListing from "./EditListing";
import DeleteListing from "./DeleteListing";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay } from "swiper/modules";
import "swiper/swiper-bundle.css";
import { getMyListings } from "../../../api/listingApi";

interface Listing {
    _id: string;
    title: string;
    description: string;
    price: number;
    quantity: number;
    farmLocation: string;
    yield?: number;
    rating?: number;
    certification?: string[];
    images?: {
        farm?: string[];
        products?: string[];
        certifications?: string[];
        map?: string;
    };
}

const MyListings: React.FC = () => {
    const [notification, setNotification] = useState<string | null>(null);
    const [listings, setListings] = useState<Listing[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [showAdd, setShowAdd] = useState(false);
    const [editListing, setEditListing] = useState<Listing | null>(null);
    const [deleteListing, setDeleteListing] = useState<Listing | null>(null);

    const fetchListings = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await getMyListings();
            setListings(data.data || []);
            setLoading(false);
        } catch (err: any) {
            console.error(err);
            setError(err.message || "Failed to fetch listings");
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchListings();
    }, []);

    const showNotification = (message: string) => {
        setNotification(message);
        setTimeout(() => setNotification(null), 3000);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6 md:p-10 font-inter">
            {/* Notification */}
            {notification && (
                <div className="fixed top-5 right-5 bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-4 rounded-xl shadow-2xl z-50 animate-slideInRight flex items-center gap-3 border border-green-400">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span className="font-medium">{notification}</span>
                </div>
            )}

            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                    <div>
                        <h1 className="text-4xl font-bold text-gray-800 mb-2">My Listings</h1>
                        <p className="text-gray-600">Manage your coconut products and inventory</p>
                    </div>
                    <button
                        className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-6 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-200 transform hover:-translate-y-0.5 flex items-center gap-2 whitespace-nowrap"
                        onClick={() => setShowAdd(true)}
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        Add New Listing
                    </button>
                </div>

                {/* Stats Bar */}
                {!loading && !error && listings.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-gray-600 text-sm font-medium mb-1">Total Listings</p>
                                    <p className="text-3xl font-bold text-gray-800">{listings.length}</p>
                                </div>
                                <div className="bg-green-100 p-3 rounded-xl">
                                    <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                                    </svg>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-gray-600 text-sm font-medium mb-1">Total Quantity</p>
                                    <p className="text-3xl font-bold text-gray-800">
                                        {listings.reduce((sum, l) => sum + l.quantity, 0)}
                                    </p>
                                </div>
                                <div className="bg-blue-100 p-3 rounded-xl">
                                    <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                                    </svg>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-gray-600 text-sm font-medium mb-1">Avg. Price</p>
                                    <p className="text-3xl font-bold text-gray-800">
                                        Rs. {Math.round(listings.reduce((sum, l) => sum + l.price, 0) / listings.length)}
                                    </p>
                                </div>
                                <div className="bg-yellow-100 p-3 rounded-xl">
                                    <svg className="w-8 h-8 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Loading State */}
                {loading && (
                    <div className="flex flex-col items-center justify-center py-20">
                        <div className="w-16 h-16 border-4 border-green-200 border-t-green-600 rounded-full animate-spin mb-4"></div>
                        <p className="text-gray-600 font-medium">Loading your listings...</p>
                    </div>
                )}

                {/* Error State */}
                {error && (
                    <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center">
                        <svg className="w-16 h-16 text-red-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <p className="text-red-600 font-semibold text-lg">{error}</p>
                        <button
                            onClick={fetchListings}
                            className="mt-4 bg-red-500 hover:bg-red-600 text-white px-6 py-2 rounded-lg font-medium transition-colors"
                        >
                            Try Again
                        </button>
                    </div>
                )}

                {/* Empty State */}
                {!loading && !error && listings.length === 0 && (
                    <div className="bg-white border-2 border-dashed border-gray-300 rounded-2xl p-20 text-center">
                        <div className="max-w-md mx-auto">
                            <svg className="w-32 h-32 text-gray-300 mx-auto mb-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                            </svg>
                            <h3 className="text-3xl font-bold text-gray-800 mb-3">No listings yet</h3>
                            <p className="text-gray-500 text-lg">Start by creating your first product listing</p>
                        </div>
                    </div>
                )}

                {/* Listings Grid */}
                {!loading && !error && listings.length > 0 && (
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {listings.map((listing) => {
                            const allImages = [
                                ...(listing.images?.farm || []),
                                ...(listing.images?.products || []),
                                ...(listing.images?.certifications || []),
                                ...(listing.images?.map ? [listing.images.map] : []),
                            ];
                            const certifications = listing.certification || [];

                            return (
                                <div
                                    key={listing._id}
                                    className="bg-white rounded-2xl shadow-md hover:shadow-2xl border border-gray-200 overflow-hidden flex flex-col transition-all duration-300 transform hover:-translate-y-2 group"
                                >
                                    {/* Image Carousel */}
                                    <div className="h-64 relative overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200">
                                        <Swiper
                                            modules={[Navigation, Pagination, Autoplay]}
                                            navigation
                                            pagination={{ clickable: true }}
                                            loop
                                            autoplay={false}
                                            className="h-full"
                                        >
                                            {allImages.length > 0 ? (
                                                allImages.map((imgUrl, idx) => (
                                                    <SwiperSlide key={idx}>
                                                        <img
                                                            src={imgUrl}
                                                            alt={`${listing.title} - ${idx}`}
                                                            className="w-full h-64 object-cover transition-transform duration-500 group-hover:scale-110"
                                                        />
                                                    </SwiperSlide>
                                                ))
                                            ) : (
                                                <SwiperSlide>
                                                    <div className="w-full h-64 flex flex-col items-center justify-center bg-gradient-to-br from-gray-200 to-gray-300 text-gray-500">
                                                        <svg className="w-16 h-16 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                        </svg>
                                                        <span className="font-medium">No Image</span>
                                                    </div>
                                                </SwiperSlide>
                                            )}
                                        </Swiper>

                                        {/* Stock Badge */}
                                        <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-sm px-3 py-1.5 rounded-full shadow-lg z-10">
                                            <span className="text-sm font-bold text-gray-800">Stock: {listing.quantity}</span>
                                        </div>
                                    </div>

                                    {/* Content */}
                                    <div className="p-6 flex flex-col gap-3 flex-grow">
                                        <h3 className="text-xl font-bold text-gray-800 line-clamp-1">{listing.title}</h3>
                                        <p className="text-gray-600 text-sm line-clamp-2">{listing.description}</p>

                                        {/* Price and Location */}
                                        <div className="flex items-center justify-between py-3 border-y border-gray-200">
                                            <div>
                                                <p className="text-xs text-gray-500 mb-1">Price</p>
                                                <p className="text-2xl font-bold text-green-600">Rs. {listing.price}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-xs text-gray-500 mb-1">Location</p>
                                                <p className="text-sm font-semibold text-gray-700 flex items-center gap-1">
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                                    </svg>
                                                    {listing.farmLocation}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Additional Info */}
                                        <div className="flex flex-wrap gap-2">
                                            {listing.yield !== undefined && (
                                                <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-medium">
                                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                                                    </svg>
                                                    Yield: {listing.yield}
                                                </span>
                                            )}
                                            {listing.rating !== undefined && (
                                                <span className="inline-flex items-center gap-1 px-3 py-1 bg-yellow-50 text-yellow-700 rounded-full text-xs font-medium">
                                                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                                                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                                    </svg>
                                                    {listing.rating}
                                                </span>
                                            )}
                                        </div>

                                        {certifications.length > 0 && (
                                            <div className="flex flex-wrap gap-1 mt-1">
                                                {certifications.map((cert, idx) => (
                                                    <span key={idx} className="px-2 py-1 bg-green-50 text-green-700 rounded text-xs font-medium">
                                                        {cert}
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex gap-3 p-4 bg-gray-50 border-t border-gray-200">
                                        <button
                                            className="flex-1 bg-gradient-to-r from-yellow-400 to-yellow-500 hover:from-yellow-500 hover:to-yellow-600 text-white px-4 py-2.5 rounded-xl font-semibold transition-all duration-200 transform hover:-translate-y-0.5 shadow-md hover:shadow-lg flex items-center justify-center gap-2"
                                            onClick={() => setEditListing(listing)}
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                            </svg>
                                            Edit
                                        </button>
                                        <button
                                            className="flex-1 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white px-4 py-2.5 rounded-xl font-semibold transition-all duration-200 transform hover:-translate-y-0.5 shadow-md hover:shadow-lg flex items-center justify-center gap-2"
                                            onClick={() => setDeleteListing(listing)}
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                            </svg>
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Modals */}
            {showAdd && (
                <AddListing
                    onClose={() => setShowAdd(false)}
                    onSuccess={() => {
                        fetchListings();
                        showNotification("Listing added successfully!");
                    }}
                />
            )}

            {editListing && (
                <EditListing
                    listing={{
                        ...editListing,
                        images: {
                            farm: editListing.images?.farm || [],
                            products: editListing.images?.products || [],
                            certifications: editListing.images?.certifications || [],
                            map: editListing.images?.map,
                        },
                        certification: editListing.certification || [],
                    }}
                    onClose={() => setEditListing(null)}
                    onSuccess={() => {
                        fetchListings();
                        showNotification("Listing updated successfully!");
                        setEditListing(null);
                    }}
                />
            )}

            {deleteListing && (
                <DeleteListing
                    listing={deleteListing}
                    onClose={() => setDeleteListing(null)}
                    onSuccess={() => {
                        setListings(listings.filter(l => l._id !== deleteListing._id));
                        showNotification("Listing deleted successfully!");
                        setDeleteListing(null);
                    }}
                />
            )}
        </div>
    );
};

export default MyListings;