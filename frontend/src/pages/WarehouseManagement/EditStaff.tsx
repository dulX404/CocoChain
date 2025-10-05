// src/components/EditStaff.tsx
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import StaffForm from "./StaffForm";
import { getStaffById, updateStaff } from "../../api/staffApi";

export default function EditStaff() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [staffData, setStaffData] = useState<any>(null);

  // Fetch staff by ID
  useEffect(() => {
    const fetchStaff = async () => {
      if (!id) return;
      try {
        const res = await getStaffById(id);
        setStaffData(res.data);
      } catch (err) {
        console.error(err);
        alert("Failed to fetch staff");
      }
    };
    fetchStaff();
  }, [id]);

  // Handle update
  const handleUpdate = async (data: any) => {
    try {
      const { staffId, _id, ...payload } = data;
      await updateStaff(id!, payload);
      alert("Staff updated successfully");
      navigate("/staff/list");
    } catch (err: any) {
      alert(JSON.stringify(err.response?.data?.errors || err.message, null, 2));
    }
  };

  // Handle cancel
  const handleCancel = () => {
    navigate("/staff/list");
  };

  if (!staffData)
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        Loading staff data...
      </div>
    );

  return (
    <div className="min-h-screen flex justify-center items-start bg-gray-50 pt-10">
      <div className="w-full max-w-[900px] bg-white p-8 rounded-2xl shadow-[0_12px_40px_rgba(2,50,35,0.75)] transition-transform duration-200 hover:scale-[1.02]">
        <h2 className="text-2xl font-bold mb-5 text-green-800">Edit Staff</h2>

        <StaffForm
          initialValues={staffData}
          onSubmit={handleUpdate}
          onCancel={handleCancel}
        />
      </div>
    </div>
  );
}
