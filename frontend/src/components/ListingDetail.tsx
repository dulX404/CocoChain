import React, { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay, Zoom } from "swiper/modules";
import {
    MapPin, Star, Award, Package, TrendingUp, ShoppingCart,
    ChevronLeft, Check, X, Download, Loader2, AlertCircle,
    DollarSign, BarChart3,
} from "lucide-react";
import "swiper/swiper-bundle.css";
import { createPrePaymentOrder, approvePayment, generateOrderBill } from "../api/orderApi";
import { getListingById } from "../api/listingApi";
import axios from "axios";

const ListingDetail: React.FC = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const initialListing = location.state?.listingData;

    const [listing, setListing] = useState(initialListing);
    const [orderQuantity, setOrderQuantity] = useState(100);
    const [showConfirm, setShowConfirm] = useState(false);
    const [orderConfirmed, setOrderConfirmed] = useState(false);
    const [createdOrderId, setCreatedOrderId] = useState<string | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState<"card" | "slip">("card");
    const [cardNumber, setCardNumber] = useState("");
    const [expiry, setExpiry] = useState("");
    const [cvc, setCvc] = useState("");
    const [slipFile, setSlipFile] = useState<File | null>(null);
    const [validationError, setValidationError] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<{
        cardNumber?: boolean;
        expiry?: boolean;
        cvc?: boolean;
        slipFile?: boolean;
    }>({});
    const messagesEndRef = useRef<HTMLDivElement | null>(null);

    // Fetch listing if not passed in state
    useEffect(() => {
        if (!listing && location.state?.listingId) {
            getListingById(location.state.listingId).then((res) => {
                setListing(res.data);
            });
        }
    }, [listing, location.state]);

    // Step 1: Validate and show confirmation modal
    const placeOrder = () => {
        if (!listing) return;

        if (orderQuantity < 100) {
            alert("Quantity must be at least 100");
            return;
        }

        if (orderQuantity > listing.quantity) {
            alert(`Cannot order more than available stock (${listing.quantity}).`);
            return;
        }

        setShowConfirm(true);
        setOrderConfirmed(false);
        setValidationError(null);
        setFieldErrors({});
    };

    // Step 2: Create order and process payment
    const confirmOrder = async () => {
        if (!listing) return;

        // Reset errors
        setValidationError(null);
        setFieldErrors({});

        // Validate payment details
        if (paymentMethod === "slip" && !slipFile) {
            setValidationError("Please upload your bank slip before confirming the order.");
            setFieldErrors({ slipFile: true });
            return;
        }

        if (paymentMethod === "card") {
            const errors: typeof fieldErrors = {};
            let hasError = false;

            const cleanCardNumber = cardNumber.replace(/\s/g, "");
            if (!cleanCardNumber || cleanCardNumber.length < 16) {
                errors.cardNumber = true;
                hasError = true;
            }
            if (!expiry.trim() || expiry.length < 5) {
                errors.expiry = true;
                hasError = true;
            }
            if (!cvc.trim() || cvc.length < 3) {
                errors.cvc = true;
                hasError = true;
            }

            if (hasError) {
                setFieldErrors(errors);
                setValidationError("Please fill in all card details correctly before confirming the order.");
                return;
            }
        }

        setIsProcessing(true);
        try {
            // Step 1: Create pre-payment order
            const { data } = await createPrePaymentOrder({
                listingId: listing._id,
                farmerId: listing.UserID,
                quantity: orderQuantity,
                paymentMethod,
                cardInfo:
                    paymentMethod === "card"
                        ? { cardNumber, expiry, cvc }
                        : undefined,
            });

            const orderId = data.order._id;
            setCreatedOrderId(orderId);

            // Step 2: Process payment based on method
            const totalCost = orderQuantity * listing.price;

            if (paymentMethod === "card") {
                // Call Stripe payment intent API
                await axios.post(
                    "http://localhost:5001/api/payments/create-payment-intent",
                    {
                        amount: totalCost,
                        orderId
                    }
                );
            } else if (paymentMethod === "slip") {
                // Upload slip to backend
                const formData = new FormData();
                formData.append("slip", slipFile!);
                formData.append("amount", totalCost.toString());
                formData.append("orderId", orderId);

                await axios.post(
                    "http://localhost:5001/api/payments/upload-slip",
                    formData,
                    { headers: { "Content-Type": "multipart/form-data" } }
                );
            }

            // Step 3: Approve payment
            await approvePayment({ orderId });

            setOrderConfirmed(true);
            setValidationError(null);
        } catch (err: any) {
            console.error("Order confirmation error:", err);
            setValidationError(
                err.response?.data?.message ||
                err.message ||
                "Failed to place order. Please try again."
            );
        } finally {
            setIsProcessing(false);
        }
    };

    const downloadPDF = async () => {
        if (!createdOrderId) return;
        try {
            const res = await generateOrderBill(createdOrderId);
            const url = window.URL.createObjectURL(res.data);
            const a = document.createElement("a");
            a.href = url;
            a.download = `order_${createdOrderId}.pdf`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            window.URL.revokeObjectURL(url);
        } catch (err) {
            console.error(err);
            alert("Failed to download PDF");
        }
    };

    const formatCardNumber = (value: string) => {
        const cleaned = value.replace(/\s/g, "");
        if (!/^\d*$/.test(cleaned) || cleaned.length > 16) return cardNumber;
        const groups = cleaned.match(/.{1,4}/g);
        return groups ? groups.join(" ") : cleaned;
    };

    if (!listing) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 flex items-center justify-center">
                <div className="text-center">
                    <Loader2 className="w-16 h-16 text-emerald-600 animate-spin mx-auto mb-4" />
                    <p className="text-gray-600 text-lg font-medium">Loading listing details...</p>
                </div>
            </div>
        );
    }

    const allImages = [
        ...(listing.images.farm || []),
        ...(listing.images.products || []),
        ...(listing.images.certifications || []),
        ...(listing.images.map ? [listing.images.map] : []),
    ].filter(Boolean);

    const totalCost = orderQuantity * listing.price;

    return (
        <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
            {/* Back Button */}
            <div className="max-w-7xl mx-auto px-6 pt-8">
                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center gap-2 px-4 py-2 bg-white hover:bg-gray-50 text-gray-700 rounded-xl shadow-md hover:shadow-lg transition-all font-semibold group"
                >
                    <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                    Back to Marketplace
                </button>
            </div>

            {/* Main Content */}
            <div className="max-w-7xl mx-auto px-6 py-8">
                <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden border border-white/50">
                    <div className="grid lg:grid-cols-2 gap-0">
                        {/* Left: Images */}
                        <div className="relative bg-gradient-to-br from-gray-50 to-gray-100">
                            {allImages.length > 0 ? (
                                <Swiper
                                    modules={[Navigation, Pagination, Autoplay, Zoom]}
                                    navigation
                                    pagination={{ clickable: true, dynamicBullets: true }}
                                    loop={allImages.length > 1}
                                    autoplay={{ delay: 4000, disableOnInteraction: false }}
                                    zoom
                                    className="w-full h-[500px] lg:h-full"
                                >
                                    {allImages.map((img, idx) => (
                                        <SwiperSlide key={idx}>
                                            <div className="swiper-zoom-container h-full">
                                                <img
                                                    src={img}
                                                    alt={`${listing.title} - ${idx + 1}`}
                                                    className="w-full h-full object-cover cursor-zoom-in"
                                                />
                                            </div>
                                        </SwiperSlide>
                                    ))}
                                </Swiper>
                            ) : (
                                <div className="h-[500px] lg:h-full flex items-center justify-center">
                                    <div className="text-center text-gray-400">
                                        <Package className="w-24 h-24 mx-auto mb-4 opacity-30" />
                                        <p className="font-medium">No images available</p>
                                    </div>
                                </div>
                            )}

                            {/* Premium Badge Overlay */}
                            {listing.rating >= 4.8 && (
                                <div className="absolute top-6 left-6 z-20 bg-gradient-to-r from-amber-400 to-orange-500 text-white px-4 py-2 rounded-full font-bold shadow-xl flex items-center gap-2">
                                    <Award className="w-5 h-5" />
                                    PREMIUM QUALITY
                                </div>
                            )}
                        </div>

                        {/* Right: Info + Order */}
                        <div className="p-8 lg:p-12 flex flex-col gap-8 overflow-y-auto max-h-[800px]">
                            {/* Header */}
                            <div>
                                <h1 className="text-4xl lg:text-5xl font-extrabold text-gray-800 mb-4 leading-tight">
                                    {listing.title}
                                </h1>

                                {/* Location & Rating */}
                                <div className="flex flex-wrap items-center gap-4 mb-6">
                                    <div className="flex items-center gap-2 text-gray-600">
                                        <MapPin className="w-5 h-5 text-emerald-600" />
                                        <span className="font-medium">{listing.farmLocation}</span>
                                    </div>

                                    {listing.rating > 0 && (
                                        <div className="flex items-center gap-2 bg-gradient-to-r from-amber-50 to-orange-50 px-4 py-2 rounded-full border border-amber-200">
                                            <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
                                            <span className="font-bold text-amber-600 text-lg">{listing.rating.toFixed(1)}</span>
                                            <span className="text-gray-600 text-sm">/ 5</span>
                                        </div>
                                    )}
                                </div>

                                {/* Certifications */}
                                {listing.certification?.length > 0 && (
                                    <div className="flex flex-wrap gap-2 mb-6">
                                        {listing.certification.map((cert: string, idx: number) => (
                                            <span
                                                key={idx}
                                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-sm font-bold uppercase shadow-md"
                                            >
                                                <Award className="w-4 h-4" />
                                                {cert}
                                            </span>
                                        ))}
                                    </div>
                                )}

                                {/* Description */}
                                {listing.description && (
                                    <div className="bg-emerald-50 border-l-4 border-emerald-500 p-5 rounded-lg">
                                        <p className="text-gray-700 leading-relaxed">{listing.description}</p>
                                    </div>
                                )}
                            </div>

                            {/* Info Grid */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 p-5 rounded-2xl border border-emerald-200">
                                    <div className="flex items-center gap-3 mb-2">
                                        <DollarSign className="w-5 h-5 text-emerald-600" />
                                        <span className="text-sm font-semibold text-gray-600">Price</span>
                                    </div>
                                    <p className="text-3xl font-extrabold text-emerald-600">
                                        Rs {listing.price.toLocaleString()}
                                    </p>
                                </div>

                                <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-5 rounded-2xl border border-blue-200">
                                    <div className="flex items-center gap-3 mb-2">
                                        <Package className="w-5 h-5 text-blue-600" />
                                        <span className="text-sm font-semibold text-gray-600">Available</span>
                                    </div>
                                    <p className="text-3xl font-extrabold text-blue-600">
                                        {listing.quantity.toLocaleString()}
                                    </p>
                                    <p className="text-xs text-gray-600 mt-1">units in stock</p>
                                </div>

                                <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-5 rounded-2xl border border-purple-200">
                                    <div className="flex items-center gap-3 mb-2">
                                        <BarChart3 className="w-5 h-5 text-purple-600" />
                                        <span className="text-sm font-semibold text-gray-600">Yield</span>
                                    </div>
                                    <p className="text-2xl font-extrabold text-purple-600">
                                        {listing.yield}
                                    </p>
                                    <p className="text-xs text-gray-600 mt-1">kg/hectare</p>
                                </div>

                                <div className="bg-gradient-to-br from-amber-50 to-amber-100 p-5 rounded-2xl border border-amber-200">
                                    <div className="flex items-center gap-3 mb-2">
                                        <Star className="w-5 h-5 text-amber-600" />
                                        <span className="text-sm font-semibold text-gray-600">Rating</span>
                                    </div>
                                    <p className="text-2xl font-extrabold text-amber-600">
                                        {listing.rating > 0 ? `${listing.rating.toFixed(1)} / 5` : "New"}
                                    </p>
                                    <p className="text-xs text-gray-600 mt-1">
                                        {listing.rating > 0 ? "customer rating" : "listing"}
                                    </p>
                                </div>
                            </div>

                            {/* Order Section */}
                            <div className="bg-gradient-to-br from-gray-50 to-white rounded-2xl p-6 border-2 border-emerald-200 shadow-lg">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="bg-emerald-100 p-3 rounded-xl">
                                        <ShoppingCart className="w-6 h-6 text-emerald-600" />
                                    </div>
                                    <h3 className="text-2xl font-bold text-gray-800">Place Your Order</h3>
                                </div>

                                <div className="space-y-4">
                                    <div>
                                        <label htmlFor="orderQuantity" className="block font-semibold text-gray-700 mb-2">
                                            Order Quantity
                                        </label>
                                        <div className="relative">
                                            <input
                                                id="orderQuantity"
                                                type="number"
                                                min={100}
                                                max={listing.quantity}
                                                value={orderQuantity}
                                                onChange={(e) => setOrderQuantity(Number(e.target.value))}
                                                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-lg font-semibold"
                                            />
                                            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 text-sm">
                                                units
                                            </span>
                                        </div>
                                        <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                                            <AlertCircle className="w-3 h-3" />
                                            Minimum order: 100 units
                                        </p>
                                    </div>

                                    {/* Total Cost */}
                                    <div className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white p-5 rounded-xl">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-sm opacity-90 mb-1">Total Cost</p>
                                                <p className="text-3xl font-extrabold">
                                                    Rs {totalCost.toLocaleString()}
                                                </p>
                                            </div>
                                            <TrendingUp className="w-12 h-12 opacity-20" />
                                        </div>
                                    </div>

                                    <button
                                        onClick={placeOrder}
                                        disabled={isProcessing}
                                        className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold py-4 rounded-xl transition-all shadow-lg hover:shadow-xl transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
                                    >
                                        {isProcessing ? (
                                            <>
                                                <Loader2 className="w-5 h-5 animate-spin" />
                                                Processing...
                                            </>
                                        ) : (
                                            <>
                                                <ShoppingCart className="w-5 h-5" />
                                                Place Order
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Order Confirmation Modal */}
            {showConfirm && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4 overflow-y-auto">
                    <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl my-8 max-h-[90vh] overflow-y-auto">
                        {/* Modal Header */}
                        <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white p-6 rounded-t-3xl">
                            <h3 className="text-2xl font-bold text-center">Order Confirmation</h3>
                        </div>

                        {/* Modal Content */}
                        <div className="p-8 space-y-6">
                            <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                                <div className="flex justify-between">
                                    <span className="text-gray-600 font-medium">Product:</span>
                                    <span className="font-bold text-gray-800 text-right">{listing.title}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600 font-medium">Quantity:</span>
                                    <span className="font-bold text-gray-800">{orderQuantity} units</span>
                                </div>
                                <div className="flex justify-between items-center pt-3 border-t-2 border-gray-200">
                                    <span className="text-gray-800 font-semibold text-lg">Total:</span>
                                    <span className="font-extrabold text-emerald-600 text-2xl">
                                        Rs {totalCost.toLocaleString()}
                                    </span>
                                </div>
                            </div>

                            {/* Order Status */}
                            {orderConfirmed && (
                                <div className="bg-green-50 border-2 border-green-200 rounded-xl p-4 flex items-center gap-3">
                                    <div className="bg-green-500 rounded-full p-2">
                                        <Check className="w-5 h-5 text-white" />
                                    </div>
                                    <div>
                                        <p className="font-bold text-green-800">Order Confirmed!</p>
                                        <p className="text-sm text-green-600">Your order has been placed successfully</p>
                                    </div>
                                </div>
                            )}

                            {/* Validation Error */}
                            {!orderConfirmed && validationError && (
                                <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4 flex items-center gap-3">
                                    <div className="bg-red-500 rounded-full p-2">
                                        <AlertCircle className="w-5 h-5 text-white" />
                                    </div>
                                    <div>
                                        <p className="font-bold text-red-800">Error</p>
                                        <p className="text-sm text-red-600">{validationError}</p>
                                    </div>
                                </div>
                            )}

                            {/* Payment Details Section */}
                            {!orderConfirmed && (
                                <div className="bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200 rounded-2xl p-5 mt-4 space-y-5">
                                    <h4 className="text-xl font-bold text-green-800 flex items-center gap-2">
                                        🥥 Payment Details
                                    </h4>

                                    {/* Payment Method */}
                                    <div className="grid grid-cols-2 gap-4">
                                        {[
                                            { method: "card", label: "Card Payment", icon: "💳" },
                                            { method: "slip", label: "Upload Slip", icon: "📄" },
                                        ].map(({ method, label, icon }) => (
                                            <button
                                                key={method}
                                                type="button"
                                                onClick={() => setPaymentMethod(method as "card" | "slip")}
                                                className={`relative p-4 rounded-2xl border-2 transition-all duration-300 ${paymentMethod === method
                                                    ? "border-green-600 bg-gradient-to-br from-green-50 to-emerald-50 shadow-lg scale-105"
                                                    : "border-green-200 bg-white hover:border-green-400 hover:shadow-md"
                                                    }`}
                                            >
                                                <div className="flex flex-col items-center gap-2">
                                                    <span className="text-2xl">{icon}</span>
                                                    <span
                                                        className={`font-semibold ${paymentMethod === method ? "text-green-800" : "text-green-600"
                                                            }`}
                                                    >
                                                        {label}
                                                    </span>
                                                </div>
                                            </button>
                                        ))}
                                    </div>

                                    {/* Conditional Inputs */}
                                    {paymentMethod === "card" ? (
                                        <div className="space-y-3">
                                            <div>
                                                <label className="block text-sm font-semibold text-green-700 mb-1">
                                                    Card Number
                                                </label>
                                                <input
                                                    type="text"
                                                    value={cardNumber}
                                                    onChange={(e) => {
                                                        const formatted = formatCardNumber(e.target.value);
                                                        setCardNumber(formatted);
                                                        if (fieldErrors.cardNumber) {
                                                            setFieldErrors({ ...fieldErrors, cardNumber: false });
                                                        }
                                                    }}
                                                    placeholder="1234 5678 9012 3456"
                                                    className={`w-full px-4 py-3 bg-green-50 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 ${fieldErrors.cardNumber
                                                        ? "border-red-500 bg-red-50"
                                                        : "border-green-200"
                                                        }`}
                                                />
                                            </div>
                                            <div className="flex gap-3">
                                                <div className="flex-1">
                                                    <label className="block text-sm font-semibold text-green-700 mb-1">
                                                        Expiry
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={expiry}
                                                        onChange={(e) => {
                                                            let v = e.target.value.replace(/\D/g, "");
                                                            if (v.length > 4) return;
                                                            if (v.length >= 3) v = v.slice(0, 2) + "/" + v.slice(2);
                                                            setExpiry(v);
                                                            if (fieldErrors.expiry) {
                                                                setFieldErrors({ ...fieldErrors, expiry: false });
                                                            }
                                                        }}
                                                        placeholder="MM/YY"
                                                        className={`w-full px-4 py-3 bg-green-50 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 ${fieldErrors.expiry
                                                            ? "border-red-500 bg-red-50"
                                                            : "border-green-200"
                                                            }`}
                                                    />
                                                </div>
                                                <div className="flex-1">
                                                    <label className="block text-sm font-semibold text-green-700 mb-1">
                                                        CVC
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={cvc}
                                                        onChange={(e) => {
                                                            const val = e.target.value;
                                                            if (/^\d*$/.test(val) && val.length <= 3) setCvc(val);
                                                            if (fieldErrors.cvc) {
                                                                setFieldErrors({ ...fieldErrors, cvc: false });
                                                            }
                                                        }}
                                                        placeholder="123"
                                                        className={`w-full px-4 py-3 bg-green-50 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 ${fieldErrors.cvc
                                                            ? "border-red-500 bg-red-50"
                                                            : "border-green-200"
                                                            }`}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="space-y-3">
                                            <label className="block text-sm font-semibold text-green-700 mb-1">
                                                Upload Bank Slip
                                            </label>

                                            <div
                                                className={`flex flex-col items-center justify-center w-full border-2 border-dashed rounded-xl transition-all p-6 text-center cursor-pointer ${fieldErrors.slipFile
                                                    ? "border-red-500 bg-red-50"
                                                    : "border-green-300 bg-green-50 hover:bg-green-100"
                                                    }`}
                                            >
                                                <input
                                                    id="slipUpload"
                                                    type="file"
                                                    accept="image/*,application/pdf"
                                                    onChange={(e) => {
                                                        setSlipFile(e.target.files?.[0] || null);
                                                        if (fieldErrors.slipFile) {
                                                            setFieldErrors({ ...fieldErrors, slipFile: false });
                                                        }
                                                    }}
                                                    className="hidden"
                                                />
                                                <label
                                                    htmlFor="slipUpload"
                                                    className="cursor-pointer flex flex-col items-center space-y-2"
                                                >
                                                    <div
                                                        className={`rounded-full p-3 ${fieldErrors.slipFile
                                                            ? "bg-red-200 text-red-700"
                                                            : "bg-green-200 text-green-700"
                                                            }`}
                                                    >
                                                        <Download className="w-6 h-6" />
                                                    </div>
                                                    <span
                                                        className={`text-sm font-semibold ${fieldErrors.slipFile ? "text-red-800" : "text-green-800"
                                                            }`}
                                                    >
                                                        {slipFile ? slipFile.name : "Click to upload or drag your file here"}
                                                    </span>
                                                    <p className="text-xs text-gray-500">Accepted formats: JPG, PNG, PDF</p>
                                                </label>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Action Buttons */}
                            <div className="flex flex-col gap-3 pt-2">
                                {!orderConfirmed && (
                                    <button
                                        onClick={confirmOrder}
                                        disabled={isProcessing}
                                        className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold py-3 rounded-xl transition-all shadow-md hover:shadow-lg disabled:opacity-50"
                                    >
                                        {isProcessing ? (
                                            <>
                                                <Loader2 className="w-5 h-5 animate-spin" />
                                                Confirming...
                                            </>
                                        ) : (
                                            <>
                                                <Check className="w-5 h-5" />
                                                Confirm Order
                                            </>
                                        )}
                                    </button>
                                )}

                                <button
                                    onClick={downloadPDF}
                                    disabled={!orderConfirmed}
                                    className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <Download className="w-5 h-5" />
                                    Download Invoice
                                </button>

                                <button
                                    onClick={() => setShowConfirm(false)}
                                    className="w-full flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-3 rounded-xl transition-all"
                                >
                                    <X className="w-5 h-5" />
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ListingDetail;