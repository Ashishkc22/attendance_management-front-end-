"use client";

import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { RootState, AppDispatch } from "../../../store/store";
import { getAttendance } from "../../../features/userManagement/userThunk";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const getToday = (): string => new Date().toISOString().split("T")[0];

export default function Attendance() {
  const dispatch = useDispatch<AppDispatch>();
  const { data: attendance, loading } = useSelector(
    (state: RootState) => state.user.studentAttendance
  );

  const [startDate, setStartDate] = useState<string>(getToday());
  const [endDate, setEndDate] = useState<string>(getToday());

  useEffect(() => {
    dispatch(getAttendance({ start: startDate, end: endDate }));
  }, [dispatch]);

  const handleFilter = () => {
    dispatch(getAttendance({ start: startDate, end: endDate }));
  };

  // Class-wise stats
  const getClassStats = () => {
    const stats: Record<string, { attended: number; missed: number }> = {};
    attendance.forEach((entry) => {
      const className = entry.class?.name || "Unknown Class";
      if (!stats[className]) stats[className] = { attended: 0, missed: 0 };
      if (entry.status === "Present") stats[className].attended += 1;
      else stats[className].missed += 1;
    });
    return stats;
  };

  const classStats = getClassStats();

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full border-t-4 border-blue-500 w-16 h-16"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold text-center mb-8">My Attendance</h1>

      {/* Date Filter */}
      <Card className="mb-6 p-4 md:flex md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-2">
          <Input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
          <span className="text-gray-500">to</span>
          <Input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>
        <Button onClick={handleFilter} className="mt-2 md:mt-0">
          Filter
        </Button>
      </Card>

      {/* Stats per class */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        {Object.entries(classStats).map(([className, stats]) => (
          <Card key={className} className="text-center">
            <CardHeader>
              <CardTitle>{className}</CardTitle>
            </CardHeader>
            <CardContent>
              <p>
                Attended:{" "}
                <span className="text-green-600 font-bold">
                  {stats.attended}
                </span>
              </p>
              <p>
                Missed:{" "}
                <span className="text-red-600 font-bold">{stats.missed}</span>
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Attendance Table */}
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Class</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {attendance.map((entry) => (
              <TableRow key={entry.id}>
                <TableCell>{entry.class?.name || "Unknown"}</TableCell>
                <TableCell>
                  {new Date(entry.date).toLocaleDateString()}
                </TableCell>
                <TableCell
                  className={
                    entry.status === "Present"
                      ? "text-green-600"
                      : "text-red-600"
                  }
                >
                  {entry.status}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
