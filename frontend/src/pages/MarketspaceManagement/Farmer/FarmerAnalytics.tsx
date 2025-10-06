import React, { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { TrendingUp, MapPin, Star, Package } from 'lucide-react';
import FarmerNavBar from '../../../components/FarmerNavbar';
import { getFarmerAnalytics } from '../../../api/farmerAnalyticsApi';

interface FarmAnalytics {
    farmId: string;
    farmTitle: string;
    farmLocation: string;
    rating: number;
    availableQuantity: number;
    soldQuantity: number;
    totalQuantity: number;
}

const FarmerAnalytics: React.FC = () => {
    const [analyticsData, setAnalyticsData] = useState<FarmAnalytics[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Fetch analytics data on component mount
    useEffect(() => {
        fetchAnalytics();
    }, []);

    const fetchAnalytics = async () => {
        try {
            setLoading(true);
            const response = await getFarmerAnalytics();
            
            if (response.data.success) {
                setAnalyticsData(response.data.data);
            }
        } catch (err: any) {
            console.error('Error fetching analytics:', err);
            setError(err.response?.data?.message || 'Failed to load analytics');
        } finally {
            setLoading(false);
        }
    };

    // Colors for pie chart segments
    const COLORS = {
        available: '#10b981', // Green for available
        sold: '#3b82f6'       // Blue for sold
    };

    // Custom label for pie chart
   // const renderCustomLabel = (entry: any) => {
    //    return `${entry.value}`;
    //};

    if (loading) {
        return (
            <div className="flex h-screen bg-gray-50">
                <FarmerNavBar />
                <div className="flex-1 flex items-center justify-center">
                    <div className="text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
                        <p className="text-gray-600">Loading analytics...</p>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex h-screen bg-gray-50">
                <FarmerNavBar />
                <div className="flex-1 flex items-center justify-center">
                    <div className="text-center text-red-600">
                        <p>{error}</p>
                    </div>
                </div>
            </div>
        );
    }

    if (analyticsData.length === 0) {
        return (
            <div className="flex h-screen bg-gray-50">
                <FarmerNavBar />
                <div className="flex-1 flex items-center justify-center">
                    <div className="text-center text-gray-600">
                        <Package className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                        <p className="text-xl">No farms found</p>
                        <p className="text-sm mt-2">Create a listing to see analytics</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex h-screen bg-gray-50">
            <FarmerNavBar />

            <div className="flex-1 overflow-auto">
                <div className="max-w-7xl mx-auto p-6 space-y-6">
                    {/* Page Header */}
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Farm Analytics</h1>
                        <p className="text-gray-600 mt-1">Overview of available and sold coconut quantities across your farms</p>
                    </div>

                    {/* Farm Cards Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {analyticsData.map((farm) => {
                            // Prepare data for pie chart
                            const chartData = [
                                { name: 'Available', value: farm.availableQuantity },
                                { name: 'Sold', value: farm.soldQuantity }
                            ];

                            return (
                                <div key={farm.farmId} className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
                                    {/* Farm Header */}
                                    <div className="mb-4">
                                        <h3 className="text-xl font-semibold text-gray-900 mb-2">
                                            {farm.farmTitle}
                                        </h3>
                                        
                                        {/* Location */}
                                        <div className="flex items-center gap-2 text-gray-600 mb-2">
                                            <MapPin className="h-4 w-4" />
                                            <span className="text-sm">{farm.farmLocation}</span>
                                        </div>

                                        {/* Rating */}
                                        <div className="flex items-center gap-2">
                                            <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                                            <span className="text-sm text-gray-700">
                                                {farm.rating > 0 ? farm.rating.toFixed(1) : 'No rating'}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Pie Chart */}
                                    <div className="mb-4">
                                        <ResponsiveContainer width="100%" height={200}>
                                            <PieChart>
                                                <Pie
                                                    data={chartData}
                                                    cx="50%"
                                                    cy="50%"
                                                    labelLine={false}
                                                    //label={renderCustomLabel}
                                                    outerRadius={70}
                                                    fill="#8884d8"
                                                    dataKey="value"
                                                >
                                                    <Cell fill={COLORS.available} />
                                                    <Cell fill={COLORS.sold} />
                                                </Pie>
                                                <Tooltip 
                                                    formatter={(value: number) => `${value} coconuts`}
                                                />
                                                <Legend 
                                                    iconType="circle"
                                                    formatter={(value) => value}
                                                />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    </div>

                                    {/* Data Summary */}
                                    <div className="border-t pt-4 space-y-2">
                                        {/* 1. Total - First with emphasis */}
                                        <div className="flex justify-between items-center pb-2 border-b">
                                            <span className="text-sm font-medium text-gray-700">Total:</span>
                                            <span className="font-bold text-gray-900">
                                                {farm.totalQuantity} coconuts
                                            </span>
                                        </div>
                                        
                                        {/* 2. Sold - Second */}
                                        <div className="flex justify-between items-center">
                                            <span className="text-sm text-gray-600">Sold:</span>
                                            <span className="font-semibold text-blue-600">
                                                {farm.soldQuantity} coconuts
                                            </span>
                                        </div>
                                        
                                        {/* 3. Available - Last */}
                                        <div className="flex justify-between items-center">
                                            <span className="text-sm text-gray-600">Available:</span>
                                            <span className="font-semibold text-green-600">
                                                {farm.availableQuantity} coconuts
                                            </span>
                                        </div>
                                    </div>

                                    {/* Performance Indicator */}
                                    <div className="mt-4 pt-4 border-t">
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm text-gray-600">Sales Rate:</span>
                                            <div className="flex items-center gap-2">
                                                <TrendingUp className="h-4 w-4 text-green-600" />
                                                <span className="font-semibold text-green-600">
                                                    {farm.totalQuantity > 0 
                                                        ? ((farm.soldQuantity / farm.totalQuantity) * 100).toFixed(1)
                                                        : 0}%
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FarmerAnalytics;