import mongoose from "mongoose";

const payrollSchema = new mongoose.Schema(
  {
    staffId: { type: String, required: true },
    name: { type: String, required: true },
    role: { type: String, required: true },
    month: { type: String, required: true },
    basicSalary: { type: Number, required: true },
    otHours: { type: Number, default: 0 },
    otRate: { type: Number, default: 0 },
    penalties: { type: Number, default: 0 },
    bonus: { type: Number, default: 0 },
    taxRate: { type: Number, default: 0 },
    absentDays: { type: Number, default: 0 },
    perDaySalary: { type: Number, default: 0 },
    netSalary: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model("Payroll", payrollSchema);
