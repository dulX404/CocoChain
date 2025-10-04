import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";

interface Payroll {
  staffId: string;
  name: string;
  role: string;
  month: string;
  basicSalary: number;
  otHours: number;
  otRate: number;
  penalties: number;
  bonus: number;
  taxRate: number;
  absentDays: number;
  perDaySalary: number;
  netSalary: number;
}

const ROLE_BASE: { [key: string]: number } = {
  Manager: 50000,
  Supervisor: 40000,
  Loader: 30000,
  Driver: 35000,
  Quality: 38000,
  Clerk: 32000,
  Other: 25000,
};

const PayrollForm = () => {
  const [form, setForm] = useState<Payroll>({
    staffId: "",
    name: "",
    role: "",
    month: "",
    basicSalary: 0,
    otHours: 0,
    otRate: 0,
    penalties: 0,
    bonus: 0,
    taxRate: 0,
    absentDays: 0,
    perDaySalary: 0,
    netSalary: 0,
  });

  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [serverError, setServerError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const navigate = useNavigate();
  const { id } = useParams();
  const currentMonth = new Date().toISOString().slice(0, 7);

  const calculateOtRate = (basicSalary: number) => {
    if (basicSalary > 150000 && basicSalary <= 233333) return 0.08;
    if (basicSalary > 233333 && basicSalary <= 275000) return 0.1;
    if (basicSalary > 275000) return 0.12;
    return 0.05;
  };

  const calculateTax = (basicSalary: number) => {
    if (basicSalary > 150000 && basicSalary <= 233333) return 0.06;
    if (basicSalary > 233333 && basicSalary <= 275000) return 0.1;
    if (basicSalary > 275000) return 0.12;
    return 0;
  };

  const calculateNetSalary = (f: Payroll) => {
    const net =
      f.basicSalary +
      f.otHours * f.otRate +
      f.bonus -
      f.penalties -
      f.absentDays * f.perDaySalary -
      f.basicSalary * f.taxRate;
    if (net < 0) {
      setErrors((prev) => ({ ...prev, netSalary: "Net Salary cannot be negative" }));
      return 0;
    } else {
      setErrors((prev) => ({ ...prev, netSalary: "" }));
      return net;
    }
  };

  useEffect(() => {
    if (id) {
      axios
        .get(`http://localhost:5000/api/payroll/${id}`)
        .then((res) => {
          const basicSalary = res.data.basicSalary || 0;
          const updated = {
            ...res.data,
            otRate: calculateOtRate(basicSalary),
            taxRate: calculateTax(basicSalary),
          };
          updated.netSalary = calculateNetSalary(updated);
          setForm(updated);
        })
        .catch(() => alert("Failed to load payroll"));
    }
  }, [id]);

  const validateField = (name: string, value: number) => {
    let error = "";
    switch (name) {
      case "otHours":
        if (value < 0) error = "OT hours cannot be negative";
        else if (value > 24) error = "OT hours cannot exceed 24";
        break;
      case "absentDays":
        if (value < 0) error = "Absent days cannot be negative";
        else if (value > 30) error = "Absent days cannot exceed 30";
        break;
      case "penalties":
      case "bonus":
        if (value < 0) error = `${name} cannot be negative`;
        break;
      case "basicSalary":
      case "perDaySalary":
        if (value < 0) error = `${name} cannot be negative`;
        break;
      case "netSalary":
        if (value < 0) error = "Net Salary cannot be negative";
        break;
    }
    setErrors((prev) => ({ ...prev, [name]: error }));
    return value;
  };

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    if (name === "staffId") {
      if (value.length > 10) {
        setErrors((prev) => ({ ...prev, staffId: "Staff ID cannot exceed 10 characters" }));
        return;
      } else {
        setErrors((prev) => ({ ...prev, staffId: "" }));
      }

      setForm((prev) => ({
        ...prev,
        staffId: value,
        name: "",
        role: "",
        basicSalary: 0,
        perDaySalary: 0,
        otRate: 0,
        taxRate: 0,
        netSalary: 0,
      }));

      if (value.startsWith("EMP")) {
        try {
          const res = await axios.get(`http://localhost:5000/api/staff/${value}`);
          const role = res.data.role;
          const basicSalary = ROLE_BASE[role] || 0;
          const perDaySalary = basicSalary / 30;
          const updated = {
            ...form,
            staffId: value,
            name: res.data.name,
            role,
            basicSalary,
            perDaySalary,
            otRate: calculateOtRate(basicSalary),
            taxRate: calculateTax(basicSalary),
          };
          updated.netSalary = calculateNetSalary(updated);
          setForm(updated);
          setErrors((prev) => ({ ...prev, staffId: "" }));
        } catch {
          setErrors((prev) => ({ ...prev, staffId: "Employee ID not found" }));
        }
      } else {
        setErrors((prev) => ({ ...prev, staffId: "Employee ID must start with 'EMP'" }));
      }
      return;
    }

    const numeric10Fields = ["penalties", "bonus"];
    const numericFields = ["otHours", "absentDays", "basicSalary", "perDaySalary"];

    if (numeric10Fields.includes(name)) {
      if (!/^\d*$/.test(value)) return;
      if (value.length > 10) return;
      const numVal = value === "" ? 0 : Number(value);
      setForm((prev) => {
        const updated = { ...prev, [name]: validateField(name, numVal) };
        updated.netSalary = calculateNetSalary(updated);
        return updated;
      });
      return;
    }

    if (numericFields.includes(name)) {
      if (!/^\d*\.?\d*$/.test(value)) return;
      let numVal = value === "" ? 0 : Number(value);
      if (name === "otHours" && numVal > 24) numVal = 24;
      if (name === "absentDays" && numVal > 30) numVal = 30;
      setForm((prev) => {
        let updated = { ...prev, [name]: validateField(name, numVal) };
        if (name === "basicSalary") {
          updated.otRate = calculateOtRate(numVal);
          updated.taxRate = calculateTax(numVal);
        }
        updated.netSalary = calculateNetSalary(updated);
        return updated;
      });
      return;
    }

    setForm((prev) => {
      const updated = { ...prev, [name]: value };
      updated.netSalary = calculateNetSalary(updated);
      return updated;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError("");
    setSuccessMessage("");
    if (Object.values(errors).some((err) => err)) return;

    try {
      if (id) {
        await axios.put(`http://localhost:5000/api/payroll/${id}`, form);
        setSuccessMessage("✅ Payroll updated successfully!");
      } else {
        await axios.post(`http://localhost:5000/api/payroll`, form);
        setSuccessMessage("✅ Payroll added successfully!");
      }

      setTimeout(() => navigate("/finance/payrolls"), 2000);
    } catch (err: any) {
      setServerError(err.response?.data?.message || "Error saving payroll");
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6 bg-green-50 rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold text-green-900 mb-4">
        {id ? "Update Payroll" : "Add Payroll"}
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col">
            <label className="font-medium text-green-800">Staff ID</label>
            <input
              type="text"
              name="staffId"
              value={form.staffId}
              onChange={handleChange}
              className="border border-green-300 p-2 rounded focus:outline-none focus:ring-2 focus:ring-green-400"
            />
            {errors.staffId && (
              <p className="text-red-500 text-sm mt-1">{errors.staffId}</p>
            )}
          </div>

          <div className="flex flex-col">
            <label className="font-medium text-green-800">Name</label>
            <input
              type="text"
              name="name"
              value={form.name}
              readOnly
              className="border border-green-200 p-2 rounded bg-green-200"
            />
          </div>

          <div className="flex flex-col">
            <label className="font-medium text-green-800">Role</label>
            <input
              type="text"
              name="role"
              value={form.role}
              readOnly
              className="border border-green-200 p-2 rounded bg-green-200"
            />
          </div>

          <div className="flex flex-col">
            <label className="font-medium text-green-800">Month</label>
            <input
              type="month"
              name="month"
              value={form.month}
              onChange={handleChange}
              min={currentMonth}
              max={currentMonth}
              className="border border-green-300 p-2 rounded focus:outline-none focus:ring-2 focus:ring-green-400"
            />
          </div>
        </div>

        {[
          "basicSalary",
          "otHours",
          "otRate",
          "penalties",
          "bonus",
          "taxRate",
          "absentDays",
          "perDaySalary",
          "netSalary",
        ].map((field) => (
          <div key={field} className="flex flex-col">
            <label className="font-medium text-green-800">{field}</label>
            <input
              type="text"
              name={field}
              value={(form as any)[field]}
              onChange={handleChange}
              readOnly={["basicSalary", "otRate", "perDaySalary", "taxRate", "netSalary"].includes(field)}
              className={`border border-green-300 p-2 rounded ${
                ["basicSalary", "otRate", "perDaySalary", "taxRate", "netSalary"].includes(field)
                  ? "bg-green-200"
                  : ""
              } focus:outline-none focus:ring-2 focus:ring-green-400`}
            />
            {errors[field] && (
              <p className="text-red-500 text-sm mt-1">{errors[field]}</p>
            )}
          </div>
        ))}

        {serverError && <p className="text-red-600 font-semibold">{serverError}</p>}
        {successMessage && (
          <p className="text-green-700 font-semibold">{successMessage}</p>
        )}

        <div className="flex gap-4 mt-4">
          <button
            type="submit"
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition"
          >
            {id ? "Update Payroll" : "Add Payroll"}
          </button>
          <button
            type="button"
            onClick={() => navigate("/finance")}
            className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500 transition"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default PayrollForm;
