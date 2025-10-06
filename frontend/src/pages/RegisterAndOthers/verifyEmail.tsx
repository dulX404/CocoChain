import { useState } from "react";
import { verifyEmail, resendOTP } from "../../api/userApi";
import { useLocation, useNavigate } from "react-router-dom";
import image from "../../assets/backgrounImage3.jpg";

interface LocationState {
  email: string;
}

const VerifyEmail = () => {
  const [otp, setOtp] = useState("");
  const [message, setMessage] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const email = (location.state as LocationState)?.email;

  /**
   * Validates if input contains only numeric characters
   */
  const isNumeric = (value: string): boolean => {
    return /^\d*$/.test(value);
  };

  /**
   * Validates if OTP is exactly 6 numeric digits
   */
  const isOTPValid = (): boolean => {
    return otp.length === 6 && isNumeric(otp);
  };

  /**
   * Validates if email exists from previous page
   */
  const isEmailValid = (): boolean => {
    return !!email && email.trim() !== '';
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
   * Verifies OTP and redirects to login on success
   */
  const handleVerify = async () => {
    if (!isEmailValid()) {
      setMessage("Email not found. Please try signing up again.");
      return;
    }

    if (!isOTPValid()) {
      setMessage("Please enter a valid 6-digit OTP");
      return;
    }

    setIsVerifying(true);
    
    try {
      const res = await verifyEmail({ email, otp });
      setMessage(res.data.message || "Email verified successfully!");
      
      setTimeout(() => {
        navigate("/login");
      }, 1000);
      
    } catch (err: any) {
      setMessage(err.response?.data?.message || "Verification failed. Please try again.");
      console.error("Verification error:", err);
    } finally {
      setIsVerifying(false);
    }
  };

  /**
   * Resends OTP to user's email and clears current input
   */
  const handleResend = async () => {
    if (!isEmailValid()) {
      setMessage("Email not found. Please try signing up again.");
      return;
    }

    setIsResending(true);
    
    try {
      const res = await resendOTP({ email });
      setMessage(res.data.message || "OTP resent successfully!");
      setOtp("");
      
    } catch (err: any) {
      setMessage(err.response?.data?.message || "Failed to resend OTP. Please try again.");
      console.error("Resend OTP error:", err);
    } finally {
      setIsResending(false);
    }
  };

  /**
   * Allows submission via Enter key
   */
  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && isOTPValid()) {
      handleVerify();
    }
  };

  return (
    <div 
      className="w-screen h-screen flex justify-center items-center bg-green-600"
      style={{
        backgroundImage: `url(${image})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div className="w-full max-w-md p-10 rounded-xl shadow-lg bg-white text-center">
        <h2 className="mb-5 text-2xl font-bold text-green-800">Verify Email</h2>

        {email && (
          <p className="mb-4 text-sm text-gray-600">
            Enter the OTP sent to <strong>{email}</strong>
          </p>
        )}

        {message && (
          <p className={`mb-4 font-medium ${
            message.includes("success") || message.includes("sent") 
              ? "text-green-600" 
              : "text-red-600"
          }`}>
            {message}
          </p>
        )}

        <input
          type="text"
          inputMode="numeric"
          pattern="\d*"
          value={otp}
          onChange={handleOTPChange}
          onKeyPress={handleKeyPress}
          placeholder="Enter 6-digit OTP"
          maxLength={6}
          className="w-full mb-4 px-4 py-3 text-lg text-center tracking-widest border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-400"
          aria-label="OTP input field"
        />

        

        <button
          onClick={handleVerify}
          disabled={!isOTPValid() || isVerifying}
          className={`w-3/5 mb-3 py-3 text-white font-bold rounded-md transition duration-300 ${
            !isOTPValid() || isVerifying
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-green-700 hover:bg-green-800"
          }`}
        >
          {isVerifying ? "Verifying..." : "Verify"}
        </button>

        <button
          onClick={handleResend}
          disabled={isResending}
          className={`w-3/5 py-3 font-bold rounded-md transition duration-300 ${
            isResending
              ? "bg-gray-200 text-gray-500 cursor-not-allowed"
              : "bg-gray-300 text-gray-800 hover:bg-gray-400"
          }`}
        >
          {isResending ? "Resending..." : "Resend OTP"}
        </button>
      </div>
    </div>
  );
};

export default VerifyEmail;