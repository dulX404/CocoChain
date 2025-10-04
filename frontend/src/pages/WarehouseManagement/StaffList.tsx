// src/components/StaffList.tsx
import { useEffect, useState } from "react";
import { getAllStaff, deleteStaff } from "../../api/staffApi";
import { useNavigate } from "react-router-dom";

export default function StaffList() {
  const [staffs, setStaffs] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [active, setActive] = useState<string | "">("");
  const navigate = useNavigate();

  const fetchStaff = async (params?: any) => {
    try {
      const res = await getAllStaff(params);
      setStaffs(res.data.data);
    } catch (err) {
      console.error("Failed to fetch staff", err);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, []);

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this staff?")) {
      try {
        await deleteStaff(id);
        fetchStaff({ search, role, active });
      } catch (err) {
        console.error("Failed to delete staff", err);
      }
    }
  };

  const handleEdit = (id: string) => {
    navigate(`/staff/edit/${id}`);
  };

  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchStaff({
        search: search.trim() || undefined,
        role: role || undefined,
        active: active === "" ? undefined : active,
      });
    }, 300);
    return () => clearTimeout(timeout);
  }, [search, role, active]);

  return (
    <div className="min-h-screen bg-[#f9fafb] p-8 ml-[280px] font-sans">
      <div className="bg-white p-8 rounded-xl max-w-[1200px] mx-auto shadow-[0_10px_30px_rgba(6,95,70,0.4)]">
        <h2 className="text-2xl font-bold mb-5 text-[#065f46]">Staff List</h2>

        {/* Search & Filters */}
        <div className="flex flex-wrap gap-3 mb-6">
          <input
            type="text"
            placeholder="🔍 Search by name, ID, role..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-grow p-3 rounded-lg border border-gray-300 shadow-sm text-sm focus:outline-none focus:border-green-500"
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="p-3 rounded-lg border border-gray-300 shadow-sm text-sm w-52 focus:outline-none focus:border-green-500"
          >
            <option value="">All Roles</option>
            <option value="Manager">Manager</option>
            <option value="Supervisor">Supervisor</option>
            <option value="Loader">Loader</option>
            <option value="Driver">Driver</option>
            <option value="Clerk">Clerk</option>
            <option value="Stock manager">Stock manager</option>
            <option value="Other">Other</option>
          </select>
          <select
            value={active}
            onChange={(e) => setActive(e.target.value)}
            className="p-3 rounded-lg border border-gray-300 shadow-sm text-sm w-52 focus:outline-none focus:border-green-500"
          >
            <option value="">All Status</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>
        </div>

        {/* Staff Table */}
        <div className="overflow-x-auto rounded-lg shadow-[0_4px_12px_rgba(0,0,0,0.25)] h-[700px]">
          <table className="w-full border-collapse text-sm">
            <thead className="sticky top-0 bg-[#065f46] text-white z-10">
              <tr>
                <th className="text-left px-4 py-3">Staff ID</th>
                <th className="text-left px-4 py-3">Name</th>
                <th className="text-left px-4 py-3">Address</th>
                <th className="text-left px-4 py-3">Date Joined</th>
                <th className="text-left px-4 py-3">Role</th>
                <th className="text-left px-4 py-3">Tasks Assigned</th>
                <th className="text-left px-4 py-3">Phone</th>
                <th className="text-left px-4 py-3">Email</th>
                <th className="text-left px-4 py-3">Notes</th>
                <th className="text-left px-4 py-3">Active</th>
                <th className="text-left px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {staffs.length === 0 && (
                <tr>
                  <td colSpan={11} className="text-center p-4">
                    No staff records found.
                  </td>
                </tr>
              )}
              {staffs.map((s, index) => (
                <tr
                  key={s._id}
                  className={`transition-colors ${
                    index % 2 === 0 ? "bg-[#f9fafb]" : "bg-white"
                  } hover:bg-[#e6fffa]`}
                >
                  <td className="px-4 py-3">{s.staffId}</td>
                  <td className="px-4 py-3">{s.name}</td>
                  <td className="px-4 py-3">{s.address}</td>
                  <td className="px-4 py-3">
                    {s.dateJoined ? new Date(s.dateJoined).toLocaleDateString() : ""}
                  </td>
                  <td className="px-4 py-3">{s.role}</td>
                  <td className="px-4 py-3">{s.tasksAssigned?.join(", ")}</td>
                  <td className="px-4 py-3">{s.phone}</td>
                  <td className="px-4 py-3">{s.email}</td>
                  <td className="px-4 py-3">{s.notes}</td>
                  <td className="px-4 py-3">{s.active ? "Yes" : "No"}</td>
                  <td className="px-4 py-3 flex gap-2 flex-wrap">
                    <button
                      className="bg-green-500 text-white px-4 py-2 rounded-lg font-semibold shadow-md hover:bg-green-600 hover:scale-105 transition-transform w-[80px]"
                      onClick={() => handleEdit(s._id)}
                    >
                      Edit
                    </button>
                    <button
                      className="bg-red-500 text-white px-4 py-2 rounded-lg font-semibold shadow-md hover:bg-red-700 hover:scale-105 transition-transform"
                      onClick={() => handleDelete(s._id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
