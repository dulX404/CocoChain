import React, { useState } from "react";

const UserRefund: React.FC = () => {
  const [orderId, setOrderId] = useState("");
  const [description, setDescription] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [errors, setErrors] = useState({
    orderId: "",
    description: "",
    files: "",
  });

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

  const validateOrderId = (id: string) => /^ORD-\d{3}$/.test(id);
  const validateDescription = (desc: string) => desc.length >= 10 && desc.length <= 50;

  const handleOrderIdChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.toUpperCase();
    if (!value.startsWith("ORD-")) value = "ORD-" + value.replace(/^ORD-?/i, "");
    const digits = value.slice(4).replace(/\D/g, "");
    value = "ORD-" + digits.slice(0, 3);
    setOrderId(value);
    setErrors((prev) => ({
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
    if (!orderId || !description || files.length === 0) {
      setMessage("Please fill all fields and select at least 1 image.");
      return;
    }
    if (!validateOrderId(orderId)) {
      setMessage("Order ID must be in format ORD-001.");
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

    // Mock API call
    setTimeout(() => {
      try {
        setMessage("Refund submitted successfully!");
        setOrderId("");
        setDescription("");
        setFiles([]);
        setErrors({ orderId: "", description: "", files: "" });
      } catch {
        setMessage("Failed to submit refund.");
      } finally {
        setLoading(false);
      }
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100 flex justify-center py-8 px-4">
      <div className="bg-white rounded-xl shadow-lg max-w-2xl w-full overflow-hidden border-l-4 border-green-700">
        <div className="bg-green-900 text-white text-center p-8 shadow-md">
          <h2 className="text-2xl font-light">Submit Refund Request</h2>
          <p className="mt-2 text-sm opacity-90">Please fill out the form below to request a refund</p>
        </div>

        <div className="p-8">
          <div className="bg-green-50 border border-green-200 rounded-md p-4 mb-6 text-green-900 text-sm">
            <div className="font-semibold mb-1">Refund Guidelines</div>
            <p>• Order ID must be in format ORD-001</p>
            <p>• Description should be 10-50 characters</p>
            <p>• Upload up to 10 images as evidence</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Order ID */}
            <div>
              <label className="block text-green-900 font-semibold mb-1">Order ID:</label>
              <input
                type="text"
                value={orderId}
                onChange={handleOrderIdChange}
                placeholder="ORD-001"
                className={`w-full p-3 border rounded-lg bg-green-50 focus:outline-none focus:ring-2 focus:ring-green-700 ${
                  errors.orderId ? "border-red-500 bg-red-50" : "border-green-200"
                }`}
              />
              {errors.orderId && <p className="mt-1 text-red-600 text-sm">{errors.orderId}</p>}
            </div>

            {/* Description */}
            <div>
              <label className="block text-green-900 font-semibold mb-1">Description:</label>
              <textarea
                value={description}
                onChange={handleDescriptionChange}
                placeholder="Describe the issue with your order..."
                className={`w-full p-3 border rounded-lg bg-green-50 focus:outline-none focus:ring-2 focus:ring-green-700 ${
                  errors.description ? "border-red-500 bg-red-50" : "border-green-200"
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
                className={`w-full border-2 border-dashed rounded-lg p-6 text-center cursor-pointer ${
                  errors.files ? "border-red-500 bg-red-50" : "border-green-200 bg-green-50"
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
                className={`mt-4 p-3 rounded text-center font-medium ${
                  message.includes("successfully") ? "bg-green-100 text-green-900 border border-green-200" : "bg-red-100 text-red-900 border border-red-200"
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

export default UserRefund;
