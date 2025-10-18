"use client";

import React, { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PageHeader } from "@/components/page-header";
import { Student } from "@/lib/types";
import { addStudent, deleteStudent, getStudents, updateStudent } from "@/app/actions";
import { useToast } from "@/hooks/use-toast";
import { Edit, Trash, PlusCircle, XCircle } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { DatePicker } from "@/components/ui/date-picker";
import { format } from "date-fns";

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

type FormState = {
  mode: "new" | "edit" | "closed";
  data?: Student;
};

export default function StudentPage() {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [formState, setFormState] = useState<FormState>({ mode: "closed" });
  const [students, setStudents] = useState<Student[]>([]);

  const form = useForm<z.infer<typeof studentSchema>>({
    resolver: zodResolver(studentSchema),
    defaultValues: {
      studentName: "",
      fatherName: "",
      grNo: "",
      caste: "",
      religion: "",
      gender: "Male",
      admissionClass: "",
    },
  });

  const fetchStudents = () => {
    startTransition(async () => {
      const allStudents = await getStudents();
      setStudents(allStudents);
    });
  };

  React.useEffect(() => {
    fetchStudents();
  }, []);

  const onSubmit = (values: z.infer<typeof studentSchema>) => {
    startTransition(async () => {
      try {
        if (formState.mode === "edit" && formState.data) {
          await updateStudent({ id: formState.data.id, ...values });
          toast({ title: "Success", description: "Student details updated." });
        } else {
          await addStudent(values);
          toast({ title: "Success", description: "New student added." });
        }
        setFormState({ mode: "closed" });
        form.reset();
        fetchStudents();
      } catch (error) {
        toast({
          title: "Error",
          description: "An error occurred.",
          variant: "destructive",
        });
      }
    });
  };

  const handleDelete = (id: string) => {
    startTransition(async () => {
      await deleteStudent(id);
      toast({ title: "Deleted", description: "Student record has been deleted." });
      fetchStudents();
    });
  };

  const handleNew = () => {
    form.reset({
      studentName: "",
      fatherName: "",
      grNo: "",
      caste: "",
      religion: "",
      gender: "Male",
      admissionClass: "",
      dob: undefined,
      admissionDate: undefined
    });
    setFormState({ mode: "new" });
  };

  const handleEdit = (student: Student) => {
    form.reset({
      ...student,
      dob: new Date(student.dob),
      admissionDate: new Date(student.admissionDate),
    });
    setFormState({ mode: "edit", data: student });
  };

  const handleCancel = () => {
    form.reset();
    setFormState({ mode: "closed" });
  };

  return (
    <>
      <PageHeader
        title="Student Management"
        description="Manage student profiles and details."
      >
        <Button onClick={handleNew}><PlusCircle className="mr-2 h-4 w-4" /> NEW</Button>
      </PageHeader>

      {formState.mode !== 'closed' && (
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>{formState.mode === 'edit' ? 'Edit Student' : 'Add New Student'}</CardTitle>
            <CardDescription>Fill in the details below.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <FormField
                    control={form.control}
                    name="studentName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Student Name</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Jane Doe" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="fatherName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Father's Name</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., John Doe" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="grNo"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>GR No.</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., GR-2024-001" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                   <FormField
                    control={form.control}
                    name="dob"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Date of Birth</FormLabel>
                        <FormControl>
                          <DatePicker
                            value={field.value}
                            onChange={field.onChange}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="caste"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Caste</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Sheikh" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="religion"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Religion</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Islam" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="gender"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Gender</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select gender" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Male">Male</SelectItem>
                            <SelectItem value="Female">Female</SelectItem>
                            <SelectItem value="Other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                   <FormField
                    control={form.control}
                    name="admissionClass"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Admission Class</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., 9th" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                   <FormField
                    control={form.control}
                    name="admissionDate"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Admission Date</FormLabel>
                        <FormControl>
                          <DatePicker
                            value={field.value}
                            onChange={field.onChange}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={handleCancel}>
                    <XCircle className="mr-2 h-4 w-4" /> CANCEL
                  </Button>
                  <Button type="submit" disabled={isPending}>
                    {isPending ? "Saving..." : "SAVE"}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Registered Students</CardTitle>
          <CardDescription>A list of all students in the system.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student Name</TableHead>
                <TableHead>GR No.</TableHead>
                <TableHead>Admission Class</TableHead>
                <TableHead>Admission Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isPending && students.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="text-center">Loading...</TableCell></TableRow>
              ) : students.length > 0 ? (
                students.map((student) => (
                  <TableRow key={student.id}>
                    <TableCell className="font-medium">{student.studentName}</TableCell>
                    <TableCell>{student.grNo}</TableCell>
                    <TableCell>{student.admissionClass}</TableCell>
                    <TableCell>{format(new Date(student.admissionDate), "PPP")}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" onClick={() => handleEdit(student)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <Trash className="h-4 w-4 text-destructive" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This action cannot be undone. This will permanently delete the student record.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDelete(student.id)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center">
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
