// ListingDetail.tsx
import React, { useState, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay, Zoom } from "swiper/modules";
import io from "socket.io-client";
import "swiper/swiper-bundle.css";
import { createPrePaymentOrder, approvePayment, generateOrderBill } from "../api/orderApi";
import { getListingById } from "../api/listingApi";

interface ChatMessage {
    sender: string;
    message: string;
    timestamp: string;
}

const ListingDetail: React.FC = () => {
    const location = useLocation();
    const initialListing = location.state?.listingData;

    const [listing, setListing] = useState(initialListing);
    const [chatOpen, setChatOpen] = useState(false);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [inputMessage, setInputMessage] = useState("");
    const [orderQuantity, setOrderQuantity] = useState(100);
    const [showConfirm, setShowConfirm] = useState(false);
    const [orderConfirmed, setOrderConfirmed] = useState(false);
    const [createdOrderId, setCreatedOrderId] = useState<string | null>(null);

    const socketRef = useRef<ReturnType<typeof io> | null>(null);
    const messagesEndRef = useRef<HTMLDivElement | null>(null);

    const roomId = `chat_${listing?._id}`;

    // Fetch listing if not passed in state
    useEffect(() => {
        if (!listing && location.state?.listingId) {
            getListingById(location.state.listingId).then((res) => {
                setListing(res.data);
            });
        }
    }, [listing, location.state]);

    // Socket.io
    useEffect(() => {
        if (!listing) return;
        const socket = io("http://localhost:5001");
        socketRef.current = socket;

        socket.emit("joinRoom", { roomId });

        socket.on("receiveMessage", (msg: ChatMessage) => {
            setMessages((prev) => [...prev, msg]);
        });

        return () => {
            socket.disconnect();
        };
    }, [roomId, listing]);

    // Auto-scroll chat
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const sendMessage = () => {
        if (!inputMessage.trim() || !socketRef.current) return;

        socketRef.current.emit("sendMessage", {
            roomId,
            message: inputMessage,
            sender: "buyer",
        });

        setInputMessage("");
    };

    // Place Order
    const placeOrder = async () => {
        if (!listing) return;
        if (orderQuantity < 100) {
            alert("Quantity must be at least 100");
            return;
        }
        if (orderQuantity > listing.quantity) {
            alert(`Cannot order more than available stock (${listing.quantity}).`);
            return;
        }

        try {
            const { data } = await createPrePaymentOrder({
                listingId: listing._id,
                farmerId: listing.UserID,
                quantity: orderQuantity,
            });
            setCreatedOrderId(data.order._id);
            setShowConfirm(true);
            setOrderConfirmed(false);
        } catch (err: any) {
            alert("Failed to place order: " + err.message);
        }
    };

    const confirmOrder = async () => {
        if (!createdOrderId) return;
        try {
            await approvePayment({ orderId: createdOrderId });
            setOrderConfirmed(true);
        } catch (err: any) {
            alert("Failed to confirm order: " + err.message);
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

    if (!listing) return <p className="text-center mt-10 text-gray-500">Loading...</p>;

    const allImages = [
        ...(listing.images.farm || []),
        ...(listing.images.products || []),
        ...(listing.images.certifications || []),
        ...(listing.images.map ? [listing.images.map] : []),
    ];

    const totalCost = orderQuantity * listing.price;

    return (
        <div className="bg-gray-50 min-h-screen p-10">
            <div className="max-w-7xl mx-auto bg-white backdrop-blur-md rounded-3xl p-12 shadow-lg flex flex-wrap gap-12">
                {/* Left: Images */}
                <div className="flex-1 min-w-[500px]">
                    <Swiper
                        modules={[Navigation, Pagination, Autoplay, Zoom]}
                        navigation
                        pagination={{ clickable: true }}
                        loop
                        autoplay={{ delay: 3000, disableOnInteraction: false }}
                        zoom
                        className="w-full h-[500px] rounded-xl overflow-hidden shadow-md border"
                    >
                        {allImages.map((img, idx) => (
                            <SwiperSlide key={idx}>
                                <div className="swiper-zoom-container">
                                    <img src={img} alt={`slide-${idx}`} className="w-full h-full object-cover cursor-zoom-in transition-transform duration-300 hover:scale-105" />
                                </div>
                            </SwiperSlide>
                        ))}
                    </Swiper>
                </div>

                {/* Right: Info + Order */}
                <div className="flex-1 min-w-[400px] flex flex-col gap-6">
                    {/* Listing Info */}
                    <div className="bg-white rounded-xl p-8 shadow-md border">
                        <h1 className="text-3xl font-extrabold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-gray-800 to-gray-500">
                            {listing.title}
                        </h1>
                        <div className="grid gap-4 mb-6">
                            <div className="flex justify-between">
                                <span className="font-semibold text-gray-700">Price:</span>
                                <span className="text-green-600 font-bold text-xl">Rs {listing.price}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="font-semibold text-gray-700">Location:</span>
                                <span>📍 {listing.farmLocation}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="font-semibold text-gray-700">Quantity:</span>
                                <span>{listing.quantity} units</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="font-semibold text-gray-700">Yield:</span>
                                <span>{listing.yield} kg/hectare</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="font-semibold text-gray-700">Rating:</span>
                                <span className="text-yellow-500">
                                    {listing.rating > 0 ? `⭐ ${listing.rating}/5` : "No reviews yet"}
                                </span>
                            </div>
                            {listing.certification?.length > 0 && (
                                <div className="flex gap-2 flex-wrap">
                                    {listing.certification.map((cert: string, idx: number) => (
                                        <span key={idx} className="px-3 py-1 rounded-full bg-green-500 text-white text-xs font-semibold uppercase">
                                            {cert}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>
                        {listing.description && (
                            <p className="bg-green-50 border-l-4 border-green-500 p-4 rounded-md italic text-gray-700">{listing.description}</p>
                        )}
                    </div>

                    {/* Place Order */}
                    <div className="bg-white rounded-xl p-8 shadow-md border relative">
                        <h3 className="text-xl font-bold text-center mb-4">🛒 Place Your Order</h3>

                        <div className="flex flex-col gap-2 mb-4">
                            <label htmlFor="orderQuantity" className="font-semibold text-gray-700">Quantity (min 100)</label>
                            <input
                                id="orderQuantity"
                                type="number"
                                min={100}
                                max={listing.quantity}
                                value={orderQuantity}
                                onChange={(e) => setOrderQuantity(Number(e.target.value))}
                                className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                            />
                        </div>

                        <div className="text-center bg-green-50 border border-green-200 rounded-lg py-2 mb-4">
                            Total: <span className="text-green-700 font-bold text-lg">Rs {totalCost.toLocaleString()}</span>
                        </div>

                        <button onClick={placeOrder} className="w-full bg-green-500 text-white font-semibold py-3 rounded-lg hover:bg-green-600 transition">Place Order</button>

                        {/* Modal */}
                        {showConfirm && (
                            <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
                                <div className="bg-white p-6 rounded-xl max-w-sm w-full text-center shadow-lg">
                                    <h3 className="text-lg font-bold mb-4">Confirm Your Order</h3>
                                    <p><strong>Listing:</strong> {listing.title}</p>
                                    <p><strong>Quantity:</strong> {orderQuantity}</p>
                                    <p><strong>Total:</strong> Rs {totalCost.toLocaleString()}</p>

                                    <div className="flex gap-2 justify-center flex-wrap mt-4">
                                        {!orderConfirmed && (
                                            <button onClick={confirmOrder} className="bg-green-500 text-white py-2 px-4 rounded hover:bg-green-600">Confirm</button>
                                        )}
                                        {orderConfirmed && <p className="bg-green-100 text-green-700 px-3 py-1 rounded">✅ Order confirmed!</p>}
                                        <button onClick={downloadPDF} disabled={!orderConfirmed} className={`bg-blue-500 text-white py-2 px-4 rounded ${!orderConfirmed && "opacity-50 cursor-not-allowed"}`}>
                                            Download PDF
                                        </button>
                                        <button onClick={() => setShowConfirm(false)} className="bg-red-500 text-white py-2 px-4 rounded hover:bg-red-600">Close</button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ListingDetail;
