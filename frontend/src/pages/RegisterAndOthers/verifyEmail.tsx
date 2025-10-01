import { useState } from "react";
import { verifyEmail, resendOTP } from "../../api/userApi";
import { useLocation, useNavigate } from "react-router-dom";

const VerifyEmail = () => {
  const [otp, setOtp] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const email = (location.state as any)?.email;

  const handleVerify = async () => {
    try {
      const res = await verifyEmail({ email, otp });
      setMessage(res.data.message);
      navigate("/login");
    } catch (err: any) {
      setMessage(err.response?.data?.message || "Verification failed");
    }
  };

  const handleResend = async () => {
    try {
      const res = await resendOTP({ email });
      setMessage(res.data.message);
    } catch (err: any) {
      setMessage(err.response?.data?.message || "Resend failed");
    }
  };

  return (
    <div className="w-screen h-screen flex justify-center items-center bg-green-600">
      <div className="w-full max-w-md p-10 rounded-xl shadow-lg bg-white text-center">
        <h2 className="mb-5 text-2xl font-bold text-green-800">Verify Email</h2>

        {message && <p className="mb-4 text-red-600">{message}</p>}

        <input
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
          placeholder="Enter OTP"
          className="w-full mb-4 px-4 py-3 text-lg border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-400"
        />

        <button
          onClick={handleVerify}
          className="w-3/5 mb-3 py-3 bg-green-700 text-white font-bold rounded-md hover:bg-green-800 transition duration-300"
        >
          Verify
        </button>

        <button
          onClick={handleResend}
          className="w-3/5 py-3 bg-gray-300 text-gray-800 font-bold rounded-md hover:bg-gray-400 transition duration-300"
        >
          Resend OTP
        </button>
      </div>
    </div>
  );
};

export default VerifyEmail;
