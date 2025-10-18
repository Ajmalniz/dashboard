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
import { Staff } from "@/lib/types";
import { addStaff, deleteStaff, getStaff, updateStaff } from "@/app/actions";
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

const staffSchema = z.object({
  staffName: z.string().min(3, "Staff name is required"),
  fatherName: z.string().min(3, "Father name is required"),
  category: z.enum(["Teaching", "Non-Teaching"]),
  designation: z.string().min(1, "Designation is required"),
  grade: z.string().min(1, "Grade is required"),
  joiningDate: z.date({ required_error: "Joining date is required" }),
  contactNo: z.string().min(1, "Contact number is required"),
});

type FormState = {
  mode: "new" | "edit" | "closed";
  data?: Staff;
};

export default function StaffPage() {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [formState, setFormState] = useState<FormState>({ mode: "closed" });
  const [staff, setStaff] = useState<Staff[]>([]);

  const form = useForm<z.infer<typeof staffSchema>>({
    resolver: zodResolver(staffSchema),
    defaultValues: {
      staffName: "",
      fatherName: "",
      category: "Teaching",
      designation: "",
      grade: "",
      contactNo: "",
    },
  });

  const fetchStaff = () => {
    startTransition(async () => {
      const allStaff = await getStaff();
      setStaff(allStaff);
    });
  };

  React.useEffect(() => {
    fetchStaff();
  }, []);

  const onSubmit = (values: z.infer<typeof staffSchema>) => {
    startTransition(async () => {
      try {
        if (formState.mode === "edit" && formState.data) {
          await updateStaff({ id: formState.data.id, ...values });
          toast({ title: "Success", description: "Staff details updated." });
        } else {
          await addStaff(values);
          toast({ title: "Success", description: "New staff member added." });
        }
        setFormState({ mode: "closed" });
        form.reset();
        fetchStaff();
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
        await deleteStaff(id);
        toast({ title: "Deleted", description: "Staff member has been deleted." });
        fetchStaff();
    });
  };

  const handleNew = () => {
    form.reset({
      staffName: "",
      fatherName: "",
      category: "Teaching",
      designation: "",
      grade: "",
      contactNo: "",
      joiningDate: undefined,
    });
    setFormState({ mode: "new" });
  };

  const handleEdit = (staffMember: Staff) => {
    form.reset({
      ...staffMember,
      joiningDate: new Date(staffMember.joiningDate),
    });
    setFormState({ mode: "edit", data: staffMember });
  };
  
  const handleCancel = () => {
    form.reset();
    setFormState({ mode: "closed" });
  };

  return (
    <>
      <PageHeader
        title="Staff Management"
        description="Manage staff profiles and details."
      >
        <Button onClick={handleNew}><PlusCircle className="mr-2 h-4 w-4" /> NEW</Button>
      </PageHeader>

      {formState.mode !== 'closed' && (
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>{formState.mode === 'edit' ? 'Edit Staff Member' : 'Add New Staff Member'}</CardTitle>
          <CardDescription>Fill in the details below.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <FormField
                  control={form.control}
                  name="staffName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Staff Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., John Doe" {...field} />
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
                        <Input placeholder="e.g., Richard Doe" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Teaching">Teaching</SelectItem>
                          <SelectItem value="Non-Teaching">Non-Teaching</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="designation"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Designation</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Teacher" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="grade"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Grade / BPS</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., BPS-17" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="joiningDate"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Joining Date</FormLabel>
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
                  name="contactNo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Contact Number</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., 0300-1234567" {...field} />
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
          <CardTitle>Registered Staff</CardTitle>
          <CardDescription>A list of all staff members in the system.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Staff Name</TableHead>
                <TableHead>Designation</TableHead>
                <TableHead>Grade</TableHead>
                <TableHead>Joining Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isPending && staff.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="text-center">Loading...</TableCell></TableRow>
              ) : staff.length > 0 ? (
                staff.map((staffMember) => (
                  <TableRow key={staffMember.id}>
                    <TableCell className="font-medium">{staffMember.staffName}</TableCell>
                    <TableCell>{staffMember.designation}</TableCell>
                    <TableCell>{staffMember.grade}</TableCell>
                    <TableCell>{format(new Date(staffMember.joiningDate), "PPP")}</TableCell>
                    <TableCell className="text-right">
                       <Button variant="ghost" size="icon" onClick={() => handleEdit(staffMember)}>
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
                                This action cannot be undone. This will permanently delete the staff record.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDelete(staffMember.id)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center">
                    No staff found.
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
