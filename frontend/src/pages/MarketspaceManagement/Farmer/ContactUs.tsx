import React, { useState } from "react";
import { Mail, Phone, MapPin, Send } from "lucide-react";

const ContactUsFarmer: React.FC = () => {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        message: "",
    });

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        console.log("Form submitted:", formData);
        alert("Thank you for contacting us! We'll get back to you soon.");
        setFormData({ name: "", email: "", message: "" });
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-green-50 to-white text-gray-800">
            {/* Header Section */}
            <section className="bg-gradient-to-r from-green-600 to-green-800 text-white py-24 text-center shadow-md">
                <h1 className="text-5xl font-bold mb-4">Contact Us</h1>
                <p className="text-lg max-w-2xl mx-auto opacity-90">
                    Have questions, feedback, or partnership ideas? We’d love to hear from you!
                </p>
            </section>

            {/* Contact Info Section */}
            <section className="py-20 px-6 md:px-20 text-center">
                <h2 className="text-3xl font-bold text-green-700 mb-12">Get In Touch</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="bg-white p-8 rounded-2xl shadow-lg hover:scale-105 transition-transform">
                        <Mail className="w-10 h-10 mx-auto text-green-600 mb-4" />
                        <h3 className="text-xl font-semibold text-green-700 mb-2">Email Us</h3>
                        <p className="text-gray-600">support@cocochain.com</p>
                    </div>

                    <div className="bg-white p-8 rounded-2xl shadow-lg hover:scale-105 transition-transform">
                        <Phone className="w-10 h-10 mx-auto text-green-600 mb-4" />
                        <h3 className="text-xl font-semibold text-green-700 mb-2">Call Us</h3>
                        <p className="text-gray-600">+94 77 123 4567</p>
                    </div>

                    <div className="bg-white p-8 rounded-2xl shadow-lg hover:scale-105 transition-transform">
                        <MapPin className="w-10 h-10 mx-auto text-green-600 mb-4" />
                        <h3 className="text-xl font-semibold text-green-700 mb-2">Visit Us</h3>
                        <p className="text-gray-600">
                            123 Coconut Drive, Colombo, Sri Lanka
                        </p>
                    </div>
                </div>
            </section>

            {/* Contact Form Section
            <section className="py-20 bg-green-50 px-6 md:px-20">
                <h2 className="text-3xl font-bold text-green-700 text-center mb-12">
                    Send Us a Message
                </h2>
                <form
                    onSubmit={handleSubmit}
                    className="max-w-2xl mx-auto bg-white p-10 rounded-2xl shadow-xl"
                >
                    <div className="mb-6">
                        <label
                            htmlFor="name"
                            className="block text-left text-gray-700 font-medium mb-2"
                        >
                            Your Name
                        </label>
                        <input
                            type="text"
                            id="name"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
                            placeholder="Enter your name"
                        />
                    </div>

                    <div className="mb-6">
                        <label
                            htmlFor="email"
                            className="block text-left text-gray-700 font-medium mb-2"
                        >
                            Your Email
                        </label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
                            placeholder="Enter your email"
                        />
                    </div>

                    <div className="mb-6">
                        <label
                            htmlFor="message"
                            className="block text-left text-gray-700 font-medium mb-2"
                        >
                            Message
                        </label>
                        <textarea
                            id="message"
                            name="message"
                            value={formData.message}
                            onChange={handleChange}
                            required
                            rows={5}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
                            placeholder="Write your message..."
                        ></textarea>
                    </div>

                    <button
                        type="submit"
                        className="w-full flex items-center justify-center gap-2 bg-green-600 text-white py-3 rounded-xl font-semibold hover:bg-green-700 transition-all duration-300 shadow-lg"
                    >
                        <Send className="w-5 h-5" />
                        Send Message
                    </button>
                </form>
            </section> */}

            {/* Footer */}
            <footer className="bg-green-800 text-white py-8 text-center">
                <p className="text-sm opacity-80">
                    © {new Date().getFullYear()} CocoChain. All rights reserved.
                </p>
            </footer>
        </div>
    );
};

export default ContactUsFarmer;
