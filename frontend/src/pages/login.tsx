import { useState } from "react";
import { loginUser } from "../api/userApi";
import { useNavigate, Link } from "react-router-dom";
import image from "../assets/backgrounImage3.jpg";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      const res = await loginUser({ email, password });
      localStorage.setItem("user", JSON.stringify(res.data));

      switch (res.data.role) {
        case "user":
          navigate("/users");
          break;
        case "admin":
          navigate("/admin-dashboard");
          break;
        case "InventoryManager":
          navigate("/warehouse");
          break;
        case "LogisticManager":
          navigate("/logistics");
          break;
        case "FinanceManager":
          navigate("/finance");
          break;
        default:
          navigate("/");
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div
      className="flex items-center justify-center min-h-screen bg-cover bg-center"
      style={{ backgroundImage: `url(${image})` }}
    >
      <div className="bg-white/90 p-10 rounded-xl shadow-lg w-full max-w-md text-center">
        <h2 className="text-3xl font-bold text-green-800 mb-6">Login to CocoChain</h2>

        {error && <p className="text-red-600 mb-4">{error}</p>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full px-4 py-3 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-green-400"
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full px-4 py-3 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-green-400"
          />
          <button
            type="submit"
            className="w-1/2 mx-auto bg-green-700 hover:bg-green-800 text-white font-bold py-3 px-6 rounded-md transition duration-300"
          >
            Login
          </button>
        </form>

        <p className="mt-4">
          <Link to="/forgot-password" className="text-sm text-green-700 underline font-semibold">
            Forgot Password?
          </Link>
        </p>

        <p className="mt-6 text-lg text-black">
          <strong>New Farmer:</strong>{" "}
          <Link to="/register" className="text-green-700 font-bold no-underline">
            Register here
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
