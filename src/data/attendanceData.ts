import { EMPLOYEES } from "./hrData";

export interface DailyRecord {
  id: string; // #UD11
  empId: string;
  name: string;
  role: string;
  clockIn: string; // "09:00 (GMT+6)" or "-"
  clockOut: string; // "15:17 (GMT+6)" or "-"
  workingHours: string; // "6h 17m" or "-"
  shift: "Day" | "Night" | "Evening";
  status: "Present" | "Absent" | "Late";
}

export interface MonthlyRecord {
  id: string;
  empId: string;
  name: string;
  workingDays: number;
  presentDays: number;
  absentDays: number;
  shift: "Day" | "Night";
  type: "Paid" | "Unpaid";
}

export interface LeaveRecord {
  id: string;
  empId: string;
  name: string;
  leaveType: "Casual Leave" | "Sick Leave" | "Annual Leave" | "Maternity Leave";
  from: string;
  to: string;
  days: number;
  type: "Paid" | "Un Paid";
  status: "Approved" | "Reject" | "Pending";
}

export interface OvertimeRecord {
  id: string;
  empId: string;
  name: string;
  date: string;
  department: string;
  totalDays: number;
  workingHours: string; // "60h"
  type: "Paid" | "Unpaid";
  status: "Approved" | "Reject" | "Pending";
}

export interface ShiftRecord {
  id: string;
  empId: string;
  name: string;
  sun: "Day" | "Night" | "Off";
  mon: "Day" | "Night" | "Off";
  tue: "Day" | "Night" | "Off";
  wed: "Day" | "Night" | "Off";
  thur: "Day" | "Night" | "Off";
  fri: "Day" | "Night" | "Off";
  weekly: string; // "6 Day"
}

// Generate seeded data based on EMPLOYEES
export const INITIAL_DAILY_ATTENDANCE: DailyRecord[] = EMPLOYEES.slice(0, 24).map((e, idx) => {
  const isAbsent = idx % 4 === 2;
  return {
    id: `#UD${String(11 + idx).padStart(2, "0")}`,
    empId: e.id,
    name: e.name,
    role: e.role,
    clockIn: isAbsent ? "-" : "09:00 (GMT+6)",
    clockOut: isAbsent ? "-" : "15:17 (GMT+6)",
    workingHours: isAbsent ? "-" : "6h 17m",
    shift: "Day",
    status: isAbsent ? "Absent" : "Present",
  };
});

export const INITIAL_MONTHLY_ATTENDANCE: MonthlyRecord[] = EMPLOYEES.slice(0, 24).map((e, idx) => {
  const isUnpaid = idx % 3 === 2;
  const absent = isUnpaid ? 4 : 3;
  return {
    id: `#UD${String(11 + idx).padStart(2, "0")}`,
    empId: e.id,
    name: e.name,
    workingDays: 26,
    presentDays: 26 - absent,
    absentDays: absent,
    shift: "Day",
    type: isUnpaid ? "Unpaid" : "Paid",
  };
});

export const INITIAL_LEAVES: LeaveRecord[] = EMPLOYEES.slice(0, 20).map((e, idx) => {
  const types: LeaveRecord["leaveType"][] = [
    "Casual Leave",
    "Sick Leave",
    "Casual Leave",
    "Sick Leave",
    "Annual Leave",
  ];
  const isRejected = idx % 3 === 2;
  const isAnnual = idx % 4 === 0;
  return {
    id: `#UD${String(11 + idx).padStart(2, "0")}`,
    empId: e.id,
    name: e.name,
    leaveType: isAnnual ? "Annual Leave" : types[idx % types.length],
    from: "16-03-2025",
    to: "20-03-2025",
    days: 4,
    type: isAnnual ? "Paid" : "Un Paid",
    status: isRejected ? "Reject" : "Approved",
  };
});

export const INITIAL_OVERTIME: OvertimeRecord[] = EMPLOYEES.slice(0, 20).map((e, idx) => {
  const isRejected = idx % 2 === 1;
  return {
    id: `#UD${String(11 + idx).padStart(2, "0")}`,
    empId: e.id,
    name: e.name,
    date: "16-03-2025",
    department: e.dept === "Design" ? "UI/UX Designer" : e.dept === "Engineering" ? "Developer" : e.dept,
    totalDays: 15,
    workingHours: "60h",
    type: "Paid",
    status: isRejected ? "Reject" : "Approved",
  };
});

export const INITIAL_SHIFTS: ShiftRecord[] = EMPLOYEES.slice(0, 20).map((e, idx) => {
  return {
    id: `#UD${String(11 + idx).padStart(2, "0")}`,
    empId: e.id,
    name: e.name,
    sun: "Day",
    mon: "Day",
    tue: "Day",
    wed: "Day",
    thur: "Day",
    fri: "Off",
    weekly: "6 Day",
  };
});
