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

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    role: ""
  });

  const [editingId, setEditingId] = useState<string | null>(null);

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

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAddOrUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await editEmployee(editingId, formData); // updated function name here
      } else {
        await addEmployee(formData);
      }
      setFormData({ name: "", email: "", phone: "", password: "", role: "" });
      setEditingId(null);
      fetchEmployees();
    } catch (err) {
      console.error(err);
    }
  };

  const handleEdit = (employee: Employee) => {
    setFormData({
      name: employee.name,
      email: employee.email,
      phone: employee.phone,
      password: "",
      role: employee.role
    });
    setEditingId(employee._id);
  };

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
              <tr key={emp._id}>
                <td className="border px-4 py-2">{emp.name}</td>
                <td className="border px-4 py-2">{emp.email}</td>
                <td className="border px-4 py-2">{emp.phone}</td>
                <td className="border px-4 py-2">{emp.role}</td>
                <td className="border px-4 py-2 flex gap-2">
                  <button onClick={() => handleEdit(emp)} className="p-1 text-blue-500">
                    <Edit2 size={18} />
                  </button>
                  <button onClick={() => handleDelete(emp._id)} className="p-1 text-red-500">
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* Add/Edit Form */}
      <div className="mt-8 border p-4 rounded shadow-lg bg-white">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <PlusCircle /> {editingId ? "Edit Employee" : "Add Employee"}
        </h2>
        <form className="flex flex-col gap-4" onSubmit={handleAddOrUpdate}>
          <input
            name="name"
            placeholder="Name"
            value={formData.name}
            onChange={handleFormChange}
            className="border p-2 rounded"
            required
          />
          <input
            name="email"
            type="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleFormChange}
            className="border p-2 rounded"
            required
          />
          <input
            name="phone"
            placeholder="Phone"
            value={formData.phone}
            onChange={handleFormChange}
            className="border p-2 rounded"
            required
          />
          {!editingId && (
            <input
              name="password"
              type="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleFormChange}
              className="border p-2 rounded"
              required
            />
          )}
          <select
            name="role"
            value={formData.role}
            onChange={handleFormChange}
            className="border p-2 rounded"
            required
          >
            <option value="">Select Role</option>
            {roles.map((role) => (
              <option key={role} value={role}>{role}</option>
            ))}
          </select>
          <button type="submit" className="bg-green-500 text-white p-2 rounded hover:bg-green-600 transition">
            {editingId ? "Update Employee" : "Add Employee"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default EmployeeDashboard;
