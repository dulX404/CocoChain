import type { Request, Response } from "express";
import Payroll from "../models/payroll.js";
import { StaffModel } from "../models/Staff.js";

const ROLE_BASE: { [key: string]: number } = {
  Manager: 50000,
  Supervisor: 40000,
  Loader: 30000,
  Driver: 35000,
  Quality: 38000,
  Clerk: 32000,
  Other: 25000,
};

const ROLE_OT_RATE: { [key: string]: number } = {
  Manager: 1000,
  Supervisor: 800,
  Loader: 500,
  Driver: 600,
  Quality: 700,
  Clerk: 400,
  Other: 300,
};

// Helper to calculate payroll
const calculatePayroll = (staffRole: string, otHours = 0, penalties = 0, bonus = 0, taxRate = 0, absentDays = 0) => {
  const basicSalary = ROLE_BASE[staffRole] || 0;
  const otRate = ROLE_OT_RATE[staffRole] || 0;
  const perDaySalary = basicSalary / 30;
  const absentDeduction = perDaySalary * absentDays;
  const grossSalary = basicSalary - absentDeduction + otHours * otRate + bonus - penalties;
  const netSalary = grossSalary - grossSalary * taxRate;

  return { basicSalary, otRate, perDaySalary, netSalary };
};

// Create Payroll
export const createPayroll = async (req: Request, res: Response) => {
  try {
    const { staffId, otHours, penalties, bonus, taxRate, month, absentDays } = req.body;
    const staff = await StaffModel.findOne({ staffId });
    if (!staff) return res.status(404).json({ success: false, message: "Staff not found" });

    const existingPayroll = await Payroll.findOne({ staffId, month });
    if (existingPayroll) return res.status(400).json({ success: false, message: `Payroll for staff ${staffId} for ${month} already exists.` });

    const { basicSalary, otRate, perDaySalary, netSalary } = calculatePayroll(staff.role, otHours, penalties, bonus, taxRate, absentDays || 0);

    const payroll = new Payroll({
      staffId,
      name: staff.name,
      role: staff.role,
      month,
      basicSalary,
      otHours,
      otRate,
      penalties,
      bonus,
      taxRate,
      absentDays: absentDays || 0,
      perDaySalary,
      netSalary,
    });

    await payroll.save();
    res.status(201).json({ success: true, data: payroll });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server Error", error: err });
  }
};

// Get All Payrolls
export const getPayrolls = async (req: Request, res: Response) => {
  try {
    const { staffId } = req.query;
    let payrolls;
    if (staffId) {
      payrolls = await Payroll.find({ staffId });
    } else {
      payrolls = await Payroll.find();
    }
    res.json(payrolls);
  } catch (err) {
    res.status(500).json({ success: false, message: "Server Error", error: err });
  }
};

// Get Payroll by ID
export const getPayrollById = async (req: Request, res: Response) => {
  try {
    const payroll = await Payroll.findById(req.params.id);
    if (!payroll) return res.status(404).json({ success: false, message: "Payroll not found" });
    res.json(payroll);
  } catch (err) {
    res.status(500).json({ success: false, message: "Server Error", error: err });
  }
};

// Update Payroll
export const updatePayroll = async (req: Request, res: Response) => {
  try {
    const { staffId, otHours, penalties, bonus, taxRate, month, absentDays } = req.body;
    const staff = await StaffModel.findOne({ staffId });
    if (!staff) return res.status(404).json({ success: false, message: "Staff not found" });

    const { basicSalary, otRate, perDaySalary, netSalary } = calculatePayroll(staff.role, otHours, penalties, bonus, taxRate, absentDays || 0);

    const payroll = await Payroll.findByIdAndUpdate(
      req.params.id,
      {
        staffId,
        name: staff.name,
        role: staff.role,
        month,
        basicSalary,
        otHours,
        otRate,
        penalties,
        bonus,
        taxRate,
        absentDays: absentDays || 0,
        perDaySalary,
        netSalary,
      },
      { new: true }
    );

    if (!payroll) return res.status(404).json({ success: false, message: "Payroll not found" });
    res.json({ success: true, data: payroll });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server Error", error: err });
  }
};

// Delete Payroll
export const deletePayroll = async (req: Request, res: Response) => {
  try {
    const payroll = await Payroll.findByIdAndDelete(req.params.id);
    if (!payroll) return res.status(404).json({ success: false, message: "Payroll not found" });
    res.json({ success: true, message: "Payroll deleted" });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server Error", error: err });
  }
};

// Employee latest payroll
export const getLatestPayrollByStaff = async (req: Request, res: Response) => {
  const { staffId } = req.params;
  try {
    const payroll = await Payroll.findOne({ staffId }).sort({ month: -1 }).limit(1);
    if (!payroll) return res.status(404).json({ message: "No payroll found" });
    res.json(payroll);
  } catch (err) {
    res.status(500).json({ message: "Error fetching payroll", error: err });
  }
};
