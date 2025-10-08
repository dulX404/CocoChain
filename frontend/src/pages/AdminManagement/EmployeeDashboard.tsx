import React, { useState, useEffect } from "react";
import { getEmployees, addEmployee, editEmployee, deleteEmployee } from "../../api/userApi";
import { User, Edit2, Trash2, PlusCircle } from "lucide-react";

interface Employee {
  _id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
}

const roles = ["user", "buyer", "admin", "InventoryManager", "OperationsManager", "FinanceManager", "Driver"];

const EmployeeDashboard: React.FC = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [roleFilter, setRoleFilter] = useState<string>("");
  const [searchName, setSearchName] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    role: ""
  });

  const [editingId, setEditingId] = useState<string | null>(null);

  /**
   * Validates if input contains only numeric characters
   */
  const isNumeric = (value: string): boolean => {
    return /^\d*$/.test(value);
  };

  /**
   * Validates email format
   */
  const isEmailValid = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  /**
   * Validates phone is exactly 10 numeric digits
   */
  const isPhoneValid = (phone: string): boolean => {
    return phone.length === 10 && isNumeric(phone);
  };

  /**
   * Validates password strength (min 6 characters)
   */
  const isPasswordValid = (password: string): boolean => {
    return password.length >= 6;
  };

  /**
   * Validates if passwords match
   */
  const doPasswordsMatch = (): boolean => {
    return formData.password === formData.confirmPassword;
  };

  /**
   * Validates entire form before submission
   */
  const validateForm = (): boolean => {
    if (!formData.name.trim()) {
      setError("Name is required");
      return false;
    }

    if (!isEmailValid(formData.email)) {
      setError("Please enter a valid email address");
      return false;
    }

    if (!isPhoneValid(formData.phone)) {
      setError("Phone must be exactly 10 digits");
      return false;
    }

    if (!formData.role) {
      setError("Please select a role");
      return false;
    }

    if (!editingId) {
      if (!isPasswordValid(formData.password)) {
        setError("Password must be at least 6 characters");
        return false;
      }

      if (!doPasswordsMatch()) {
        setError("Passwords do not match");
        return false;
      }
    }

    return true;
  };

  /**
   * Fetches employees from API with filters
   */
  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const res = await getEmployees(roleFilter, searchName);
      setEmployees(res.data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchEmployees();
  }, [roleFilter, searchName]);

  /**
   * Handles form input changes with validation
   */
  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;

    // Clear error when user types
    if (error) setError("");

    // Special validation for phone - only numbers, max 10 digits
    if (name === "phone") {
      if (!isNumeric(value)) return;
      if (value.length > 10) return;
    }

    setFormData({ ...formData, [name]: value });
  };

  /**
   * Handles add or update employee submission
   */
  const handleAddOrUpdate = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      if (editingId) {
        await editEmployee(editingId, formData);
      } else {
        await addEmployee(formData);
      }
      setFormData({ 
        name: "", 
        email: "", 
        phone: "", 
        password: "", 
        confirmPassword: "",
        role: "" 
      });
      setEditingId(null);
      setError("");
      fetchEmployees();
    } catch (err: any) {
      setError(err.response?.data?.message || "Operation failed");
      console.error(err);
    }
  };

  /**
   * Populates form with employee data for editing
   */
  const handleEdit = (employee: Employee) => {
    setFormData({
      name: employee.name,
      email: employee.email,
      phone: employee.phone,
      password: "",
      confirmPassword: "",
      role: employee.role
    });
    setEditingId(employee._id);
    setError("");
  };

  /**
   * Cancels edit mode and resets form
   */
  const handleCancelEdit = () => {
    setFormData({ 
      name: "", 
      email: "", 
      phone: "", 
      password: "", 
      confirmPassword: "",
      role: "" 
    });
    setEditingId(null);
    setError("");
  };

  /**
   * Deletes employee after confirmation
   */
  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this employee?")) return;
    try {
      await deleteEmployee(id);
      fetchEmployees();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 flex items-center gap-2">
        <User /> Employee Dashboard
      </h1>

      {/* Filters */}
      <div className="flex gap-4 mb-6 flex-wrap">
        <select
          className="border p-2 rounded"
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
        >
          <option value="">All Roles</option>
          {roles.map((role) => (
            <option key={role} value={role}>{role}</option>
          ))}
        </select>

        <input
          type="text"
          placeholder="Search by name..."
          className="border p-2 rounded flex-grow"
          value={searchName}
          onChange={(e) => setSearchName(e.target.value)}
        />
      </div>

      {/* Employee Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-green-50">
              <th className="border px-4 py-2">Name</th>
              <th className="border px-4 py-2">Email</th>
              <th className="border px-4 py-2">Phone</th>
              <th className="border px-4 py-2">Role</th>
              <th className="border px-4 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} className="text-center py-4">Loading...</td></tr>
            ) : employees.length === 0 ? (
              <tr><td colSpan={5} className="text-center py-4">No employees found.</td></tr>
            ) : (
              employees.map((emp) => (
                <tr key={emp._id} className="hover:bg-gray-50">
                  <td className="border px-4 py-2">{emp.name}</td>
                  <td className="border px-4 py-2">{emp.email}</td>
                  <td className="border px-4 py-2">{emp.phone}</td>
                  <td className="border px-4 py-2">{emp.role}</td>
                  <td className="border px-4 py-2">
                    <div className="flex gap-2 justify-center">
                      <button 
                        onClick={() => handleEdit(emp)} 
                        className="p-1 text-blue-500 hover:text-blue-700 transition"
                        title="Edit employee"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button 
                        onClick={() => handleDelete(emp._id)} 
                        className="p-1 text-red-500 hover:text-red-700 transition"
                        title="Delete employee"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Form */}
      <div className="mt-8 border p-6 rounded shadow-lg bg-white max-w-2xl">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <PlusCircle /> {editingId ? "Edit Employee" : "Add Employee"}
        </h2>

        {/* Error Message */}
        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">
            {error}
          </div>
        )}

        <form className="flex flex-col gap-4" onSubmit={handleAddOrUpdate}>
          {/* Name */}
          <div>
            <label className="block text-sm font-medium mb-1">
              Name <span className="text-red-500">*</span>
            </label>
            <input
              name="name"
              placeholder="Enter full name"
              value={formData.name}
              onChange={handleFormChange}
              className="w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-green-400"
              required
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium mb-1">
              Email <span className="text-red-500">*</span>
            </label>
            <input
              name="email"
              type="email"
              placeholder="Enter email address"
              value={formData.email}
              onChange={handleFormChange}
              className="w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-green-400"
              required
            />
          </div>

          {/* Phone */}
          <div>
            <label className="block text-sm font-medium mb-1">
              Phone <span className="text-red-500">*</span>
            </label>
            <input
              name="phone"
              type="text"
              inputMode="numeric"
              placeholder="Enter 10-digit phone number"
              value={formData.phone}
              onChange={handleFormChange}
              maxLength={10}
              className="w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-green-400"
              required
            />
            <p className="text-sm text-gray-500 mt-1">
              {formData.phone.length}/10 digits
            </p>
          </div>

          {/* Password (only for new employees) */}
          {!editingId && (
            <>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Password <span className="text-red-500">*</span>
                </label>
                <input
                  name="password"
                  type="password"
                  placeholder="Enter password (min 6 characters)"
                  value={formData.password}
                  onChange={handleFormChange}
                  className="w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-green-400"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Confirm Password <span className="text-red-500">*</span>
                </label>
                <input
                  name="confirmPassword"
                  type="password"
                  placeholder="Re-enter password"
                  value={formData.confirmPassword}
                  onChange={handleFormChange}
                  className="w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-green-400"
                  required
                />
                {formData.confirmPassword && !doPasswordsMatch() && (
                  <p className="text-sm text-red-500 mt-1">Passwords do not match</p>
                )}
              </div>
            </>
          )}

          {/* Role */}
          <div>
            <label className="block text-sm font-medium mb-1">
              Role <span className="text-red-500">*</span>
            </label>
            <select
              name="role"
              value={formData.role}
              onChange={handleFormChange}
              className="w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-green-400"
              required
            >
              <option value="">Select Role</option>
              {roles.map((role) => (
                <option key={role} value={role}>{role}</option>
              ))}
            </select>
          </div>

          {/* Buttons */}
          <div className="flex gap-3">
            {editingId && (
              <button 
                type="button"
                onClick={handleCancelEdit}
                className="flex-1 bg-gray-300 text-gray-800 p-2 rounded hover:bg-gray-400 transition"
              >
                Cancel
              </button>
            )}
            <button 
              type="submit" 
              className="flex-1 bg-green-500 text-white p-2 rounded hover:bg-green-600 transition"
            >
              {editingId ? "Update Employee" : "Add Employee"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EmployeeDashboard;