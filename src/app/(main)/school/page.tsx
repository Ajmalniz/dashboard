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
import { School } from "@/lib/types";
import { addSchool, deleteSchool, getSchools, updateSchool } from "@/app/actions";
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

const schoolSchema = z.object({
  schoolName: z.string().min(3, "School name is required"),
  schoolType: z.enum([
    "Primary",
    "Elementary",
    "Secondary",
    "Higher Secondary",
  ]),
  semisCode: z.string().min(1, "SEMIS code is required"),
  unionCouncil: z.string().min(1, "Union Council is required"),
  taluka: z.string().min(1, "Taluka is required"),
  district: z.string().min(1, "District is required"),
  province: z.string().min(1, "Province is required"),
  country: z.string().min(1, "Country is required"),
});

type FormState = {
  mode: "new" | "edit" | "closed";
  data?: School;
};

export default function SchoolPage() {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [formState, setFormState] = useState<FormState>({ mode: "closed" });
  const [schools, setSchools] = useState<School[]>([]);

  const form = useForm<z.infer<typeof schoolSchema>>({
    resolver: zodResolver(schoolSchema),
    defaultValues: {
      schoolName: "",
      schoolType: "Primary",
      semisCode: "",
      unionCouncil: "",
      taluka: "",
      district: "",
      province: "",
      country: "",
    },
  });

  const fetchSchools = () => {
    startTransition(async () => {
      const allSchools = await getSchools();
      setSchools(allSchools);
    });
  };

  React.useEffect(() => {
    fetchSchools();
  }, []);

  const onSubmit = (values: z.infer<typeof schoolSchema>) => {
    startTransition(async () => {
      try {
        if (formState.mode === "edit" && formState.data) {
          await updateSchool({ id: formState.data.id, ...values });
          toast({ title: "Success", description: "School details updated." });
        } else {
          await addSchool(values);
          toast({ title: "Success", description: "New school added." });
        }
        setFormState({ mode: "closed" });
        form.reset();
        fetchSchools();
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
        await deleteSchool(id);
        toast({ title: "Deleted", description: "School has been deleted." });
        fetchSchools();
    });
  };

  const handleNew = () => {
    form.reset();
    setFormState({ mode: "new" });
  };

  const handleEdit = (school: School) => {
    form.reset(school);
    setFormState({ mode: "edit", data: school });
  };
  
  const handleCancel = () => {
    form.reset();
    setFormState({ mode: "closed" });
  };


  return (
    <>
      <PageHeader
        title="School Management"
        description="Manage school profiles and details."
      >
        <Button onClick={handleNew}><PlusCircle className="mr-2 h-4 w-4" /> NEW</Button>
      </PageHeader>

      {formState.mode !== 'closed' && (
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>{formState.mode === 'edit' ? 'Edit School' : 'Add New School'}</CardTitle>
          <CardDescription>Fill in the details below.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <FormField
                  control={form.control}
                  name="schoolName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>School Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., The Knowledge School" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="schoolType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>School Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select school type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Primary">Primary</SelectItem>
                          <SelectItem value="Elementary">Elementary</SelectItem>
                          <SelectItem value="Secondary">Secondary</SelectItem>
                          <SelectItem value="Higher Secondary">Higher Secondary</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="semisCode"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>SEMIS Code</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., S-12345" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="unionCouncil"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Union Council</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., UC-4" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="taluka"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Taluka</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Gulshan-e-Iqbal" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="district"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>District</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Karachi East" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="province"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Province</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Sindh" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="country"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Country</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Pakistan" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="flex justify-end gap-2">
                 <Button type="button" variant="outline" onClick={handleCancel}>
                    <XCircle className="mr-2 h-4 w-4" /> ESC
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
          <CardTitle>Registered Schools</CardTitle>
          <CardDescription>A list of all schools in the system.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>School Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>SEMIS Code</TableHead>
                <TableHead>District</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isPending && schools.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="text-center">Loading...</TableCell></TableRow>
              ) : schools.length > 0 ? (
                schools.map((school) => (
                  <TableRow key={school.id}>
                    <TableCell className="font-medium">{school.schoolName}</TableCell>
                    <TableCell>{school.schoolType}</TableCell>
                    <TableCell>{school.semisCode}</TableCell>
                    <TableCell>{school.district}</TableCell>
                    <TableCell className="text-right">
                       <Button variant="ghost" size="icon" onClick={() => handleEdit(school)}>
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
                                This action cannot be undone. This will permanently delete the school record.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDelete(school.id)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>

                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center">
                    No schools found.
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
