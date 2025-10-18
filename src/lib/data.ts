import type { School, Staff, Student, StaffAttendance, StudentAttendance } from './types';

// Using a Map to easily get, set, and delete items by ID.
export const schools = new Map<string, School>();
export const staff = new Map<string, Staff>();
export const students = new Map<string, Student>();
export const staffAttendance = new Map<string, StaffAttendance>();
export const studentAttendance = new Map<string, StudentAttendance>();

// Pre-populate with some data for demonstration
const schoolId = 'school-1';
schools.set(schoolId, {
  id: schoolId,
  schoolName: 'Foundation Public School',
  schoolType: 'Higher Secondary',
  semisCode: 'S-12345',
  unionCouncil: 'UC-4',
  taluka: 'Gulshan-e-Iqbal',
  district: 'Karachi East',
  province: 'Sindh',
  country: 'Pakistan',
});

const staffId1 = 'staff-1';
staff.set(staffId1, {
    id: staffId1,
    staffName: 'Junaid Ahmed',
    fatherName: 'Mr. Bashir Ali',
    category: 'Teaching',
    designation: 'Principal',
    grade: 'BPS-19',
    joiningDate: new Date('2010-08-15'),
    contactNo: '0300-1234567'
});

const studentId1 = 'student-1';
students.set(studentId1, {
    id: studentId1,
    studentName: 'Amjad Khan',
    fatherName: 'Zahid Khan',
    grNo: 'GR-2023-002',
    dob: new Date('2008-03-15'),
    caste: 'N/A',
    religion: 'Islam',
    gender: 'Male',
    admissionClass: '9th',
    admissionDate: new Date('2023-04-12'),
});
