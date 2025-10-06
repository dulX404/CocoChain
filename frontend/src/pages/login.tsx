import { useState, useEffect } from "react";
import { loginUser } from "../api/userApi";
import { useNavigate, Link } from "react-router-dom";
import image from "../assets/backgrounImage3.jpg";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [userRole, setUserRole] = useState<string | null>(null); // store user role
  const navigate = useNavigate();

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      const user = JSON.parse(userData);
      setUserRole(user.role); // set user role if logged in
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      const res = await loginUser({ email, password });
      localStorage.setItem("user", JSON.stringify(res.data));
       if (res.data.token) {
      localStorage.setItem("token", res.data.token);
    }
    
      setUserRole(res.data.role); // save role

      switch (res.data.role) {
        case "user":
          navigate("/users/dashboard");
          break;
        case "admin":
          navigate("/admin/employees");
          break;
        case "InventoryManager":
          navigate("/warehouse");
          break;
        case "OperationsManager":
          navigate("/logistics");
          break;
        case "Driver":
          navigate("/driver");
          break;
        case "FinanceManager":
          navigate("/finance");
          break;
        case "buyer":
          navigate("/marketspace");
          break;
        default:
          navigate("/");
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Login failed");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("user"); // clear user session
    localStorage.removeItem("token"); // ← Add this clear token
    setUserRole(null); // reset role
    navigate("/login");
  };

  return (
    <div
      className="flex flex-col items-center justify-center min-h-screen bg-cover bg-center"
      style={{ backgroundImage: `url(${image})` }}
    >
      {/* Logout Button */}
      {userRole && (
        <button
          onClick={handleLogout}
          className="absolute top-4 right-4 bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
        >
          Logout
        </button>
      )}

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
          <strong>New Farmer/Buyer:</strong>{" "}
          <Link to="/register" className="text-green-700 font-bold no-underline">
            Register here
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;