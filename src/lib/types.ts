export type School = {
  id: string;
  schoolType: 'Primary' | 'Elementary' | 'Secondary' | 'Higher Secondary';
  schoolName: string;
  semisCode: string;
  unionCouncil: string;
  taluka: string;
  district: string;
  province: string;
  country: string;
};

export type Staff = {
  id: string;
  staffName: string;
  fatherName: string;
  category: 'Teaching' | 'Non-Teaching';
  designation: string;
  grade: string;
  joiningDate: Date;
  contactNo: string;
};

export type Student = {
  id: string;
  studentName: string;
  fatherName: string;
  grNo: string;
  dob: Date;
  caste: string;
  religion: string;
  gender: 'Male' | 'Female' | 'Other';
  admissionClass: string;
  admissionDate: Date;
  leavingDate?: Date;
  leavingReason?: string;
};

export type StaffAttendance = {
    id: string;
    staffId: string;
    date: Date;
    status: 'Present' | 'Absent' | 'Leave';
};

export type StudentAttendance = {
    id: string;
    studentId: string;
    date: Date;
    status: 'Present' | 'Absent' | 'Leave';
};
