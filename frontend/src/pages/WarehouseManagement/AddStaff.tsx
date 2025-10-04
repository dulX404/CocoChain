// src/components/AddStaff.tsx
import StaffForm from "./StaffForm";
import { createStaff } from "../../api/staffApi";
import { useNavigate } from "react-router-dom";

export default function AddStaff() {
  const navigate = useNavigate();

  const handleSubmit = async (data: any) => {
    try {
      await createStaff(data);
      alert("Staff added successfully");
      navigate("/staff/list"); // Navigate to staff list after successful submit
    } catch (err: any) {
      alert(
        JSON.stringify(err.response?.data?.errors || err.message, null, 2)
      );
    }
  };

  const handleCancel = () => {
    navigate("/staff/list"); // Navigate to staff list on cancel
  };

  return (
    <div className="min-h-screen flex justify-center items-start bg-gray-50 pt-10">
      <div className="w-full max-w-[900px] bg-white p-8 rounded-2xl shadow-[0_12px_40px_rgba(2,50,35,0.75)] transition-transform duration-200 hover:scale-[1.02]">
        {/* Title */}
        <h2 className="text-2xl font-bold mb-5 text-green-800">Add Staff</h2>

        {/* Form */}
        <StaffForm onSubmit={handleSubmit} onCancel={handleCancel} />
      </div>
    </div>
  );
}
