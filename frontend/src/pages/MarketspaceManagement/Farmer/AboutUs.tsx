import React from "react";
import { Leaf, Package, Users, Globe } from "lucide-react";

const AboutUs: React.FC = () => {
    return (
        <div className="min-h-screen bg-gradient-to-b from-green-50 to-white text-gray-800">
            {/* Hero Section */}
            <section className="bg-gradient-to-r from-green-600 to-green-800 text-white py-24 text-center shadow-md">
                <h1 className="text-5xl font-bold mb-4">About CocoChain</h1>
                <p className="text-lg max-w-3xl mx-auto opacity-90">
                    Empowering farmers and buyers through transparent, blockchain-powered agricultural trade.
                </p>
            </section>

            {/* Mission Section */}
            <section className="py-20 px-6 md:px-20 text-center">
                <h2 className="text-3xl font-bold text-green-700 mb-8">Our Mission</h2>
                <p className="max-w-3xl mx-auto text-gray-600 leading-relaxed text-lg">
                    At <span className="font-semibold text-green-700">CocoChain</span>, we’re revolutionizing
                    agricultural commerce by connecting farmers, buyers, and distributors in a secure, fair,
                    and efficient digital ecosystem. Our blockchain-based marketplace ensures product traceability,
                    transparent pricing, and sustainable trading practices.
                </p>
            </section>

            {/* What We Offer Section */}
            <section className="py-20 bg-green-50 px-6 md:px-20">
                <h2 className="text-3xl font-bold text-green-700 text-center mb-12">What We Offer</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
                    <div className="bg-white rounded-2xl shadow-lg p-8 hover:scale-105 transition-transform">
                        <Leaf className="w-12 h-12 mx-auto text-green-600 mb-4" />
                        <h3 className="text-xl font-semibold text-green-700 mb-2">Sustainability</h3>
                        <p className="text-gray-600">
                            Encouraging eco-friendly farming and transparent supply chains for a greener future.
                        </p>
                    </div>

                    <div className="bg-white rounded-2xl shadow-lg p-8 hover:scale-105 transition-transform">
                        <Package className="w-12 h-12 mx-auto text-green-600 mb-4" />
                        <h3 className="text-xl font-semibold text-green-700 mb-2">Smart Marketplace</h3>
                        <p className="text-gray-600">
                            Seamless buying and selling with verified farmers, real-time pricing, and blockchain tracking.
                        </p>
                    </div>

                    <div className="bg-white rounded-2xl shadow-lg p-8 hover:scale-105 transition-transform">
                        <Users className="w-12 h-12 mx-auto text-green-600 mb-4" />
                        <h3 className="text-xl font-semibold text-green-700 mb-2">Community</h3>
                        <p className="text-gray-600">
                            Empowering local farmers through education, fair trade, and collaborative growth.
                        </p>
                    </div>
                </div>
            </section>

            {/* Global Vision Section */}
            <section className="py-20 px-6 md:px-20 text-center">
                <Globe className="w-16 h-16 mx-auto text-green-700 mb-6" />
                <h2 className="text-3xl font-bold text-green-700 mb-4">Our Global Vision</h2>
                <p className="max-w-3xl mx-auto text-gray-600 leading-relaxed text-lg">
                    CocoChain aims to bridge the gap between local agriculture and global markets,
                    making fair trade accessible to everyone — from small village farms to large-scale distributors.
                </p>
            </section>

            {/* Footer */}
            <footer className="bg-green-800 text-white py-8 text-center">
                <p className="text-sm opacity-80">
                    © {new Date().getFullYear()} CocoChain. All rights reserved.
                </p>
            </footer>
        </div>
    );
};

export default AboutUs;
