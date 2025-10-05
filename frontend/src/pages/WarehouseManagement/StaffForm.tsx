// src/components/StaffForm.tsx
import { useState, useEffect } from "react";

interface StaffFormProps {
  initialValues?: any;
  onSubmit: (data: any) => void;
  onCancel?: () => void;
}

export default function StaffForm({ initialValues, onSubmit, onCancel }: StaffFormProps) {
  const [staff, setStaff] = useState({
    staffId: "EMP-",
    name: "",
    address: "",
    dateJoined: "",
    role: "",
    tasksAssigned: [] as string[],
    phone: "0",
    email: "",
    notes: "",
    active: true,
    _id: undefined as any,
  });

  useEffect(() => {
    if (initialValues) {
      setStaff({
        staffId: initialValues.staffId ?? "EMP-",
        name: initialValues.name ?? "",
        address: initialValues.address ?? "",
        dateJoined: initialValues.dateJoined
          ? new Date(initialValues.dateJoined).toISOString().slice(0, 10)
          : "",
        role: initialValues.role ?? "",
        tasksAssigned: Array.isArray(initialValues.tasksAssigned)
          ? initialValues.tasksAssigned
          : initialValues.tasksAssigned
          ? String(initialValues.tasksAssigned).split(",").map((t: string) => t.trim())
          : [],
        phone: initialValues.phone ?? "0",
        email: initialValues.email ?? "",
        notes: initialValues.notes ?? "",
        active: typeof initialValues.active === "boolean" ? initialValues.active : true,
        _id: initialValues._id ?? initialValues.id ?? undefined,
      });
    }
  }, [initialValues]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;

    if (type === "checkbox") {
      setStaff({ ...staff, [name]: (e.target as HTMLInputElement).checked });
    } else if (name === "staffId") {
      const digits = value.replace(/\D/g, "");
      setStaff({ ...staff, staffId: "EMP-" + digits });
    } else if (name === "name") {
      const lettersOnly = value.replace(/[^A-Za-z\s]/g, "");
      setStaff({ ...staff, name: lettersOnly });
    } else if (name === "phone") {
      let digits = value.replace(/\D/g, "");
      if (!digits.startsWith("0")) digits = "0" + digits;
      if (digits.length > 10) digits = digits.slice(0, 10);
      setStaff({ ...staff, phone: digits });
    } else if (name === "tasksAssigned") {
      setStaff({ ...staff, tasksAssigned: value.split(",").map((t) => t.trim()) });
    } else {
      setStaff({ ...staff, [name]: value });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!staff.email.includes("@")) {
      alert("Please enter a valid email address.");
      return;
    }

    if (staff.phone.length !== 10) {
      alert("Phone number must be exactly 10 digits.");
      return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const chosen = staff.dateJoined ? new Date(staff.dateJoined) : null;
    if (chosen && chosen > today) {
      alert("Date Joined cannot be in the future. Please select today or a past date.");
      return;
    }

    onSubmit(staff);
  };

  const isEdit = !!initialValues;
  const todayString = new Date().toISOString().split("T")[0];

  return (
    <form
      id="staff-form"
      onSubmit={handleSubmit}
      className="w-full space-y-4"
    >
      {/* Staff ID */}
      <div>
        <label className="block mb-1 font-semibold text-green-700">Staff ID</label>
        <input
          name="staffId"
          value={staff.staffId}
          onChange={handleChange}
          placeholder="EMP-001"
          className={`w-full p-3 mb-4 rounded-lg border border-gray-300 outline-none focus:border-green-700 focus:ring-2 focus:ring-green-200 transition ${
            isEdit ? "bg-gray-100 cursor-not-allowed" : "bg-white"
          }`}
          readOnly={isEdit}
        />
      </div>

      {/* Name */}
      <div>
        <label className="block mb-1 font-semibold text-green-700">Name</label>
        <input
          name="name"
          value={staff.name}
          onChange={handleChange}
          placeholder="John Doe"
          required
          className="w-full p-3 mb-4 rounded-lg border border-gray-300 outline-none focus:border-green-700 focus:ring-2 focus:ring-green-200 transition"
        />
      </div>

      {/* Address */}
      <div>
        <label className="block mb-1 font-semibold text-green-700">Address</label>
        <input
          name="address"
          value={staff.address}
          onChange={handleChange}
          placeholder="Colombo, Sri Lanka"
          required
          className="w-full p-3 mb-4 rounded-lg border border-gray-300 outline-none focus:border-green-700 focus:ring-2 focus:ring-green-200 transition"
        />
      </div>

      {/* Date Joined */}
      <div>
        <label className="block mb-1 font-semibold text-green-700">Date Joined</label>
        <input
          type="date"
          name="dateJoined"
          value={staff.dateJoined}
          onChange={handleChange}
          max={todayString}
          className="w-full p-3 mb-4 rounded-lg border border-gray-300 outline-none focus:border-green-700 focus:ring-2 focus:ring-green-200 transition"
        />
      </div>

      {/* Role */}
      <div>
        <label className="block mb-1 font-semibold text-green-700">Role</label>
        <select
          name="role"
          value={staff.role}
          onChange={handleChange}
          required
          className="w-full p-3 mb-4 rounded-lg border border-gray-300 outline-none focus:border-green-700 focus:ring-2 focus:ring-green-200 transition bg-white"
        >
          <option value="">Select role</option>
          {["Manager", "Supervisor", "Loader", "Driver", "Clerk", "Stock manager", "Other"].map(
            (r) => (
              <option key={r} value={r}>
                {r}
              </option>
            )
          )}
        </select>
      </div>

      {/* Tasks Assigned */}
      <div>
        <label className="block mb-1 font-semibold text-green-700">Tasks Assigned (comma separated)</label>
        <input
          name="tasksAssigned"
          value={staff.tasksAssigned.join(", ")}
          onChange={handleChange}
          placeholder="Task1, Task2"
          className="w-full p-3 mb-4 rounded-lg border border-gray-300 outline-none focus:border-green-700 focus:ring-2 focus:ring-green-200 transition"
        />
      </div>

      {/* Phone */}
      <div>
        <label className="block mb-1 font-semibold text-green-700">Phone</label>
        <input
          name="phone"
          value={staff.phone}
          onChange={handleChange}
          placeholder="07xxxxxxxx"
          className="w-full p-3 mb-4 rounded-lg border border-gray-300 outline-none focus:border-green-700 focus:ring-2 focus:ring-green-200 transition"
        />
      </div>

      {/* Email */}
      <div>
        <label className="block mb-1 font-semibold text-green-700">Email</label>
        <input
          name="email"
          value={staff.email}
          onChange={handleChange}
          placeholder="john@example.com"
          className="w-full p-3 mb-4 rounded-lg border border-gray-300 outline-none focus:border-green-700 focus:ring-2 focus:ring-green-200 transition"
        />
      </div>

      {/* Notes */}
      <div>
        <label className="block mb-1 font-semibold text-green-700">Notes</label>
        <textarea
          name="notes"
          value={staff.notes}
          onChange={handleChange}
          placeholder="Additional notes"
          className="w-full p-3 mb-4 rounded-lg border border-gray-300 outline-none focus:border-green-700 focus:ring-2 focus:ring-green-200 transition min-h-[80px]"
        />
      </div>

      {/* Active */}
      <div className="flex items-center gap-2 mb-4">
        <input
          id="active"
          type="checkbox"
          name="active"
          checked={staff.active}
          onChange={handleChange}
          className="w-5 h-5"
        />
        <label htmlFor="active" className="font-semibold cursor-pointer text-green-700">
          Active
        </label>
      </div>

      {/* Buttons */}
      <div className="flex justify-between mt-5 gap-4">
        <button
          type="submit"
          className="w-[48%] bg-green-800 text-white font-bold py-3 rounded-lg transition transform hover:scale-105 hover:opacity-90"
        >
          Submit
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="w-[48%] bg-red-600 text-white font-bold py-3 rounded-lg transition transform hover:scale-105 hover:opacity-90"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
