import React, { useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay } from "swiper/modules";
import { MapPin, Star, Award, Package, TrendingUp, Edit2, Trash2, Eye } from "lucide-react";
import "swiper/swiper-bundle.css";

interface ListingCardProps {
    id: string;
    title: string;
    price: number;
    farmLocation: string;
    rating?: number;
    images: {
        farm: string[];
        products: string[];
        certifications: string[];
        map?: string;
    };
    certification?: string[];
    fullListing?: any;
    userId?: string;
    onDelete?: () => Promise<void>;
    onEdit?: () => void;
}

const ListingCard: React.FC<ListingCardProps> = ({
    id,
    title,
    price,
    farmLocation,
    rating,
    images,
    certification,
    fullListing,
    onDelete,
    onEdit,
}) => {
    const swiperRef = useRef<any>(null);
    const navigate = useNavigate();
    const location = useLocation();
    const [isHovered, setIsHovered] = useState(false);
    const [imageError, setImageError] = useState(false);

    const allImages = [
        ...images.farm,
        ...images.products,
        ...images.certifications,
        ...(images.map ? [images.map] : []),
    ].filter(Boolean); // Remove any undefined/null values

    const isMyListings = location.pathname.includes("my-listings");

    // Get quantity from fullListing if available
    const quantity = fullListing?.quantity;
    const listingUserId = fullListing?.UserID;

    return (
        <div
            className="group relative rounded-3xl overflow-hidden bg-white shadow-lg hover:shadow-2xl border border-gray-100 cursor-pointer transition-all duration-500 hover:-translate-y-2 flex flex-col h-full"
            onClick={() =>
                navigate(`/listing/${id}`, {
                    state: {
                        listingData:
                            fullListing || { id, title, price, farmLocation, rating, images, UserID: listingUserId },
                    },
                })
            }
            onMouseEnter={() => {
                setIsHovered(true);
                swiperRef.current?.autoplay.start();
            }}
            onMouseLeave={() => {
                setIsHovered(false);
                swiperRef.current?.autoplay.stop();
            }}
        >
            {/* Premium Badge - Top Left */}
            {rating && rating >= 4.8 && (
                <div className="absolute top-4 left-4 z-20 bg-gradient-to-r from-amber-400 to-orange-500 text-white px-3 py-1.5 rounded-full text-xs font-bold shadow-lg flex items-center gap-1.5 animate-pulse">
                    <Award className="w-3.5 h-3.5" />
                    PREMIUM
                </div>
            )}

            {/* Stock Badge - Top Right */}
            {quantity && (
                <div className="absolute top-4 right-4 z-20 bg-white/90 backdrop-blur-sm text-gray-700 px-3 py-1.5 rounded-full text-xs font-semibold shadow-lg flex items-center gap-1.5">
                    <Package className="w-3.5 h-3.5 text-emerald-600" />
                    {quantity.toLocaleString()} units
                </div>
            )}

            {/* 🖼️ Image Carousel */}
            <div className="relative h-64 sm:h-72 overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200">
                {allImages.length > 0 ? (
                    <Swiper
                        modules={[Navigation, Pagination, Autoplay]}
                        navigation={{
                            nextEl: `.swiper-button-next-${id}`,
                            prevEl: `.swiper-button-prev-${id}`,
                        }}
                        pagination={{
                            clickable: true,
                            dynamicBullets: true,
                        }}
                        loop={allImages.length > 1}
                        autoplay={false}
                        speed={600}
                        className="w-full h-full"
                        onSwiper={(swiper) => {
                            swiperRef.current = swiper;
                        }}
                    >
                        {allImages.map((imgUrl, idx) => (
                            <SwiperSlide key={idx}>
                                <img
                                    src={imgUrl}
                                    alt={`${title} - ${idx + 1}`}
                                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                    onError={() => setImageError(true)}
                                />
                            </SwiperSlide>
                        ))}
                    </Swiper>
                ) : (
                    <div className="flex flex-col items-center justify-center h-full text-gray-400 bg-gradient-to-br from-gray-50 to-gray-100">
                        <Package className="w-16 h-16 mb-3 opacity-30" />
                        <p className="text-sm font-medium">No Images Available</p>
                    </div>
                )}

                {/* Navigation Arrows - Only show on hover and if multiple images */}
                {allImages.length > 1 && (
                    <>
                        <div
                            className={`swiper-button-prev-${id} absolute left-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg cursor-pointer transition-all duration-300 ${isHovered ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-2"
                                } hover:bg-white hover:scale-110`}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <svg className="w-5 h-5 text-gray-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
                            </svg>
                        </div>
                        <div
                            className={`swiper-button-next-${id} absolute right-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg cursor-pointer transition-all duration-300 ${isHovered ? "opacity-100 translate-x-0" : "opacity-0 translate-x-2"
                                } hover:bg-white hover:scale-110`}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <svg className="w-5 h-5 text-gray-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                            </svg>
                        </div>
                    </>
                )}

                {/* Gradient Overlay at bottom of image */}
                <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-black/30 to-transparent pointer-events-none"></div>
            </div>

            {/* 📋 Info Section */}
            <div className="flex flex-col flex-grow p-5">
                {/* Title */}
                <h3 className="text-xl font-bold text-gray-800 mb-3 line-clamp-2 group-hover:text-emerald-600 transition-colors">
                    {title}
                </h3>

                {/* Location */}
                <div className="flex items-center gap-2 text-gray-600 mb-3">
                    <MapPin className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <p className="text-sm font-medium line-clamp-1">{farmLocation}</p>
                </div>

                {/* Price & Rating Row */}
                <div className="flex items-center justify-between mb-4">
                    <div className="flex flex-col">
                        <span className="text-xs text-gray-500 font-medium mb-0.5">Price</span>
                        <p className="text-2xl font-extrabold text-emerald-600">
                            Rs {price.toLocaleString()}
                        </p>
                    </div>

                    {rating !== undefined && rating > 0 && (
                        <div className="flex flex-col items-end">
                            <div className="flex items-center gap-1.5 bg-gradient-to-r from-amber-50 to-orange-50 px-3 py-2 rounded-xl border border-amber-200">
                                <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                                <span className="text-lg font-bold text-amber-600">{rating.toFixed(1)}</span>
                            </div>
                            <span className="text-xs text-gray-500 mt-1">out of 5</span>
                        </div>
                    )}
                </div>

                {/* Certifications */}
                {certification && certification.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                        {certification.slice(0, 2).map((cert, idx) => (
                            <span
                                key={idx}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold uppercase bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-full shadow-md"
                            >
                                <Award className="w-3 h-3" />
                                {cert}
                            </span>
                        ))}
                        {certification.length > 2 && (
                            <span className="inline-flex items-center px-3 py-1.5 text-xs font-semibold bg-gray-100 text-gray-700 rounded-full">
                                +{certification.length - 2} more
                            </span>
                        )}
                    </div>
                )}

                {/* Spacer to push buttons to bottom */}
                <div className="flex-grow"></div>

                {/* Action Buttons */}
                {isMyListings ? (
                    <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
                        {onEdit && (
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onEdit();
                                }}
                                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 font-semibold transition-all shadow-md hover:shadow-lg transform hover:scale-105"
                            >
                                <Edit2 className="w-4 h-4" />
                                Edit
                            </button>
                        )}
                        {onDelete && (
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onDelete();
                                }}
                                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl hover:from-red-600 hover:to-red-700 font-semibold transition-all shadow-md hover:shadow-lg transform hover:scale-105"
                            >
                                <Trash2 className="w-4 h-4" />
                                Delete
                            </button>
                        )}
                    </div>
                ) : (
                    <div
                        className={`mt-4 pt-4 border-t border-gray-100 transition-all duration-300 ${isHovered ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
                            }`}
                    >
                        <div className="flex items-center justify-center gap-2 text-emerald-600 font-semibold text-sm">
                            <Eye className="w-4 h-4" />
                            <span>Click to view details</span>
                        </div>
                    </div>
                )}
            </div>

            {/* Hover Effect Border */}
            <div className="absolute inset-0 rounded-3xl border-2 border-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
        </div>
    );
};

export default ListingCard;