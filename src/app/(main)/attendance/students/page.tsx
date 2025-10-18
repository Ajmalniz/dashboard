
"use client";

import React, { useState, useTransition, useEffect } from "react";
import { PageHeader } from "@/components/page-header";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DatePicker } from "@/components/ui/date-picker";
import { getStudents, getStudentAttendanceForDate, markStudentAttendance } from "@/app/actions";
import { Student, StudentAttendance } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

export default function StudentAttendancePage() {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [students, setStudents] = useState<Student[]>([]);
  const [attendance, setAttendance] = useState<Map<string, StudentAttendance["status"]>>(new Map());

  const fetchStudentsAndAttendance = (date: Date) => {
    startTransition(async () => {
      const [allStudents, attendanceData] = await Promise.all([
        getStudents(),
        getStudentAttendanceForDate(date)
      ]);
      setStudents(allStudents);
      const attendanceMap = new Map<string, StudentAttendance["status"]>();
      allStudents.forEach(student => {
         const existingRecord = attendanceData.find(att => att.studentId === student.id);
         attendanceMap.set(student.id, existingRecord?.status || "Present");
      });
      setAttendance(attendanceMap);
    });
  };

  useEffect(() => {
    fetchStudentsAndAttendance(selectedDate);
  }, [selectedDate]);
  
  const handleStatusChange = (studentId: string, status: StudentAttendance["status"]) => {
    setAttendance(prev => new Map(prev).set(studentId, status));
  };

  const handleSaveAttendance = () => {
    startTransition(async () => {
      try {
        const attendanceData: Omit<StudentAttendance, 'id'>[] = Array.from(attendance.entries()).map(([studentId, status]) => ({
            studentId,
            date: selectedDate,
            status
        }));
        await markStudentAttendance(attendanceData);
        toast({ title: "Success", description: "Student attendance saved." });
        fetchStudentsAndAttendance(selectedDate);
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to save attendance.",
          variant: "destructive",
        });
      }
    });
  };

  return (
    <>
      <PageHeader
        title="Student Attendance"
        description="Record and view daily student attendance."
      >
        <div className="flex items-center gap-4">
            <DatePicker value={selectedDate} onChange={(date) => setSelectedDate(date || new Date())} />
            <Button onClick={handleSaveAttendance} disabled={isPending}>
                {isPending ? 'Saving...' : 'Save Attendance'}
            </Button>
        </div>
      </PageHeader>
      <Card>
        <CardHeader>
          <CardTitle>Mark Attendance for {format(selectedDate, "PPP")}</CardTitle>
          <CardDescription>
            Select the attendance status for each student.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student Name</TableHead>
                <TableHead>GR No.</TableHead>
                <TableHead>Admission Class</TableHead>
                <TableHead className="text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isPending ? (
                 <TableRow><TableCell colSpan={4} className="text-center">Loading...</TableCell></TableRow>
              ) : students.length > 0 ? (
                students.map((student) => (
                  <TableRow key={student.id}>
                    <TableCell className="font-medium">{student.studentName}</TableCell>
                    <TableCell>{student.grNo}</TableCell>
                    <TableCell>{student.admissionClass}</TableCell>
                    <TableCell className="text-right">
                        <RadioGroup 
                            value={attendance.get(student.id)} 
                            onValueChange={(value) => handleStatusChange(student.id, value as StudentAttendance['status'])}
                            className="flex justify-end gap-4"
                        >
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem value="Present" id={`present-${student.id}`} />
                                <Label htmlFor={`present-${student.id}`}>Present</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem value="Absent" id={`absent-${student.id}`} />
                                <Label htmlFor={`absent-${student.id}`}>Absent</Label>                            </div>
                             <div className="flex items-center space-x-2">
                                <RadioGroupItem value="Leave" id={`leave-${student.id}`} />
                                <Label htmlFor={`leave-${student.id}`}>Leave</Label>
                            </div>
                        </RadioGroup>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="text-center">
                    No students found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}
