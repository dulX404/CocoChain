import { useState } from "react";
import { forgotPassword, verifyOTP, resetPassword } from "../../api/userApi";
import { useNavigate } from "react-router-dom";


const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [step, setStep] = useState(1);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleSendOTP = async () => {
    try {
      const res = await forgotPassword({ email });
      setMessage(res.data.message);
      setStep(2);
    } catch (err: any) {
      setMessage(err.response?.data?.message || "Failed to send OTP");
    }
  };

  const handleVerifyOTP = async () => {
    try {
      const res = await verifyOTP({ email, otp });
      setMessage(res.data.message);
      setStep(3);
    } catch (err: any) {
      setMessage(err.response?.data?.message || "OTP verification failed");
    }
  };

  const handleReset = async () => {
    try {
      const res = await resetPassword({ email, otp, password: newPassword });
      setMessage(res.data.message);
      navigate("/login");
    } catch (err: any) {
      setMessage(err.response?.data?.message || "Reset failed");
    }
  };

  return (
    <div className="bg-white min-h-screen w-full">
    

      <div className="flex justify-center items-center h-[calc(100vh-60px)] w-full p-5">
        <div className="w-full max-w-md p-10 rounded-xl bg-white shadow-lg text-center">
          <h2 className="mb-5 text-2xl font-bold text-green-800">Forgot Password</h2>

          {message && <p className="mb-4 text-red-600">{message}</p>}

          {step === 1 && (
            <>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                className="w-full mb-4 px-4 py-3 text-lg border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-400"
              />
              <button
                onClick={handleSendOTP}
                className="w-1/2 py-3 bg-green-700 text-white font-bold rounded-md hover:bg-green-800 transition duration-300"
              >
                Send OTP
              </button>
            </>
          )}

          {step === 2 && (
            <>
              <input
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="OTP"
                className="w-full mb-4 px-4 py-3 text-lg border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-400"
              />
              <button
                onClick={handleVerifyOTP}
                className="w-full py-3 bg-green-700 text-white font-bold rounded-md hover:bg-green-800 transition duration-300"
              >
                Verify OTP
              </button>
            </>
          )}

          {step === 3 && (
            <>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New Password"
                className="w-full mb-4 px-4 py-3 text-lg border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-400"
              />
              <button
                onClick={handleReset}
                className="w-full py-3 bg-green-700 text-white font-bold rounded-md hover:bg-green-800 transition duration-300"
              >
                Reset Password
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
