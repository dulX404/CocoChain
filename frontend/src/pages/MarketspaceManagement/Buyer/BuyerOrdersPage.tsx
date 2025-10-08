import React, { useEffect, useState } from "react";
import { getMyOrders, generateOrderBill } from "../../../api/orderApi";
import { X } from "lucide-react";
import axios from "axios";

interface Listing {
    listingId: string;
    title: string;
    price: number;
    images: string[];
    farmLocation: string;
}

interface Driver {
    driverId: string;
    name: string;
    vehicleNumber: string;
}

interface Order {
    orderId: string;
    quantity: number;
    status: string;
    payment: string;
    createdAt: string;
    updatedAt: string;
    listing: Listing | null;
    driver: Driver | null;
}

const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

const RefundModal: React.FC<{
    order: Order;
    onClose: () => void;
}> = ({ order, onClose }) => {
    const [description, setDescription] = useState("");
    const [files, setFiles] = useState<File[]>([]);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({
        description: "",
        files: "",
    });

    // Extract just the MongoDB ObjectId from the orderId string
    const extractOrderId = (orderIdStr: string): string => {
        // Match pattern: new ObjectId('ACTUAL_ID')
        const match = orderIdStr.match(/ObjectId\(['"]([a-f0-9]+)['"]\)/i);
        return match ? match[1] : orderIdStr;
    };

    const cleanOrderId = extractOrderId(order.orderId);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const newFiles = Array.from(e.target.files);
            if (files.length + newFiles.length > 10) {
                setErrors((prev) => ({ ...prev, files: "You can only upload up to 10 images." }));
                return;
            }
            setFiles((prev) => [...prev, ...newFiles]);
            setErrors((prev) => ({ ...prev, files: "" }));
        }
    };

    const removeFile = (index: number) => {
        setFiles((prev) => prev.filter((_, i) => i !== index));
    };

    const validateDescription = (desc: string) => desc.length >= 10 && desc.length <= 50;

    const handleDescriptionChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const value = e.target.value;
        if (value.length <= 50) setDescription(value);
        setErrors((prev) => ({
            ...prev,
            description:
                value.length > 0 && value.length < 10
                    ? "Description must be at least 10 characters."
                    : value.length > 50
                        ? "Description cannot exceed 50 characters."
                        : "",
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!description || files.length === 0) {
            setMessage("Please fill all fields and select at least 1 image.");
            return;
        }
        if (!validateDescription(description)) {
            setMessage("Description must be 10-50 characters.");
            return;
        }
        if (files.length > 10) {
            setMessage("You cannot upload more than 10 images.");
            return;
        }

        setLoading(true);
        setMessage("");

        try {
            // Get JWT token from localStorage
            const token = localStorage.getItem("token");

            if (!token) {
                setMessage("Please log in to submit a refund request.");
                setLoading(false);
                return;
            }

            // Create FormData to send files
            const formData = new FormData();
            formData.append("orderId", cleanOrderId); // Clean MongoDB _id
            formData.append("description", description);

            // Append all files
            files.forEach((file) => {
                formData.append("evidences", file);
            });

            // Submit refund request to backend with JWT token
            // Backend will extract user email from JWT token automatically
            const response = await axios.post(
                "http://localhost:5001/refund/submit",
                formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data",
                        "Authorization": `Bearer ${token}`, // Backend extracts email from this token
                    },
                }
            );

            setMessage("Refund request submitted successfully!");
            setTimeout(() => {
                onClose();
            }, 2000);
        } catch (error: any) {
            console.error("Failed to submit refund:", error);

            // Handle specific error cases
            if (error.response?.status === 401) {
                setMessage("Session expired. Please log in again.");
            } else if (error.response?.status === 403) {
                setMessage("Only buyers can submit refund requests.");
            } else {
                setMessage(
                    error.response?.data?.message ||
                    "Failed to submit refund. Please try again."
                );
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            className="fixed inset-0 flex items-center justify-center z-50 p-4"
            style={{
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                backdropFilter: 'blur(8px)',
                WebkitBackdropFilter: 'blur(8px)'
            }}
            onClick={onClose}
        >
            <div
                className="bg-white rounded-xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto overflow-x-hidden"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="bg-green-900 text-white p-6 flex justify-between items-center sticky top-0 z-10">
                    <div className="flex-1 min-w-0">
                        <h2 className="text-2xl font-light">Submit Refund Request</h2>
                        <p className="mt-1 text-sm opacity-90 truncate">Order ID: {cleanOrderId}</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-white hover:bg-green-800 rounded-full p-2 transition flex-shrink-0 ml-4"
                        type="button"
                    >
                        <X size={24} />
                    </button>
                </div>

                <div className="p-8">
                    {/* Order Summary */}
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
                        <h3 className="font-semibold text-green-900 mb-2">Order Details</h3>
                        <div className="space-y-1 text-sm text-green-800">
                            <p><span className="font-medium">Product:</span> {order.listing?.title || "N/A"}</p>
                            <p><span className="font-medium">Quantity:</span> {order.quantity}</p>
                            <p><span className="font-medium">Total:</span> Rs. {((order.listing?.price || 0) * order.quantity).toFixed(2)}</p>
                            <p><span className="font-medium">Order Date:</span> {formatDate(order.createdAt)}</p>
                        </div>
                    </div>

                    {/* Guidelines */}
                    <div className="bg-green-50 border border-green-200 rounded-md p-4 mb-6 text-green-900 text-sm">
                        <div className="font-semibold mb-1">Refund Guidelines</div>
                        <p>• Description should be 10-50 characters</p>
                        <p>• Upload up to 10 images as evidence</p>
                        <p>• Ensure images clearly show the issue</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Description */}
                        <div>
                            <label className="block text-green-900 font-semibold mb-1">Description:</label>
                            <textarea
                                value={description}
                                onChange={handleDescriptionChange}
                                placeholder="Describe the issue with your order..."
                                className={`w-full p-3 border rounded-lg bg-green-50 focus:outline-none focus:ring-2 focus:ring-green-700 ${errors.description ? "border-red-500 bg-red-50" : "border-green-200"
                                    }`}
                                rows={4}
                            />
                            {errors.description && <p className="mt-1 text-red-600 text-sm">{errors.description}</p>}
                            <p className="text-right text-gray-500 text-sm mt-1">{description.length}/50</p>
                        </div>

                        {/* File Upload */}
                        <div>
                            <label className="block text-green-900 font-semibold mb-1">Upload Proof Images (max 10):</label>
                            <div
                                className={`w-full border-2 border-dashed rounded-lg p-6 text-center cursor-pointer ${errors.files ? "border-red-500 bg-red-50" : "border-green-200 bg-green-50"
                                    }`}
                                onClick={() => document.getElementById("fileInput")?.click()}
                            >
                                <div className="text-green-900 font-medium">Click to select images or drag and drop</div>
                                <div className="text-gray-500 text-sm">Supported formats: JPG, PNG, GIF</div>
                                <input
                                    id="fileInput"
                                    type="file"
                                    multiple
                                    accept="image/*"
                                    className="hidden"
                                    onChange={handleFileChange}
                                />
                            </div>
                            {errors.files && <p className="mt-1 text-red-600 text-sm">{errors.files}</p>}
                            <p className="text-right text-gray-500 text-sm mt-1">{files.length}/10 images selected</p>

                            {files.length > 0 && (
                                <ul className="mt-2 space-y-2">
                                    {files.map((file, index) => (
                                        <li key={index} className="flex justify-between items-center p-3 bg-green-50 border border-green-200 rounded-lg">
                                            <span className="text-green-900 font-medium text-sm">{file.name}</span>
                                            <button
                                                type="button"
                                                onClick={() => removeFile(index)}
                                                className="bg-red-600 text-white px-2 py-1 rounded hover:bg-red-700 text-xs"
                                            >
                                                Remove
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3 bg-gradient-to-br from-green-700 to-green-900 text-white font-semibold rounded-lg shadow hover:shadow-lg transition disabled:opacity-70"
                        >
                            {loading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                                    Submitting...
                                </span>
                            ) : (
                                "Submit Refund Request"
                            )}
                        </button>

                        {/* Message */}
                        {message && (
                            <div
                                className={`mt-4 p-3 rounded text-center font-medium ${message.includes("successfully")
                                    ? "bg-green-100 text-green-900 border border-green-200"
                                    : "bg-red-100 text-red-900 border border-red-200"
                                    }`}
                            >
                                {message}
                            </div>
                        )}
                    </form>
                </div>
            </div>
        </div>
    );
};

const BuyerOrdersPage: React.FC = () => {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const res = await getMyOrders();
                setOrders(res.data.orders);
            } catch (err) {
                console.error("Failed to fetch orders:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchOrders();
    }, []);

    const handleDownloadBill = async (orderId: string, title?: string) => {
        if (!orderId) return;
        try {
            const res = await generateOrderBill(orderId);
            const url = window.URL.createObjectURL(new Blob([res.data], { type: "application/pdf" }));
            const link = document.createElement("a");
            link.href = url;
            link.setAttribute("download", `${title || "order"}-bill.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (err) {
            console.error("Failed to download bill:", err);
        }
    };

    if (loading) return <div className="text-center py-10 text-gray-500">Loading orders...</div>;

    if (!orders.length) return <div className="text-center py-10 text-gray-500">No orders found.</div>;

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-6 text-gray-800">My Orders</h1>
            <div className="space-y-4">
                {orders.map((order) => (
                    <div key={order.orderId} className="bg-white shadow-md rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                            {order.listing?.images[0] && (
                                <img src={order.listing.images[0]} alt={order.listing.title} className="w-24 h-24 object-cover rounded-lg" />
                            )}
                            <div>
                                <h2 className="text-lg font-semibold text-gray-800">
                                    {order.listing?.title || "Listing Deleted"}
                                </h2>
                                <p className="text-gray-500">Quantity: {order.quantity}</p>
                                <p className="text-gray-500">Price (per unit): Rs. {order.listing?.price || 0}</p>
                                <p className="text-gray-700 font-semibold">
                                    Total: Rs. {((order.listing?.price || 0) * order.quantity).toFixed(2)}
                                </p>
                                <p className="text-gray-500">Ordered on: {formatDate(order.createdAt)}</p>
                                {order.driver && (
                                    <p className="text-gray-500">
                                        Driver: {order.driver.name} ({order.driver.vehicleNumber})
                                    </p>
                                )}
                            </div>
                        </div>
                        <div className="flex flex-col md:items-end gap-2">
                            <span
                                className={`px-3 py-1 rounded-full text-sm font-semibold ${order.status === "pending"
                                    ? "bg-yellow-100 text-yellow-800"
                                    : order.status === "in_transit"
                                        ? "bg-blue-100 text-blue-800"
                                        : order.status === "delivered"
                                            ? "bg-green-100 text-green-800"
                                            : "bg-red-100 text-red-800"
                                    }`}
                            >
                                {order.status.replace("_", " ")}
                            </span>
                            <span
                                className={`px-3 py-1 rounded-full text-sm font-semibold ${order.payment === "approved" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                                    }`}
                            >
                                {order.payment.replace("-", " ")}
                            </span>
                            <button
                                onClick={() => handleDownloadBill(order.orderId, order.listing?.title)}
                                className="mt-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                            >
                                Download Bill
                            </button>
                            <button
                                onClick={() => setSelectedOrder(order)}
                                className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition"
                            >
                                Apply for Refund
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {selectedOrder && (
                <RefundModal
                    order={selectedOrder}
                    onClose={() => setSelectedOrder(null)}
                />
            )}
        </div>
    );
};

export default BuyerOrdersPage;