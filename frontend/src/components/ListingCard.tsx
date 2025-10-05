import React, { useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay } from "swiper/modules";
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

    const allImages = [
        ...images.farm,
        ...images.products,
        ...images.certifications,
        ...(images.map ? [images.map] : []),
    ];

    const isMyListings = location.pathname.includes("my-listings");

    return (
        <div
            className="rounded-2xl overflow-hidden bg-gradient-to-tr from-white to-gray-50 shadow-lg border border-white/30 cursor-pointer transition-transform duration-300 hover:scale-[1.02] hover:shadow-2xl relative"
            onClick={() =>
                navigate(`/listing/${id}`, {
                    state: {
                        listingData:
                            fullListing || { id, title, price, farmLocation, rating, images },
                    },
                })
            }
            onMouseEnter={() => swiperRef.current?.autoplay.start()}
            onMouseLeave={() => swiperRef.current?.autoplay.stop()}
        >
            {/* 🖼️ Image Carousel */}
            <Swiper
                modules={[Navigation, Pagination, Autoplay]}
                navigation={{
                    nextEl: ".swiper-button-next",
                    prevEl: ".swiper-button-prev",
                }}
                pagination={{ clickable: true }}
                loop
                autoplay={false}
                className="w-full h-72 sm:h-80 md:h-80 relative"
                onSwiper={(swiper) => {
                    swiperRef.current = swiper;
                }}
            >
                {allImages.length > 0 ? (
                    allImages.map((imgUrl, idx) => (
                        <SwiperSlide key={idx}>
                            <img
                                src={imgUrl}
                                alt={`${title} - ${idx}`}
                                className="w-full h-72 sm:h-80 md:h-80 object-cover transition-transform duration-300 hover:scale-105"
                            />
                        </SwiperSlide>
                    ))
                ) : (
                    <SwiperSlide>
                        <div className="flex items-center justify-center h-72 text-gray-400">
                            No Images
                        </div>
                    </SwiperSlide>
                )}
                <div
                    className="swiper-button-prev"
                    onClick={(e) => e.stopPropagation()}
                ></div>
                <div
                    className="swiper-button-next"
                    onClick={(e) => e.stopPropagation()}
                ></div>
            </Swiper>

            {/* 📋 Info Section */}
            <div className="p-6 bg-gradient-to-tr from-white to-gray-50">
                <h3 className="text-lg md:text-xl font-bold text-gray-800 mb-2">
                    {title}
                </h3>
                <p className="text-gray-500 mb-2 flex items-center gap-1">
                    <span>📍</span> {farmLocation}
                </p>
                <p className="text-green-600 font-extrabold text-lg md:text-xl mb-2">
                    Rs {price}
                </p>
                {rating && (
                    <p className="text-yellow-600 font-semibold mb-2 flex items-center gap-1">
                        ⭐ {rating} / 5
                    </p>
                )}

                {/* ✅ Certification Badge */}
                {certification && certification.length > 0 && (
                    <span className="inline-block mt-2 px-3 py-1 text-xs font-semibold uppercase bg-gradient-to-r from-green-500 to-green-600 text-white rounded-full shadow-md">
                        {certification[0]}
                    </span>
                )}

                {/* ✏️ Edit/Delete Buttons (My Listings Only) */}
                {isMyListings && (
                    <div className="flex gap-3 mt-4">
                        {onEdit && (
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onEdit();
                                }}
                                className="px-4 py-1 bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-medium transition-colors"
                            >
                                Edit
                            </button>
                        )}
                        {onDelete && (
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onDelete(); // ❌ No API call inside here
                                }}
                                className="px-4 py-1 bg-red-500 text-white rounded-lg hover:bg-red-600 font-medium transition-colors"
                            >
                                Delete
                            </button>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ListingCard;
