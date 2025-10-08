import React, { useEffect, useState } from "react";
import { getFarmerOrders, generateOrderBill } from "../../../api/orderApi";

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

const FarmerOrdersPage: React.FC = () => {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const res = await getFarmerOrders();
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
            <h1 className="text-2xl font-bold mb-6 text-gray-800">My Farm Orders</h1>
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
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default FarmerOrdersPage;