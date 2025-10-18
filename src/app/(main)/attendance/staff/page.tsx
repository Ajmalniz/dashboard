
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
import { getStaff, getStaffAttendanceForDate, markStaffAttendance } from "@/app/actions";
import { Staff, StaffAttendance } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

export default function StaffAttendancePage() {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [staff, setStaff] = useState<Staff[]>([]);
  const [attendance, setAttendance] = useState<Map<string, StaffAttendance["status"]>>(new Map());

  const fetchStaffAndAttendance = (date: Date) => {
    startTransition(async () => {
      const [allStaff, attendanceData] = await Promise.all([
        getStaff(),
        getStaffAttendanceForDate(date)
      ]);
      setStaff(allStaff);
      const attendanceMap = new Map<string, StaffAttendance["status"]>();
      allStaff.forEach(staffMember => {
         const existingRecord = attendanceData.find(att => att.staffId === staffMember.id);
         attendanceMap.set(staffMember.id, existingRecord?.status || "Present");
      });
      setAttendance(attendanceMap);
    });
  };

  useEffect(() => {
    fetchStaffAndAttendance(selectedDate);
  }, [selectedDate]);
  
  const handleStatusChange = (staffId: string, status: StaffAttendance["status"]) => {
    setAttendance(prev => new Map(prev).set(staffId, status));
  };

  const handleSaveAttendance = () => {
    startTransition(async () => {
      try {
        const attendanceData: Omit<StaffAttendance, 'id'>[] = Array.from(attendance.entries()).map(([staffId, status]) => ({
            staffId,
            date: selectedDate,
            status
        }));
        await markStaffAttendance(attendanceData);
        toast({ title: "Success", description: "Staff attendance saved." });
        fetchStaffAndAttendance(selectedDate);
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
        title="Staff Attendance"
        description="Record and view daily staff attendance."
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
            Select the attendance status for each staff member.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Staff Name</TableHead>
                <TableHead>Designation</TableHead>
                <TableHead className="text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isPending ? (
                 <TableRow><TableCell colSpan={3} className="text-center">Loading...</TableCell></TableRow>
              ) : staff.length > 0 ? (
                staff.map((staffMember) => (
                  <TableRow key={staffMember.id}>
                    <TableCell className="font-medium">{staffMember.staffName}</TableCell>
                    <TableCell>{staffMember.designation}</TableCell>
                    <TableCell className="text-right">
                        <RadioGroup 
                            value={attendance.get(staffMember.id)} 
                            onValueChange={(value) => handleStatusChange(staffMember.id, value as StaffAttendance['status'])}
                            className="flex justify-end gap-4"
                        >
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem value="Present" id={`present-${staffMember.id}`} />
                                <Label htmlFor={`present-${staffMember.id}`}>Present</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem value="Absent" id={`absent-${staffMember.id}`} />
                                <Label htmlFor={`absent-${staffMember.id}`}>Absent</Label>
                            </div>
                             <div className="flex items-center space-x-2">
                                <RadioGroupItem value="Leave" id={`leave-${staffMember.id}`} />
                                <Label htmlFor={`leave-${staffMember.id}`}>Leave</Label>
                            </div>
                        </RadioGroup>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={3} className="text-center">
                    No staff members found.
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
