"use client";

import { useState, useEffect } from "react";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogClose,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Loader2Icon, UserPlus } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch } from "@/app/store/store";
import {
  fetchDepartments,
  fetchClasses,
  addStudent,
} from "@/app/features/userManagement/userThunk";
import {
  department,
  classDateSelector,
} from "@/app/features/userManagement/userSelectors";
import { AddStudentPayload } from "@/app/features/userManagement/userTypes";

interface AddStudentDialogProps {
  isOpen: boolean;
  handleDialogClose: () => void;
}

export default function AddStudentDialog({
  isOpen,
  handleDialogClose,
}: AddStudentDialogProps) {
  const dispatch = useDispatch<AppDispatch>();
  const departmentState = useSelector(department);
  const classData = useSelector(classDateSelector);

  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState<AddStudentPayload>({
    first_name: "",
    middle_name: "",
    last_name: "",
    email: "",
    departmentId: "",
    classIds: [],
  });

  // ✅ Handle field change and conditional fetch
  const handleChange = async (
    field: keyof AddStudentPayload,
    value: string | object[]
  ) => {
    if (field === "departmentId" && typeof value === "string") {
      await dispatch(fetchClasses({ departmentId: value }));
    }

    setFormData((prev) => ({
      ...prev,
      [field]: Array.isArray(value) ? [...value] : value,
    }));
  };

  // ✅ Submit Handler
  const handleSave = async () => {
    try {
      setLoading(true);
      const resultAction = await dispatch(addStudent(formData));

      if (addStudent.fulfilled.match(resultAction)) {
        handleDialogClose();
      }
    } finally {
      setLoading(false);
    }
  };

  // ✅ Load departments safely after mount
  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) {
      dispatch(fetchDepartments());
    }
  }, [dispatch, mounted]);

  // ✅ Avoid hydration mismatch by rendering nothing until mounted
  if (!mounted) return null;

  return (
    <Dialog open={isOpen} onOpenChange={handleDialogClose}>
      <DialogContent className="p-6 max-w-md mx-auto w-full">
        <VisuallyHidden>
          <DialogTitle>Invite New Student</DialogTitle>
        </VisuallyHidden>

        {/* Header */}
        <div className="mb-5 border-b pb-3">
          <div className="flex items-center gap-2 text-primary mb-1">
            <UserPlus className="w-5 h-5" />
            <h2 className="text-lg font-semibold">Add New Student</h2>
          </div>
          <p className="text-sm text-muted-foreground">
            Fill in the details to register a new student.
          </p>
        </div>

        {/* Form Fields */}
        <div className="grid gap-4">
          <Input
            placeholder="First Name"
            value={formData.first_name}
            onChange={(e) => handleChange("first_name", e.target.value)}
          />
          <Input
            placeholder="Middle Name"
            value={formData.middle_name}
            onChange={(e) => handleChange("middle_name", e.target.value)}
          />
          <Input
            placeholder="Last Name"
            value={formData.last_name}
            onChange={(e) => handleChange("last_name", e.target.value)}
          />
          <Input
            placeholder="Email"
            type="email"
            value={formData.email}
            onChange={(e) => handleChange("email", e.target.value)}
          />

          {/* Department Select */}
          {departmentState?.data?.length > 0 && (
            <Select
              value={formData.departmentId}
              onValueChange={(value) => handleChange("departmentId", value)}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select Department" />
              </SelectTrigger>
              <SelectContent>
                {departmentState.data.map((d) => (
                  <SelectItem key={d.id} value={d.id}>
                    {d.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          {/* ✅ Class Checkboxes */}
          {classData?.data?.length > 0 && (
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Assign Classes
              </label>
              <div className="border rounded-md p-3 max-h-48 overflow-auto space-y-2 bg-white shadow-sm">
                {classData.data.map((cls) => {
                  const isChecked = formData.classIds?.some(
                    (c) => c.id === cls.id
                  );

                  return (
                    <label
                      key={cls.id}
                      className="flex items-center space-x-2 cursor-pointer hover:bg-gray-50 p-2 rounded"
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => {
                          const selected = formData.classIds || [];
                          if (isChecked) {
                            handleChange(
                              "classIds",
                              selected.filter((c) => c.id !== cls.id)
                            );
                          } else {
                            handleChange("classIds", [
                              ...selected,
                              { id: cls.id },
                            ]);
                          }
                        }}
                        className="form-checkbox h-4 w-4 text-primary border-gray-300"
                      />
                      <span className="text-sm text-gray-800">{cls.name}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {/* Shift */}
          {/* <Input
            placeholder="Shift"
            value={formData.shift || ""}
            onChange={(e) => handleChange("shift", e.target.value)}
          /> */}
        </div>

        {/* Footer */}
        <DialogFooter className="pt-6 flex gap-2">
          <DialogClose asChild>
            <Button variant="outline" onClick={handleDialogClose}>
              Cancel
            </Button>
          </DialogClose>
          <Button onClick={handleSave} disabled={loading}>
            {loading ? (
              <>
                <Loader2Icon className="animate-spin mr-2" /> Saving...
              </>
            ) : (
              "Save"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
