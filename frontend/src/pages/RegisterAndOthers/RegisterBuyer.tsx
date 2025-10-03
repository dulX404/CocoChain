import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { registerBuyer } from "../../api/userApi";
import image from "../../assets/backgrounImage3.jpg";

const RegisterBuyer = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const res = await registerBuyer({ name, email, phone, password });
      setMessage(res.data.message);
      navigate("/verify-email", { state: { email } });
    } catch (err: any) {
      setMessage(err.response?.data?.message || "Buyer registration failed");
    }
  };

  return (
    <div
      className="w-screen h-screen flex flex-col"
      style={{
        backgroundImage: `url(${image})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div className="flex-1 flex justify-center items-center">
        <div className="w-full max-w-md p-10 rounded-xl bg-white/90 shadow-lg text-center">
          <h2 className="mb-5 text-2xl font-bold text-green-800">Register as Buyer</h2>

          {message && <p className="mb-4 text-red-600">{message}</p>}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* same inputs as farmer */}
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" required className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-400 text-black" />
            <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" required className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-400 text-black" />
            <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone" required className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-400 text-black" />
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" required className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-400 text-black" />

            <button type="submit" className="w-1/2 py-3 bg-green-700 text-white font-bold rounded-md hover:bg-green-800 transition duration-300">
              Register as Buyer
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default RegisterBuyer;
