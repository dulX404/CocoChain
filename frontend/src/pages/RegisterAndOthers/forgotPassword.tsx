import { useState } from "react";
import { forgotPassword, verifyOTP, resetPassword } from "../../api/userApi";
import { useNavigate } from "react-router-dom";
import image from "../../assets/backgrounImage3.jpg";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [step, setStep] = useState(1);
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  /**
   * Validates if input contains only numeric characters
   */
  const isNumeric = (value: string): boolean => {
    return /^\d*$/.test(value);
  };

  /**
   * Validates email format
   */
  const isEmailValid = (): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  /**
   * Validates if OTP is exactly 6 numeric digits
   */
  const isOTPValid = (): boolean => {
    return otp.length === 6 && isNumeric(otp);
  };

  /**
   * Validates password strength (min 6 characters)
   */
  const isPasswordValid = (): boolean => {
    return newPassword.length >= 6;
  };

  /**
   * Handles OTP input - only allows numbers, max 6 digits
   */
  const handleOTPChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;

    if (message) setMessage("");
    if (!isNumeric(value)) return;
    if (value.length > 6) return;

    setOtp(value);
  };

  /**
   * Sends OTP to user's email
   */
  const handleSendOTP = async () => {
    if (!isEmailValid()) {
      setMessage("Please enter a valid email address");
      return;
    }

    setIsLoading(true);
    try {
      const res = await forgotPassword({ email });
      setMessage(res.data.message || "OTP sent successfully!");
      setStep(2);
    } catch (err: any) {
      setMessage(err.response?.data?.message || "Failed to send OTP");
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Verifies the OTP entered by user
   */
  const handleVerifyOTP = async () => {
    if (!isOTPValid()) {
      setMessage("Please enter a valid 6-digit OTP");
      return;
    }

    setIsLoading(true);
    try {
      const res = await verifyOTP({ email, otp });
      setMessage(res.data.message || "OTP verified successfully!");
      setStep(3);
    } catch (err: any) {
      setMessage(err.response?.data?.message || "OTP verification failed");
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Resets password with new password
   */
  const handleReset = async () => {
    if (!isPasswordValid()) {
      setMessage("Password must be at least 6 characters long");
      return;
    }

    setIsLoading(true);
    try {
      const res = await resetPassword({ email, otp, password: newPassword });
      setMessage(res.data.message || "Password reset successfully!");
      
      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch (err: any) {
      setMessage(err.response?.data?.message || "Reset failed");
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Handles cancel action - goes back to previous page or step
   */
  const handleCancel = () => {
    if (step === 1) {
      navigate(-1); // Go back to previous page
    } else {
      setStep(step - 1); // Go back to previous step
      setMessage("");
    }
  };

  return (
    <div 
      className="bg-white min-h-screen w-full"
      style={{
        backgroundImage: `url(${image})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div className="flex justify-center items-center h-[calc(100vh-60px)] w-full p-5">
        <div className="w-full max-w-md p-10 rounded-xl bg-white shadow-lg text-center">
          <h2 className="mb-5 text-2xl font-bold text-green-800">Forgot Password</h2>

          {message && (
            <p className={`mb-4 font-medium ${
              message.includes("success") || message.includes("sent") || message.includes("verified")
                ? "text-green-600"
                : "text-red-600"
            }`}>
              {message}
            </p>
          )}

          {/* Step 1: Enter Email */}
          {step === 1 && (
            <>
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (message) setMessage("");
                }}
                placeholder="Enter your email"
                className="w-full mb-4 px-4 py-3 text-lg border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-400"
              />
              <div className="flex gap-3 justify-center">
                <button
                  onClick={handleCancel}
                  disabled={isLoading}
                  className="w-1/3 py-3 bg-gray-300 text-gray-800 font-bold rounded-md hover:bg-gray-400 transition duration-300 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSendOTP}
                  disabled={!isEmailValid() || isLoading}
                  className={`w-1/2 py-3 font-bold rounded-md transition duration-300 ${
                    !isEmailValid() || isLoading
                      ? "bg-gray-400 text-white cursor-not-allowed"
                      : "bg-green-700 text-white hover:bg-green-800"
                  }`}
                >
                  {isLoading ? "Sending..." : "Send OTP"}
                </button>
              </div>
            </>
          )}

          {/* Step 2: Verify OTP */}
          {step === 2 && (
            <>
              <p className="mb-4 text-sm text-gray-600">
                Enter the OTP sent to <strong>{email}</strong>
              </p>
              <input
                type="text"
                inputMode="numeric"
                pattern="\d*"
                value={otp}
                onChange={handleOTPChange}
                placeholder="Enter 6-digit OTP"
                maxLength={6}
                className="w-full mb-2 px-4 py-3 text-lg text-center tracking-widest border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-400"
              />
              <p className="mb-4 text-sm text-gray-500">
                {otp.length}/6 digits
              </p>
              <div className="flex gap-3">
                <button
                  onClick={handleCancel}
                  disabled={isLoading}
                  className="w-1/3 py-3 bg-gray-300 text-gray-800 font-bold rounded-md hover:bg-gray-400 transition duration-300 disabled:opacity-50"
                >
                  Back
                </button>
                <button
                  onClick={handleVerifyOTP}
                  disabled={!isOTPValid() || isLoading}
                  className={`w-2/3 py-3 font-bold rounded-md transition duration-300 ${
                    !isOTPValid() || isLoading
                      ? "bg-gray-400 text-white cursor-not-allowed"
                      : "bg-green-700 text-white hover:bg-green-800"
                  }`}
                >
                  {isLoading ? "Verifying..." : "Verify OTP"}
                </button>
              </div>
            </>
          )}

          {/* Step 3: Reset Password */}
          {step === 3 && (
            <>
              <p className="mb-4 text-sm text-gray-600">
                Create a new password for your account
              </p>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  if (message) setMessage("");
                }}
                placeholder="Enter new password (min 6 characters)"
                className="w-full mb-4 px-4 py-3 text-lg border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-400"
              />
              <div className="flex gap-3">
                <button
                  onClick={handleCancel}
                  disabled={isLoading}
                  className="w-1/3 py-3 bg-gray-300 text-gray-800 font-bold rounded-md hover:bg-gray-400 transition duration-300 disabled:opacity-50"
                >
                  Back
                </button>
                <button
                  onClick={handleReset}
                  disabled={!isPasswordValid() || isLoading}
                  className={`w-2/3 py-3 font-bold rounded-md transition duration-300 ${
                    !isPasswordValid() || isLoading
                      ? "bg-gray-400 text-white cursor-not-allowed"
                      : "bg-green-700 text-white hover:bg-green-800"
                  }`}
                >
                  {isLoading ? "Resetting..." : "Reset Password"}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;