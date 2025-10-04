import React, { useState } from "react";

const CheckoutForm: React.FC = () => {
  const [orderId, setOrderId] = useState<string>("");
  const [amount, setAmount] = useState<string>("");
  const [slipFile, setSlipFile] = useState<File | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<"card" | "slip">("card");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<{ amount?: string; orderId?: string }>({});

  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  const [processing, setProcessing] = useState(false);

  const validateOrderId = (id: string) => /^ORD-\d{3}$/.test(id);

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value;
    if (!/^\d*$/.test(value)) return;
    if (paymentMethod === "card" && value.length > 6) {
      setErrors({ ...errors, amount: "Card payment amount cannot exceed 6 digits." });
      return;
    }
    if (value.length > 10) {
      setErrors({ ...errors, amount: "Amount cannot exceed 10 digits." });
      return;
    } else {
      setErrors(prev => ({ ...prev, amount: "" }));
    }
    setAmount(value);
  };

  const handleOrderIdChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.toUpperCase();

    if (!value.startsWith("ORD-")) {
      value = "ORD-" + value.replace(/^ORD-?/i, "");
    }

    const digits = value.slice(4).replace(/\D/g, "");
    value = "ORD-" + digits.slice(0, 3);

    setOrderId(value);

    setErrors(prev => ({
      ...prev,
      orderId:
        digits.length > 3
          ? "Order ID cannot have more than 3 digits"
          : digits.length > 0 && !/^\d{1,3}$/.test(digits)
          ? "Only numbers allowed after 'ORD-'"
          : value.length === 7 && !validateOrderId(value)
          ? "Order ID must be in format ORD-001"
          : "",
    }));
  };

  const formatCardNumber = (value: string) => {
    const cleaned = value.replace(/\s/g, "");
    const groups = cleaned.match(/.{1,4}/g);
    return groups ? groups.join(" ") : cleaned;
  };

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\s/g, "");
    if (!/^\d*$/.test(value) || value.length > 16) return;
    setCardNumber(formatCardNumber(value));
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, "");
    if (value.length > 4) return;
    if (value.length >= 2) value = value.slice(0, 2) + "/" + value.slice(2);
    setExpiry(value);
  };

  const handleCvcChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (!/^\d*$/.test(value) || value.length > 3) return;
    setCvc(value);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");

    if (!orderId) {
      setMessage("❌ Please enter an Order ID.");
      return;
    }

    if (!validateOrderId(orderId)) {
      setMessage("❌ Order ID must be in format ORD-001");
      return;
    }

    const amountNumber = Number(amount);
    if (!amountNumber || amountNumber <= 0) {
      setMessage("❌ Please enter a valid amount.");
      return;
    }

    if (paymentMethod === "card" && amount.length > 6) {
      setMessage("❌ Card payment amount cannot exceed 6 digits.");
      return;
    }

    setProcessing(true);

    if (paymentMethod === "card") {
      if (!cardNumber || cardNumber.replace(/\s/g, "").length < 16) {
        setMessage("❌ Please enter a valid card number.");
        setProcessing(false);
        return;
      }
      if (!expiry || expiry.length < 5) {
        setMessage("❌ Please enter a valid expiry date.");
        setProcessing(false);
        return;
      }
      if (!cvc || cvc.length < 3) {
        setMessage("❌ Please enter a valid CVC.");
        setProcessing(false);
        return;
      }

      setTimeout(() => {
        setMessage("✅ Payment successful!");
        setProcessing(false);
        setOrderId("");
        setAmount("");
        setCardNumber("");
        setExpiry("");
        setCvc("");
      }, 2000);
    } else if (paymentMethod === "slip") {
      if (!slipFile) {
        setMessage("❌ Please upload a slip.");
        setProcessing(false);
        return;
      }

      setTimeout(() => {
        setMessage("✅ Slip uploaded successfully!");
        setProcessing(false);
        setOrderId("");
        setAmount("");
        setSlipFile(null);
      }, 1500);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-green-100 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-green-900 mb-2">Cocochain</h1>
          <p className="text-green-700 text-lg">Secure Payment Portal</p>
        </div>

        <div className="bg-white/80 backdrop-blur-sm shadow-2xl rounded-3xl border-2 border-green-200/50 overflow-hidden">
          <div className="bg-gradient-to-r from-green-600 to-emerald-600 p-6">
            <h2 className="text-2xl font-bold text-white flex items-center gap-3">
              <span className="text-3xl">🥥</span> Payment Details
            </h2>
          </div>

          <div className="p-8 space-y-6">
            {/* Payment Method Tabs */}
            <div className="grid grid-cols-2 gap-4">
              {[
                { method: "card", label: "Card Payment", icon: "💳" },
                { method: "slip", label: "Upload Slip", icon: "📄" }
              ].map(({ method, label, icon }) => (
                <button
                  key={method}
                  type="button"
                  onClick={() => setPaymentMethod(method as "card" | "slip")}
                  className={`relative p-4 rounded-2xl border-2 transition-all duration-300 ${
                    paymentMethod === method
                      ? "border-green-600 bg-gradient-to-br from-green-50 to-emerald-50 shadow-lg scale-105"
                      : "border-green-200 bg-white hover:border-green-400 hover:shadow-md"
                  }`}
                >
                  <div className="flex flex-col items-center gap-2">
                    <span className="text-3xl">{icon}</span>
                    <span className={`font-semibold ${paymentMethod === method ? "text-green-800" : "text-green-600"}`}>{label}</span>
                  </div>
                </button>
              ))}
            </div>

            {/* Order ID */}
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-green-800 uppercase tracking-wide">Order ID</label>
              <input
                type="text"
                value={orderId}
                onChange={handleOrderIdChange}
                placeholder="ORD-001"
                className="w-full px-4 py-3 bg-green-50/50 border-2 border-green-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-green-500/20 focus:border-green-500 transition-all placeholder:text-green-400 text-green-900"
              />
              {errors.orderId && <p className="text-red-600 text-sm mt-1">{errors.orderId}</p>}
            </div>

            {/* Amount */}
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-green-800 uppercase tracking-wide">Amount (LKR)</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-green-600 font-bold text-lg">Rs.</span>
                <input
                  type="text"
                  value={amount}
                  onChange={handleAmountChange}
                  placeholder="0.00"
                  className={`w-full pl-14 pr-4 py-3 bg-green-50/50 border-2 rounded-xl focus:outline-none focus:ring-4 transition-all placeholder:text-green-400 text-green-900 text-lg font-semibold ${errors.amount ? "border-red-500 focus:ring-red-500/20 focus:border-red-500" : "border-green-200 focus:ring-green-500/20 focus:border-green-500"}`}
                />
              </div>
              {errors.amount && <p className="text-red-600 text-sm flex items-center gap-2 mt-1">{errors.amount}</p>}
            </div>

            {/* Card Payment */}
            {paymentMethod === "card" && (
              <div className="space-y-4">
                <label className="block text-sm font-semibold text-green-800 uppercase tracking-wide">Card Details</label>
                <div className="p-5 bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl shadow-inner space-y-4">
                  <input type="text" value={cardNumber} onChange={handleCardNumberChange} placeholder="1234 5678 9012 3456" className="w-full px-4 py-3 bg-white border-2 border-green-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all placeholder:text-green-300 text-green-900 font-mono" />
                  <div className="grid grid-cols-2 gap-4">
                    <input type="text" value={expiry} onChange={handleExpiryChange} placeholder="MM/YY" className="px-4 py-3 bg-white border-2 border-green-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all placeholder:text-green-300 text-green-900 font-mono" />
                    <input type="text" value={cvc} onChange={handleCvcChange} placeholder="CVC" className="px-4 py-3 bg-white border-2 border-green-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all placeholder:text-green-300 text-green-900 font-mono" />
                  </div>
                </div>
              </div>
            )}

            {/* Slip Upload */}
            {paymentMethod === "slip" && (
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-green-800 uppercase tracking-wide">Upload Payment Slip</label>
                <input type="file" accept="image/*,application/pdf" onChange={(e) => setSlipFile(e.target.files?.[0] || null)} className="w-full px-4 py-3 bg-green-50/50 border-2 border-green-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-green-500/20 focus:border-green-500 transition-all file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-green-600 file:text-white file:font-semibold hover:file:bg-green-700 file:cursor-pointer" />
                {slipFile && <p className="text-green-700 text-sm mt-2">{slipFile.name}</p>}
              </div>
            )}

            {/* Submit */}
            <button type="button" onClick={handleSubmit} disabled={processing} className={`w-full py-4 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-bold text-lg rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] ${processing ? "opacity-50 cursor-not-allowed" : ""}`}>
              {processing ? "Processing..." : paymentMethod === "card" ? `Pay Rs. ${amount || "0"}` : "Upload Slip"}
            </button>

            {message && <div className={`p-4 rounded-xl border-2 ${message.includes("✅") ? "bg-green-50 border-green-300 text-green-800" : "bg-red-50 border-red-300 text-red-800"}`}><p className="font-semibold text-center">{message}</p></div>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutForm;
