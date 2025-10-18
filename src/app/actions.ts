"use server";

import { revalidatePath } from "next/cache";
import { schools, staff, students, staffAttendance, studentAttendance } from "@/lib/data";
import type { School, Staff, Student, StaffAttendance, StudentAttendance } from "@/lib/types";
import { z } from "zod";

const schoolSchema = z.object({
  schoolName: z.string(),
  schoolType: z.enum([
    "Primary",
    "Elementary",
    "Secondary",
    "Higher Secondary",
  ]),
  semisCode: z.string(),
  unionCouncil: z.string(),
  taluka: z.string(),
  district: z.string(),
  province: z.string(),
  country: z.string(),
});

const staffSchema = z.object({
    staffName: z.string().min(3, "Staff name is required"),
    fatherName: z.string().min(3, "Father name is required"),
    category: z.enum(["Teaching", "Non-Teaching"]),
    designation: z.string().min(1, "Designation is required"),
    grade: z.string().min(1, "Grade is required"),
    joiningDate: z.date({ required_error: "Joining date is required" }),
    contactNo: z.string().min(1, "Contact number is required"),
});

const studentSchema = z.object({
    studentName: z.string().min(3, "Student name is required"),
    fatherName: z.string().min(3, "Father name is required"),
    grNo: z.string().min(1, "GR No. is required"),
    dob: z.date({ required_error: "Date of birth is required" }),
    caste: z.string().min(1, "Caste is required"),
    religion: z.string().min(1, "Religion is required"),
    gender: z.enum(["Male", "Female", "Other"]),
    admissionClass: z.string().min(1, "Admission class is required"),
    admissionDate: z.date({ required_error: "Admission date is required" }),
});

const staffAttendanceSchema = z.object({
    staffId: z.string(),
    date: z.date(),
    status: z.enum(['Present', 'Absent', 'Leave']),
});

const studentAttendanceSchema = z.object({
    studentId: z.string(),
    date: z.date(),
    status: z.enum(['Present', 'Absent', 'Leave']),
});


// Simulate async operation
const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

// School Actions
export async function getSchools(): Promise<School[]> {
  await delay(500);
  return Array.from(schools.values());
}

export async function addSchool(data: Omit<School, "id">) {
  const parsedData = schoolSchema.parse(data);
  const id = `school-${Date.now()}`;
  const newSchool = { id, ...parsedData };
  schools.set(id, newSchool);
  revalidatePath("/school");
  await delay(500);
}

export async function updateSchool(data: School) {
  const parsedData = schoolSchema.parse({
    schoolName: data.schoolName,
    schoolType: data.schoolType,
    semisCode: data.semisCode,
    unionCouncil: data.unionCouncil,
    taluka: data.taluka,
    district: data.district,
    province: data.province,
    country: data.country,
  });
  if (schools.has(data.id)) {
    schools.set(data.id, { id: data.id, ...parsedData });
    revalidatePath("/school");
    await delay(500);
  } else {
    throw new Error("School not found");
  }
}

export async function deleteSchool(id: string) {
  if (schools.has(id)) {
    schools.delete(id);
    revalidatePath("/school");
    await delay(500);
  } else {
    throw new Error("School not found");
  }
}

// Staff Actions
export async function getStaff(): Promise<Staff[]> {
    await delay(500);
    return Array.from(staff.values());
}

export async function addStaff(data: Omit<Staff, "id">) {
    const parsedData = staffSchema.parse(data);
    const id = `staff-${Date.now()}`;
    const newStaff = { id, ...parsedData };
    staff.set(id, newStaff);
    revalidatePath("/staff");
    await delay(500);
}

export async function updateStaff(data: Staff) {
    const parsedData = staffSchema.parse({
        staffName: data.staffName,
        fatherName: data.fatherName,
        category: data.category,
        designation: data.designation,
        grade: data.grade,
        joiningDate: data.joiningDate,
        contactNo: data.contactNo,
    });
    if (staff.has(data.id)) {
        staff.set(data.id, { id: data.id, ...parsedData });
        revalidatePath("/staff");
        await delay(500);
    } else {
        throw new Error("Staff not found");
    }
}

export async function deleteStaff(id: string) {
    if (staff.has(id)) {
        staff.delete(id);
        revalidatePath("/staff");
        await delay(500);
    } else {
        throw new Error("Staff not found");
    }
}
  
// Student Actions
export async function getStudents(): Promise<Student[]> {
    await delay(500);
    return Array.from(students.values());
}

export async function addStudent(data: Omit<Student, "id">) {
    const parsedData = studentSchema.parse(data);
    const id = `student-${Date.now()}`;
    const newStudent = { id, ...parsedData };
    students.set(id, newStudent);
    revalidatePath("/students");
    await delay(500);
}

export async function updateStudent(data: Student) {
    const parsedData = studentSchema.parse({
        studentName: data.studentName,
        fatherName: data.fatherName,
        grNo: data.grNo,
        dob: data.dob,
        caste: data.caste,
        religion: data.religion,
        gender: data.gender,
        admissionClass: data.admissionClass,
        admissionDate: data.admissionDate,
    });
    if (students.has(data.id)) {
        students.set(data.id, { id: data.id, ...parsedData });
        revalidatePath("/students");
        await delay(500);
    } else {
        throw new Error("Student not found");
    }
}

export async function deleteStudent(id: string) {
    if (students.has(id)) {
        students.delete(id);
        revalidatePath("/students");
        await delay(500);
    } else {
        throw new Error("Student not found");
    }
}

// Attendance Actions
export async function getStaffAttendanceForDate(date: Date): Promise<StaffAttendance[]> {
    await delay(200);
    const dateString = date.toISOString().split('T')[0];
    return Array.from(staffAttendance.values()).filter(att => att.date.toISOString().split('T')[0] === dateString);
}

export async function markStaffAttendance(data: Omit<StaffAttendance, "id">[]) {
    const parsedData = z.array(staffAttendanceSchema).parse(data);
    parsedData.forEach(item => {
        const dateString = item.date.toISOString().split('T')[0];
        const existingEntry = Array.from(staffAttendance.values()).find(att => att.staffId === item.staffId && att.date.toISOString().split('T')[0] === dateString);

        if (existingEntry) {
            staffAttendance.set(existingEntry.id, { ...existingEntry, status: item.status });
        } else {
            const id = `staff-att-${Date.now()}-${Math.random()}`;
            staffAttendance.set(id, { id, ...item });
        }
    });
    revalidatePath("/attendance/staff");
    await delay(500);
}


export async function getStudentAttendanceForDate(date: Date): Promise<StudentAttendance[]> {
    await delay(200);
    const dateString = date.toISOString().split('T')[0];
    return Array.from(studentAttendance.values()).filter(att => att.date.toISOString().split('T')[0] === dateString);
}

export async function markStudentAttendance(data: Omit<StudentAttendance, "id">[]) {
    const parsedData = z.array(studentAttendanceSchema).parse(data);
    parsedData.forEach(item => {
        const dateString = item.date.toISOString().split('T[0]')[0];
        const existingEntry = Array.from(studentAttendance.values()).find(att => att.studentId === item.studentId && att.date.toISOString().split('T')[0] === dateString);

        if (existingEntry) {
            studentAttendance.set(existingEntry.id, { ...existingEntry, status: item.status });
        } else {
            const id = `student-att-${Date.now()}-${Math.random()}`;
            studentAttendance.set(id, { id, ...item });
        }
    });
    revalidatePath("/attendance/students");
    await delay(500);
}