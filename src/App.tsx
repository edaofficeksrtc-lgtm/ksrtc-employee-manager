/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  BusIcon,
  UsersIcon,
  UserIcon,
  ArrowRightLeftIcon,
  MapPinIcon,
  SearchIcon,
  TrashIcon,
  UploadIcon,
  PencilIcon,
  SettingsIcon,
  FolderIcon,
  DownloadIcon,
  SaveIcon,
  MoonIcon,
  SunIcon,
  AlertCircleIcon,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CategoryManager } from "./components/CategoryManager";
import { ExportOptions } from "./components/ExportOptions";

interface Employee {
  id: string;
  penNumber?: string;
  name: string;
  dob?: string;
  category: string;
  currentUnit: string;
  homeUnit: string;
  distanceToHome: number;
  monthsInCurrentUnit: number;
  isEligible?: boolean;
  requiredIncumbencyMonths?: number;
  workingAs?: string;
  leaveReason?: string;
  leaveMonths?: number;
  dateOfEntryInService?: string;
  lightDutyAs?: string;
  isDeleted?: boolean;
  suspensionReason?: string;
  deputationTo?: string;
  trainingType?: string;
  isBadali?: boolean;
  workArrangementUnit?: string;
  workArrangementFromDate?: string;
  workArrangementToDate?: string;
  workArrangementReason?: string;
  workArrangementOrderNo?: string;
  isDeceased?: boolean;
}

interface HistoryEvent {
  id: string;
  employeeId: string;
  penNumber: string;
  eventType: string;
  oldUnit?: string;
  newUnit?: string;
  oldCategory?: string;
  newCategory?: string;
  remarks?: string;
  createdAt: string;
}

interface Unit {
  id: string;
  name: string;
  circleId: string;
  circleName: string;
  isSpecialUnit: boolean;
  sanctionedStrength?: Record<string, number>;
  sanctionedBadaliStrength?: Record<string, number>;
}

const unitPositions: Record<string, number> = {
  "Thiruvananthapuram City": 0,
  "Thiruvananthapuram Central": 5,
  Nedumangad: 20,
  Kollam: 70,
  Ernakulam: 220,
  Munnar: 280,
  Kozhikode: 380,
  Kasaragod: 560,
};

function getMockDistance(unitA: string, unitB: string) {
  if (unitA === unitB) return 0;
  const a = unitPositions[unitA] !== undefined ? unitPositions[unitA] : 0;
  const b = unitPositions[unitB] !== undefined ? unitPositions[unitB] : 0;
  return Math.abs(a - b);
}

function getRetirementDate(
  dob?: string,
  entryAsService?: string,
  isBadali?: boolean,
): Date | null {
  if (!dob) return null;
  const birthDate = new Date(dob);
  if (isNaN(birthDate.getTime())) return null;

  let retirementAge = 56;
  if (isBadali) {
    retirementAge = 60;
  } else if (entryAsService) {
    const entry = new Date(entryAsService);
    if (!isNaN(entry.getTime())) {
      if (entry >= new Date("2013-04-01")) {
        retirementAge = 60;
      }
    }
  }

  // Retirement is usually end of the month in which they reach retirement age.
  const retireDate = new Date(
    birthDate.getFullYear() + retirementAge,
    birthDate.getMonth(),
    birthDate.getDate(),
  );

  // Adjust to end of month.
  return new Date(retireDate.getFullYear(), retireDate.getMonth() + 1, 0);
}


function EmployeeFilters({
  searchQuery,
  setSearchQuery,
  filterCategory,
  setFilterCategory,
  categories,
  filterUnit,
  setFilterUnit,
  units,
  filterBadaliStatus,
  setFilterBadaliStatus,
}: any) {
  return (
    <div className="flex flex-col sm:flex-row flex-wrap gap-4 mb-6">
      <div className="w-full sm:w-[260px]">
        <label className="text-sm font-medium text-gray-700 block mb-1.5">
          Search Employee
        </label>
        <div className="relative">
          <SearchIcon className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
          <Input
            type="text"
            placeholder="Search by name or PEN..."
            className="pl-9 w-full"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>
      <div className="w-full sm:w-[240px]">
        <label className="text-sm font-medium text-gray-700 block mb-1.5">
          Category
        </label>
        <Select value={filterCategory} onValueChange={setFilterCategory}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Filter by Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map((cat: any) => (
              <SelectItem key={cat.id} value={cat.name}>
                {cat.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="w-full sm:w-[240px]">
        <label className="text-sm font-medium text-gray-700 block mb-1.5">
          Unit
        </label>
        <Select value={filterUnit} onValueChange={setFilterUnit}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Filter by Unit" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Units</SelectItem>
            {units.map((u: any) => (
              <SelectItem key={u.id} value={u.name}>
                {u.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="w-full sm:w-[240px]">
        <label className="text-sm font-medium text-gray-700 block mb-1.5">
          Badali Status
        </label>
        <Select
          value={filterBadaliStatus}
          onValueChange={setFilterBadaliStatus}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Filter by Badali Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Employees</SelectItem>
            <SelectItem value="permanent">Permanent Only</SelectItem>
            <SelectItem value="badali">Badali Only</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

const downloadCsvTemplate = (filename: string, content: string) => {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export default function App() {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window !== "undefined") {
      return document.documentElement.classList.contains("dark");
    }
    return false;
  });
  const [themeColor, setThemeColor] = useState<string>("default");

  useEffect(() => {
    if (typeof window !== "undefined") {
      document.documentElement.classList.remove(
        "theme-rose",
        "theme-ocean",
        "theme-forest",
        "theme-amber",
      );
      if (themeColor !== "default") {
        document.documentElement.classList.add(`theme-${themeColor}`);
      }
    }
  }, [themeColor]);

  const toggleTheme = () => {
    setIsDarkMode((prev) => {
      const next = !prev;
      if (next) {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
      return next;
    });
  };

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [deceasedEmployees, setDeceasedEmployees] = useState<Employee[]>([]);
  const [history, setHistory] = useState<HistoryEvent[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [categoryGroups, setCategoryGroups] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [filterUnit, setFilterUnit] = useState<string>("all");
  const [filterEligibility, setFilterEligibility] = useState<string>("all");
  const [filterBadaliStatus, setFilterBadaliStatus] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [filterTransferDuration, setFilterTransferDuration] =
    useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [dashboardFilterUnit, setDashboardFilterUnit] = useState<string>("all");
  const [dashboardSort, setDashboardSort] = useState<{
    key: string;
    dir: "asc" | "desc";
  }>({ key: "Unit Name", dir: "asc" });
  const [strengthTab, setStrengthTab] = useState<"total" | "permanent" | "badali">("total");

  useEffect(() => {
    if (strengthTab === "total" && filterBadaliStatus !== "all") {
      setFilterBadaliStatus("all");
    } else if (strengthTab === "permanent" && filterBadaliStatus !== "permanent") {
      setFilterBadaliStatus("permanent");
    } else if (strengthTab === "badali" && filterBadaliStatus !== "badali") {
      setFilterBadaliStatus("badali");
    }
  }, [strengthTab]);

  useEffect(() => {
    if (filterBadaliStatus === "all" && strengthTab !== "total") {
      setStrengthTab("total");
    } else if (filterBadaliStatus === "permanent" && strengthTab !== "permanent") {
      setStrengthTab("permanent");
    } else if (filterBadaliStatus === "badali" && strengthTab !== "badali") {
      setStrengthTab("badali");
    }
  }, [filterBadaliStatus]);
  const [tableSorts, setTableSorts] = useState<
    Record<string, { key: string; dir: "asc" | "desc" }>
  >({});

  const handleTableSort = (table: string, key: string) => {
    setTableSorts((prev) => {
      const current = prev[table];
      if (current && current.key === key) {
        return {
          ...prev,
          [table]: { key, dir: current.dir === "asc" ? "desc" : "asc" },
        };
      }
      return { ...prev, [table]: { key, dir: "asc" } };
    });
  };

  const getSortIcon = (table: string, key: string) => {
    const s = tableSorts[table];
    if (s?.key === key) return s.dir === "asc" ? " ↑" : " ↓";
    return "";
  };

  function getSortedData<T = any>(
    data: T[],
    table: string,
    defaultSortKey?: string,
    defaultSortDir: "asc" | "desc" = "asc",
  ): T[] {
    let s = tableSorts[table];
    if (!s && defaultSortKey) s = { key: defaultSortKey, dir: defaultSortDir };
    if (!s) return data;
    return [...data].sort((a: any, b: any) => {
      let valA = a[s!.key];
      let valB = b[s!.key];
      if (valA === null || valA === undefined) valA = "";
      if (valB === null || valB === undefined) valB = "";
      if (typeof valA === "string" && typeof valB === "string") {
        return s!.dir === "asc"
          ? valA.localeCompare(valB)
          : valB.localeCompare(valA);
      } else if (typeof valA === "number" && typeof valB === "number") {
        return s!.dir === "asc" ? valA - valB : valB - valA;
      } else if (valA instanceof Date && valB instanceof Date) {
        return s!.dir === "asc"
          ? valA.getTime() - valB.getTime()
          : valB.getTime() - valA.getTime();
      }
      return 0;
    });
  }

  const [isAddEmployeeModalOpen, setIsAddEmployeeModalOpen] = useState(false);
  const [editingEmployeeId, setEditingEmployeeId] = useState<string | null>(
    null,
  );
  const [isBulkUploadModalOpen, setIsBulkUploadModalOpen] = useState(false);
  const [bulkCsvText, setBulkCsvText] = useState("");
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [transferringEmployee, setTransferringEmployee] =
    useState<Employee | null>(null);
  const [transferTargetUnit, setTransferTargetUnit] = useState("");
  const [transferTargetDate, setTransferTargetDate] = useState("");
  const [isBulkTransferModalOpen, setIsBulkTransferModalOpen] = useState(false);
  const [bulkTransferCsvText, setBulkTransferCsvText] = useState("");
  const [isBulkStrengthModalOpen, setIsBulkStrengthModalOpen] = useState(false);
  const [bulkStrengthCsvText, setBulkStrengthCsvText] = useState("");

  const [isWAModalOpen, setIsWAModalOpen] = useState(false);
  const [waEmployee, setWaEmployee] = useState<Employee | null>(null);
  const [waTargetUnit, setWaTargetUnit] = useState("");
  const [waFromDate, setWaFromDate] = useState("");
  const [waToDate, setWaToDate] = useState("");
  const [waReason, setWaReason] = useState("");
  const [waOrderNo, setWaOrderNo] = useState("");

  const [newEmp, setNewEmp] = useState({
    name: "",
    penNumber: "",
    dob: "",
    category: "",
    currentUnit: "",
    homeUnit: "",
    dateOfEntry: "",
    dateOfEntryInService: "",
    workingAs: "",
    leaveReason: "",
    leaveMonths: 0,
    lightDutyAs: "",
    suspensionReason: "",
    deputationTo: "",
    trainingType: "",
    workArrangementUnit: "",
    workArrangementFromDate: "",
    workArrangementToDate: "",
    workArrangementReason: "",
    workArrangementOrderNo: "",
    isDeceased: false,
  });

  const fetchEmployees = async () => {
    try {
      const [empRes, unitRes, histRes, catRes, decRes] = await Promise.all([
        fetch("/api/employees"),
        fetch("/api/units"),
        fetch("/api/history"),
        fetch("/api/categories"),
        fetch("/api/employees/deceased"),
      ]);
      const emps = await empRes.json();
      const unts = await unitRes.json();
      const hist = await histRes.json();
      const catData = await catRes.json();
      const decs = await decRes.json();
      setEmployees(emps);
      setUnits(unts);
      setHistory(hist);
      setCategories(catData.categories || []);
      setCategoryGroups(catData.groups || []);
      setDeceasedEmployees(decs || []);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    async function fetchData() {
      try {
        const [empRes, unitRes, histRes, catRes, decRes] = await Promise.all([
          fetch("/api/employees"),
          fetch("/api/units"),
          fetch("/api/history"),
          fetch("/api/categories"),
          fetch("/api/employees/deceased"),
        ]);
        const emps = await empRes.json();
        const unts = await unitRes.json();
        const hist = await histRes.json();
        const catData = await catRes.json();
        const decs = await decRes.json();
        setEmployees(emps);
        setUnits(unts);
        setHistory(hist);
        setCategories(catData.categories || []);
        setCategoryGroups(catData.groups || []);
        setDeceasedEmployees(decs || []);
      } catch (e) {
        console.error("Error fetching data", e);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const handleAddEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingEmployeeId
        ? `/api/employees/${editingEmployeeId}`
        : "/api/employees";
      const method = editingEmployeeId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newEmp),
      });
      if (res.ok) {
        await fetchEmployees();
        setIsAddEmployeeModalOpen(false);
        setEditingEmployeeId(null);
        setNewEmp({
          name: "",
          penNumber: "",
          dob: "",
          category: "",
          currentUnit: "",
          homeUnit: "",
          dateOfEntry: "",
          dateOfEntryInService: "",
          workingAs: "",
          leaveReason: "",
          leaveMonths: 0,
          lightDutyAs: "",
          suspensionReason: "",
          deputationTo: "",
          trainingType: "",
          workArrangementUnit: "",
          workArrangementFromDate: "",
          workArrangementToDate: "",
          workArrangementReason: "",
          workArrangementOrderNo: "",
          isDeceased: false,
        });
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleEditClick = (emp: Employee) => {
    setEditingEmployeeId(emp.id);
    setNewEmp({
      name: emp.name,
      penNumber: emp.penNumber || "",
      dob: emp.dob || "",
      category: emp.category,
      currentUnit: emp.currentUnit,
      homeUnit: emp.homeUnit,
      dateOfEntry: "", // Keep blank if we don't have the original recorded date
      dateOfEntryInService: emp.dateOfEntryInService || "",
      workingAs: emp.workingAs || "",
      leaveReason: emp.leaveReason || "",
      leaveMonths: emp.leaveMonths || 0,
      lightDutyAs: emp.lightDutyAs || "",
      suspensionReason: emp.suspensionReason || "",
      deputationTo: emp.deputationTo || "",
      trainingType: emp.trainingType || "",
      workArrangementUnit: emp.workArrangementUnit || "",
      workArrangementFromDate: emp.workArrangementFromDate || "",
      workArrangementToDate: emp.workArrangementToDate || "",
      workArrangementReason: emp.workArrangementReason || "",
      workArrangementOrderNo: emp.workArrangementOrderNo || "",
      isDeceased: emp.isDeceased || false,
    });
    setIsAddEmployeeModalOpen(true);
  };

  const handleBulkUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bulkCsvText.trim()) return;

    const rows = bulkCsvText
      .trim()
      .split("\n")
      .map((r) => r.split(",").map((s) => s.trim()));
    if (rows.length < 2) {
      alert("Please provide at least a header row and one data row.");
      return;
    }
    const data = rows.slice(1).map((row) => ({
      penNumber: row[0],
      name: row[1],
      category: row[2],
      currentUnit: row[3],
      homeUnit: row[4],
      dateOfEntry: row[5],
      dateOfEntryInService: row[6],
      workingAs: row[7],
      leaveReason: row[8],
      lightDutyAs: row[9],
      leaveMonths: Number(row[10]) || 0,
    }));

    const invalidRows = data.filter((e) => !e.name || !e.penNumber);
    if (invalidRows.length > 0) {
      alert(
        `Validation Error: Found ${invalidRows.length} rows missing required 'Name' or 'PEN Number'. Please check your CSV data.`,
      );
      return;
    }

    try {
      const res = await fetch("/api/employees/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ employees: data }),
      });
      if (res.ok) {
        await fetchEmployees();
        setIsBulkUploadModalOpen(false);
        setBulkCsvText("");
      } else {
        alert("Server failed to process bulk upload.");
      }
    } catch (e) {
      console.error(e);
      alert("Network error during bulk upload.");
    }
  };

  const handleDeleteEmployee = async (id: string) => {
    if (!confirm("Are you sure you want to delete this employee?")) return;
    try {
      const res = await fetch(`/api/employees/${id}`, { method: "DELETE" });
      if (res.ok) {
        await fetchEmployees();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleManualTransferSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transferringEmployee || !transferTargetUnit) return;
    try {
      const res = await fetch("/api/transfers/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employeeId: transferringEmployee.id,
          targetUnit: transferTargetUnit,
          targetDate: transferTargetDate,
        }),
      });
      if (res.ok) {
        setIsTransferModalOpen(false);
        setTransferringEmployee(null);
        setTransferTargetUnit("");
        setTransferTargetDate("");
        await fetchEmployees();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleBulkTransferSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bulkTransferCsvText.trim()) return;

    const rows = bulkTransferCsvText
      .trim()
      .split("\n")
      .map((r) => r.split(",").map((s) => s.trim()));
    if (rows.length < 2) {
      alert("Please provide at least a header row and one data row.");
      return;
    }
    const data = rows.slice(1).map((row) => ({
      penNumber: row[0],
      targetUnit: row[1],
      targetDate: row[2],
    }));

    const invalidRows = data.filter((t) => !t.penNumber || !t.targetUnit);
    if (invalidRows.length > 0) {
      alert(
        `Validation Error: Found ${invalidRows.length} rows missing required 'PEN Number' or 'Target Unit'. Please fix your CSV data.`,
      );
      return;
    }

    try {
      const res = await fetch("/api/transfers/bulk-apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transfers: data }),
      });
      if (res.ok) {
        await fetchEmployees();
        setIsBulkTransferModalOpen(false);
        setBulkTransferCsvText("");
      } else {
        alert("Server failed to process bulk transfers.");
      }
    } catch (e) {
      console.error(e);
      alert("Network error during bulk transfer.");
    }
  };

  const handleBulkStrengthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bulkStrengthCsvText.trim()) return;

    const rows = bulkStrengthCsvText
      .trim()
      .split("\n")
      .map((r) => r.split(",").map((s) => s.trim()));
    if (rows.length < 2) {
      alert("Please provide at least a header row and one data row.");
      return;
    }
    const records = [];
    const headers = rows[0].map((h) => h.toLowerCase());
    const unitIdx = headers.findIndex((h) => h.includes("unit"));
    const catIdx = headers.findIndex((h) => h.includes("category"));
    const strIdx = headers.findIndex(
      (h) =>
        (h.includes("perm") && h.includes("strength")) ||
        h === "strength" ||
        h === "perm strength",
    );
    const badaliStrIdx = headers.findIndex(
      (h) =>
        h.includes("badali") && (h.includes("strength") || h.includes("count")),
    );

    if (unitIdx === -1 || catIdx === -1 || strIdx === -1) {
      alert(
        "CSV must contain 'Unit Name', 'Category', and 'Perm Strength' columns in the header. Optional: 'Badali Strength'.",
      );
      return;
    }

    let invalidCount = 0;
    for (let i = 1; i < rows.length; i++) {
      const row = rows[i];
      if (!row || row.length === 0 || (row.length === 1 && !row[0])) continue;
      if (!row[unitIdx] || !row[catIdx]) {
        invalidCount++;
        continue;
      }
      records.push({
        unitName: row[unitIdx],
        category: row[catIdx],
        strength: parseInt(row[strIdx], 10) || 0,
        badaliStrength:
          badaliStrIdx !== -1
            ? parseInt(row[badaliStrIdx], 10) || 0
            : undefined,
      });
    }

    if (invalidCount > 0) {
      alert(
        `Validation Error: Skipped ${invalidCount} rows missing 'Unit Name' or 'Category'. Valid records: ${records.length}.`,
      );
      if (records.length === 0) return;
    }

    try {
      const res = await fetch("/api/units/bulk-strength", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ updates: records }),
      });
      if (res.ok) {
        await fetchEmployees();
        setIsBulkStrengthModalOpen(false);
        setBulkStrengthCsvText("");
      } else {
        alert("Server failed to update bulk strength.");
      }
    } catch (e) {
      console.error(e);
      alert("Network error during bulk strength update.");
    }
  };

  const handleWASubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!waEmployee || !waTargetUnit) return;
    try {
      const res = await fetch(
        `/api/employees/${waEmployee.id}/work-arrangement`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            targetUnit: waTargetUnit,
            fromDate: waFromDate,
            toDate: waToDate,
            reason: waReason,
            orderNo: waOrderNo,
          }),
        },
      );
      if (res.ok) {
        setIsWAModalOpen(false);
        setWaEmployee(null);
        setWaTargetUnit("");
        setWaFromDate("");
        setWaToDate("");
        setWaReason("");
        setWaOrderNo("");
        await fetchEmployees();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const endWorkArrangement = async (id: string) => {
    if (!confirm("Are you sure you want to end this work arrangement?")) return;
    try {
      const res = await fetch(`/api/employees/${id}/end-work-arrangement`, {
        method: "POST",
      });
      if (res.ok) await fetchEmployees();
    } catch (e) {
      console.error(e);
    }
  };

  const requestTransfer = async (employeeId: string, targetUnit: string) => {
    try {
      const res = await fetch("/api/transfers/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ employeeId, targetUnit }),
      });
      if (res.ok) {
        const updatedEmpRes = await fetch("/api/employees");
        const updatedEmps = await updatedEmpRes.json();
        setEmployees(updatedEmps);
        console.log("Transfer processed successfully.");
      }
    } catch (e) {
      console.error(e);
    }
  };

  const filteredEmployees = employees.filter((emp) => {
    const categoryMatch =
      filterCategory === "all" || emp.category === filterCategory;
    const unitMatch = filterUnit === "all" || emp.currentUnit === filterUnit;
    let badaliMatch = true;
    if (filterBadaliStatus === "permanent") badaliMatch = !emp.isBadali;
    if (filterBadaliStatus === "badali") badaliMatch = !!emp.isBadali;

    let eligibilityMatch = true;

    if (filterEligibility !== "all") {
      if (filterEligibility === "home") {
        eligibilityMatch = emp.currentUnit === emp.homeUnit;
      } else if (filterEligibility === "eligible") {
        eligibilityMatch = emp.currentUnit !== emp.homeUnit && !!emp.isEligible;
      } else if (filterEligibility === "pending") {
        eligibilityMatch = emp.currentUnit !== emp.homeUnit && !emp.isEligible;
      }
    }

    const searchMatch =
      searchQuery.trim() === "" ||
      emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (emp.penNumber &&
        emp.penNumber.toLowerCase().includes(searchQuery.toLowerCase()));

    let durationMatch = true;
    if (filterTransferDuration === "under_6") {
      durationMatch = emp.monthsInCurrentUnit < 6;
    } else if (filterTransferDuration === "over_6") {
      durationMatch = emp.monthsInCurrentUnit >= 6;
    }

    let statusMatch = true;
    if (filterStatus !== "all") {
      if (filterStatus === "active")
        statusMatch =
          !emp.workingAs &&
          !emp.lightDutyAs &&
          !emp.leaveReason &&
          !emp.suspensionReason &&
          !emp.deputationTo &&
          !emp.trainingType &&
          !emp.workArrangementUnit;
      else if (filterStatus === "od") statusMatch = !!emp.workingAs;
      else if (filterStatus === "ld") statusMatch = !!emp.lightDutyAs;
      else if (filterStatus === "leave") statusMatch = !!emp.leaveReason;
      else if (filterStatus === "suspended")
        statusMatch = !!emp.suspensionReason;
      else if (filterStatus === "deputation") statusMatch = !!emp.deputationTo;
      else if (filterStatus === "training") statusMatch = !!emp.trainingType;
      else if (filterStatus === "wa") statusMatch = !!emp.workArrangementUnit;
    }

    return (
      categoryMatch &&
      unitMatch &&
      badaliMatch &&
      eligibilityMatch &&
      searchMatch &&
      durationMatch &&
      statusMatch
    );
  });

  const filteredEmployeesData = filteredEmployees.map((e) => ({
    "PEN Number": e.penNumber,
    Name: e.name,
    Category: e.category,
    "Current Unit": e.currentUnit,
    "Home Unit": e.homeUnit,
    "System Months": e.monthsInCurrentUnit,
    "Date of Entry (Service)": e.dateOfEntryInService || "-",
    "Working As (OD)": e.workingAs || "-",
    "Leave Reason": e.leaveReason || "-",
    "Leave Duration (Months)": e.leaveMonths || 0,
    "Light Duty As": e.lightDutyAs || "-",
    "Suspension Reason": e.suspensionReason || "-",
    "Deputation To": e.deputationTo || "-",
    "Training Type": e.trainingType || "-",
    "Work Arrangement": e.workArrangementUnit
      ? `${e.workArrangementUnit} (${e.workArrangementFromDate} to ${e.workArrangementToDate})`
      : "-",
  }));

  const dashboardTableDataRaw = units
    .filter((unit) => filterUnit === "all" || unit.name === filterUnit)
    .filter(
      (unit) =>
        searchQuery.trim() === "" ||
        unit.name.toLowerCase().includes(searchQuery.toLowerCase()),
    )
    .flatMap((unit) => {
      const strengths = unit.sanctionedStrength || {};
      return Object.keys(strengths)
        .filter(
          (category) => filterCategory === "all" || category === filterCategory,
        )
        .map((category) => {
          const sanctioned = strengths[category];
          const sanctionedBadali =
            (unit as any).sanctionedBadaliStrength?.[category] || 0;
          const countMetrics = (emps: Employee[]) => {
            const posted = emps.filter(
              (e) => e.currentUnit === unit.name,
            ).length;
            const waOut = emps.filter(
              (e) => e.currentUnit === unit.name && !!e.workArrangementUnit,
            ).length;
            const waIn = emps.filter(
              (e) => e.workArrangementUnit === unit.name,
            ).length;
            const otherDuty = emps.filter(
              (e) => e.currentUnit === unit.name && !!e.workingAs,
            ).length;
            const lightDuty = emps.filter(
              (e) => e.currentUnit === unit.name && !!e.lightDutyAs,
            ).length;
            const onLeave = emps.filter(
              (e) => e.currentUnit === unit.name && !!e.leaveReason,
            ).length;
            const suspended = emps.filter(
              (e) => e.currentUnit === unit.name && !!e.suspensionReason,
            ).length;
            const deputation = emps.filter(
              (e) => e.currentUnit === unit.name && !!e.deputationTo,
            ).length;
            const actual =
              posted +
              waIn -
              waOut -
              otherDuty -
              lightDuty -
              onLeave -
              suspended -
              deputation;
            return {
              posted,
              waIn,
              waOut,
              otherDuty,
              lightDuty,
              onLeave,
              suspended,
              deputation,
              actual,
            };
          };
          const empsInCategoryAll = employees.filter((e) => e.category === category);

          const totalMetrics = countMetrics(empsInCategoryAll);
          const permMetrics = countMetrics(
            empsInCategoryAll.filter((e) => !e.isBadali),
          );
          const badaliMetrics = countMetrics(
            empsInCategoryAll.filter((e) => !!e.isBadali),
          );

          return {
            id: `${unit.id}-${category}`,
            "Unit Name": unit.name,
            Category: category,
            Sanctioned: sanctioned,
            "Sanctioned (Badali)": sanctionedBadali,

            total: totalMetrics,
            perm: permMetrics,
            badali: badaliMetrics,

            "Posted (Total)": totalMetrics.posted,
            "Actual (Perm)": permMetrics.actual,
            "Actual (Badali)": badaliMetrics.actual,
            "WA In": totalMetrics.waIn,
            "WA Out": totalMetrics.waOut,
            "Other Duty": totalMetrics.otherDuty,
            "Light Duty": totalMetrics.lightDuty,
            "On Leave": totalMetrics.onLeave,
            Suspended: totalMetrics.suspended,
            Deputation: totalMetrics.deputation,
            "Actual (Total)": totalMetrics.actual,
            "Excess (Perm)": Math.max(0, permMetrics.actual - sanctioned),
            "Shortage (Perm)": Math.max(0, sanctioned - permMetrics.actual),
            "Excess (Badali)": Math.max(
              0,
              badaliMetrics.actual - sanctionedBadali,
            ),
            "Shortage (Badali)": Math.max(
              0,
              sanctionedBadali - badaliMetrics.actual,
            ),
            "Excess (Total)": Math.max(
              0,
              totalMetrics.actual - (sanctioned + sanctionedBadali),
            ),
            "Shortage (Total)": Math.max(
              0,
              sanctioned + sanctionedBadali - totalMetrics.actual,
            ),
          };
        });
    });

  const displayActualAcrossAll = strengthTab === "badali" ? employees.filter(e => e.isBadali).length : strengthTab === "permanent" ? employees.filter(e => !e.isBadali).length : employees.length;
  const displaySanctionedAcrossAll = units.reduce((acc, unit) => {
    let s = 0;
    if (strengthTab === "total" || strengthTab === "permanent") {
      if (unit.sanctionedStrength) {
        Object.values(unit.sanctionedStrength).forEach((val) => (s += val as number));
      }
    }
    if (strengthTab === "total" || strengthTab === "badali") {
      if ((unit as any).sanctionedBadaliStrength) {
        Object.values((unit as any).sanctionedBadaliStrength).forEach((val) => (s += val as number));
      }
    }
    return acc + s;
  }, 0);
  const displayWaCount = employees.filter(e => e.workArrangementUnit && (strengthTab === "total" || (strengthTab === "badali" ? e.isBadali : !e.isBadali))).length;
  const overallDiff = displayActualAcrossAll - displaySanctionedAcrossAll;

  const getDashboardSortValue = (row: any, key: string, tab: "total" | "permanent" | "badali") => {
    if (key === "Unit Name") return row["Unit Name"];
    if (key === "Category") return row["Category"];
    
    const m = tab === "badali" ? row.badali : (tab === "permanent" ? row.perm : row.total);
    const s = tab === "badali" ? row["Sanctioned (Badali)"] : (tab === "permanent" ? row["Sanctioned"] : (row["Sanctioned"] + row["Sanctioned (Badali)"]));
    
    if (key === "Sanctioned") return s;
    if (key === "Posted (Total)") return m.posted;
    if (key === "WA In") return m.waIn;
    if (key === "WA Out") return m.waOut;
    if (key === "Other Duty") return m.otherDuty;
    if (key === "Light Duty") return m.lightDuty;
    if (key === "On Leave") return m.onLeave;
    if (key === "Suspended") return m.suspended;
    if (key === "Deputation") return m.deputation;
    if (key === "Actual") return m.actual;
    if (key === "Excess") return Math.max(0, m.actual - s);
    if (key === "Shortage") return Math.max(0, s - m.actual);
    
    return row[key];
  };

  const dashboardTableData = dashboardTableDataRaw.sort((a, b) => {
    const valA = getDashboardSortValue(a, dashboardSort.key, strengthTab);
    const valB = getDashboardSortValue(b, dashboardSort.key, strengthTab);
    if (typeof valA === "string" && typeof valB === "string") {
      return dashboardSort.dir === "asc"
        ? valA.localeCompare(valB)
        : valB.localeCompare(valA);
    } else if (typeof valA === "number" && typeof valB === "number") {
      return dashboardSort.dir === "asc" ? valA - valB : valB - valA;
    }
    return 0;
  });

  const handleDashboardSort = (key: string) => {
    if (dashboardSort.key === key) {
      setDashboardSort({
        key,
        dir: dashboardSort.dir === "asc" ? "desc" : "asc",
      });
    } else {
      setDashboardSort({ key, dir: "asc" });
    }
  };

  const eligibleTransfersData = filteredEmployees
    .filter((e) => e.isEligible)
    .map((emp) => ({
      Employee: `${emp.name} (${emp.penNumber || "N/A"})`,
      Category: emp.category,
      "Current Unit": emp.currentUnit,
      Months: emp.monthsInCurrentUnit,
      "Home Unit": emp.homeUnit,
      "Distance (km)": emp.distanceToHome,
    }));

  const workArrangementsData = filteredEmployees
    .filter((e) => e.workArrangementUnit)
    .map((emp) => ({
      Employee: `${emp.name} (${emp.penNumber || "N/A"})`,
      Category: emp.category,
      "Origin Unit": emp.currentUnit,
      "WA Unit": emp.workArrangementUnit,
      From: emp.workArrangementFromDate,
      To: emp.workArrangementToDate,
      Reason: emp.workArrangementReason,
      "Order No": emp.workArrangementOrderNo,
    }));

  const lightDutyData = filteredEmployees
    .filter((e) => e.lightDutyAs)
    .map((emp) => ({
      Employee: `${emp.name} (${emp.penNumber || "N/A"})`,
      Category: emp.category,
      "Current Unit": emp.currentUnit,
      "Light Duty As": emp.lightDutyAs,
    }));

  const otherDutyData = filteredEmployees
    .filter((e) => e.workingAs)
    .map((emp) => ({
      Employee: `${emp.name} (${emp.penNumber || "N/A"})`,
      Category: emp.category,
      "Current Unit": emp.currentUnit,
      "Working As": emp.workingAs,
    }));

  const badaliData = filteredEmployees
    .filter((e) => e.isBadali)
    .map((emp) => ({
      Employee: `${emp.name} (${emp.penNumber || "N/A"})`,
      Category: emp.category,
      "Current Unit": emp.currentUnit,
      "Date of Entry in Service": emp.dateOfEntryInService,
      "Date of Entry in Current Unit": emp.dateOfEntry,
    }));

  const expiredWaData = filteredEmployees
    .filter((e) => {
      if (!e.workArrangementUnit || !e.workArrangementToDate) return false;
      const expDate = new Date(e.workArrangementToDate);
      return expDate.getTime() < new Date().getTime();
    })
    .map((emp) => ({
      Employee: `${emp.name} (${emp.penNumber || "N/A"})`,
      Category: emp.category,
      "Origin Unit": emp.currentUnit,
      "WA Unit": emp.workArrangementUnit,
      To: emp.workArrangementToDate,
      Reason: emp.workArrangementReason,
    }));

  const retirementData = employees
    .map((e) => {
      return {
        emp: e,
        date: getRetirementDate(e.dob, e.dateOfEntryInService, e.isBadali),
      };
    })
    .filter((e) => e.date !== null)
    .sort((a, b) => a.date!.getTime() - b.date!.getTime())
    .map(({ emp, date }) => ({
      Name: `${emp.name} (${emp.penNumber || "N/A"})`,
      "PEN Number": emp.penNumber,
      Category: emp.category,
      "Current Unit": emp.currentUnit,
      "Retirement Date": date ? date.toLocaleDateString() : "-",
    }));

  const filteredHistory = history.filter((h) => {
    return (
      searchQuery.trim() === "" ||
      (h.penNumber &&
        h.penNumber.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (h.remarks &&
        h.remarks.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (h.eventType &&
        h.eventType.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  });

  const historyData = filteredHistory.map((h) => ({
    Date: new Date(h.timestamp).toLocaleString(),
    "Event Type": h.eventType,
    "Employee ID": h.employeeId,
    "PEN Number": h.penNumber,
    Remarks: h.remarks || "-",
  }));

  const unitShortagesData = units
    .filter((u) => filterUnit === "all" || u.name === filterUnit)
    .filter(
      (u) =>
        searchQuery.trim() === "" ||
        u.name.toLowerCase().includes(searchQuery.toLowerCase()),
    )
    .map((u) => {
      let totalS = 0;
      let totalA = 0;
      Object.keys(u.sanctionedStrength || {})
        .filter((c) => filterCategory === "all" || c === filterCategory)
        .forEach((c) => {
          totalS += (u.sanctionedStrength || {})[c];
          totalA += employees.filter(
            (e) => e.currentUnit === u.name && e.category === c,
          ).length;
        });
      return {
        "Unit Name": u.name,
        Sanctioned: totalS,
        Actual: totalA,
        Difference: totalA - totalS,
      };
    });

  const categoryVacancyData = categories
    .filter((c) => filterCategory === "all" || c.name === filterCategory)
    .filter(
      (c) =>
        searchQuery.trim() === "" ||
        c.name.toLowerCase().includes(searchQuery.toLowerCase()),
    )
    .map((c) => {
      let totalS = 0;
      units.forEach((u) => {
        if (u.sanctionedStrength?.[c.name])
          totalS += u.sanctionedStrength[c.name];
      });
      const totalA = employees.filter((e) => e.category === c.name).length;
      return {
        Category: c.name,
        Sanctioned: totalS,
        Actual: totalA,
        Difference: totalA - totalS,
      };
    });

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans transition-colors duration-200">
      <header className="bg-primary text-primary-foreground p-4 shadow-md">
        <div className="container mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <BusIcon className="w-8 h-8" />
            <h1 className="text-xl font-bold tracking-tight">
              KSRTC Transfer & Strength Hub
            </h1>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-sm opacity-80 hidden md:block">
              Kerala State Road Transport Corporation
            </div>

            <div className="flex items-center gap-2">
              <Select value={themeColor} onValueChange={setThemeColor}>
                <SelectTrigger className="w-[120px] h-8 bg-transparent border-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/10">
                  <SelectValue placeholder="Theme" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="default">Slate (Default)</SelectItem>
                  <SelectItem value="rose">Rose</SelectItem>
                  <SelectItem value="ocean">Ocean</SelectItem>
                  <SelectItem value="forest">Forest</SelectItem>
                  <SelectItem value="amber">Amber</SelectItem>
                </SelectContent>
              </Select>

              <Button
                variant="ghost"
                size="icon"
                onClick={toggleTheme}
                className="hover:bg-primary-foreground/20 text-primary-foreground"
              >
                {isDarkMode ? (
                  <SunIcon className="w-5 h-5" />
                ) : (
                  <MoonIcon className="w-5 h-5" />
                )}
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto p-4 md:p-6 lg:p-8">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-gray-500 animate-pulse">
              Loading corporate data...
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <Card>
              <CardContent className="pt-6 pb-2">
                <EmployeeFilters
                  searchQuery={searchQuery}
                  setSearchQuery={setSearchQuery}
                  filterCategory={filterCategory}
                  setFilterCategory={setFilterCategory}
                  filterUnit={filterUnit}
                  setFilterUnit={setFilterUnit}
                  categories={categories}
                  units={units}
                  filterBadaliStatus={filterBadaliStatus}
                  setFilterBadaliStatus={setFilterBadaliStatus}
                />
              </CardContent>
            </Card>

            <Tabs defaultValue="dashboard" className="space-y-6">
              <TabsList className="flex flex-wrap w-full gap-2 p-1 lg:w-full bg-muted/50 rounded-lg">
                <TabsTrigger value="dashboard">
                  <UsersIcon className="w-4 h-4 mr-2" /> Strength
                </TabsTrigger>
                <TabsTrigger value="employees">
                  <UserIcon className="w-4 h-4 mr-2" /> Employees
                </TabsTrigger>
                <TabsTrigger value="categories">
                  <FolderIcon className="w-4 h-4 mr-2" /> Categories
                </TabsTrigger>
                <TabsTrigger value="transfers">
                  <ArrowRightLeftIcon className="w-4 h-4 mr-2" /> Transfers
                </TabsTrigger>
                <TabsTrigger value="work-arrangements">
                  <UsersIcon className="w-4 h-4 mr-2" /> WA
                </TabsTrigger>
                <TabsTrigger value="light-duty">
                  <UsersIcon className="w-4 h-4 mr-2" /> Light Duty
                </TabsTrigger>
                <TabsTrigger value="other-duty">
                  <UsersIcon className="w-4 h-4 mr-2" /> Other Duty
                </TabsTrigger>
                <TabsTrigger value="badali">
                  <UsersIcon className="w-4 h-4 mr-2" /> Badali
                </TabsTrigger>
                <TabsTrigger value="deceased">
                  <UsersIcon className="w-4 h-4 mr-2" /> Deceased
                </TabsTrigger>
                <TabsTrigger value="analytics">
                  <UsersIcon className="w-4 h-4 mr-2" /> Analytics
                </TabsTrigger>
                <TabsTrigger value="retirement">
                  <UsersIcon className="w-4 h-4 mr-2" /> Retirement
                </TabsTrigger>
                <TabsTrigger value="history">
                  <ArrowRightLeftIcon className="w-4 h-4 mr-2" /> Audit
                </TabsTrigger>
              </TabsList>

              <TabsContent value="dashboard" className="space-y-4">
                <Tabs value={strengthTab} onValueChange={(v: any) => setStrengthTab(v)} className="space-y-4">
                  <TabsList className="bg-muted lg:w-[400px] rounded-lg p-1">
                    <TabsTrigger className="flex-1" value="total">Total Strength</TabsTrigger>
                    <TabsTrigger className="flex-1" value="permanent">Permanent Staff</TabsTrigger>
                    <TabsTrigger className="flex-1" value="badali">Badali Staff</TabsTrigger>
                  </TabsList>
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card>
                      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                        <CardTitle className="text-sm font-medium">
                          {strengthTab === "badali" ? "Total Badali Staff" : strengthTab === "permanent" ? "Total Permanent Staff" : "Total Staff Count"}
                        </CardTitle>
                        <UsersIcon className="w-4 h-4 text-gray-500" />
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">
                          {displayActualAcrossAll}
                        </div>
                        <p className="text-xs text-gray-500">In database</p>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                        <CardTitle className="text-sm font-medium">
                          Total Sanctioned {strengthTab !== "total" ? `(${strengthTab === "permanent" ? "Perm" : "Badali"})` : ""}
                        </CardTitle>
                        <UsersIcon className="w-4 h-4 text-gray-500" />
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">
                          {displaySanctionedAcrossAll}
                        </div>
                        <p className="text-xs text-gray-500">Across all units</p>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                        <CardTitle className="text-sm font-medium">
                          Sanctioned vs Actual
                        </CardTitle>
                        <ArrowRightLeftIcon className="w-4 h-4 text-gray-500" />
                      </CardHeader>
                      <CardContent>
                        <div
                          className={`text-2xl font-bold ${overallDiff > 0 ? "text-red-600" : overallDiff < 0 ? "text-orange-600" : ""}`}
                        >
                          {overallDiff > 0
                            ? `+${overallDiff} (Excess)`
                            : overallDiff < 0
                              ? `${Math.abs(overallDiff)} (Shortage)`
                              : "Balanced"}
                        </div>
                        <p className="text-xs text-gray-500">Difference</p>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                        <CardTitle className="text-sm font-medium">
                          On Work Arrangement
                        </CardTitle>
                        <MapPinIcon className="w-4 h-4 text-gray-500" />
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">{displayWaCount}</div>
                        <p className="text-xs text-gray-500">Active</p>
                      </CardContent>
                    </Card>
                  </div>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                      <CardTitle>Unit Strength Analysis</CardTitle>
                      <CardDescription>
                        View employee distribution per unit vs sanctioned
                        strength by category. Use Keyboard Arrow Keys (⇅ / ⇄) on the table after clicking to scroll smoothly.
                      </CardDescription>
                    </div>
                    <div className="flex gap-2">
                      <ExportOptions
                        title="Export Unit Strength"
                        data={dashboardTableData}
                        filename="unit_strength_analysis"
                      />
                      <Button
                        variant="outline"
                        onClick={() => setIsBulkStrengthModalOpen(true)}
                      >
                        <UploadIcon className="w-4 h-4 mr-2" /> Bulk Upload
                        Strength
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="p-0">
                    <div 
                      className="overflow-auto max-h-[600px] border rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500/50 m-4 bg-white"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        const target = e.currentTarget;
                        const scrollSpeed = 60; // scroll speed in pixels
                        if (e.key === "ArrowUp") {
                          target.scrollTop -= scrollSpeed;
                          e.preventDefault();
                        } else if (e.key === "ArrowDown") {
                          target.scrollTop += scrollSpeed;
                          e.preventDefault();
                        } else if (e.key === "ArrowLeft") {
                          target.scrollLeft -= scrollSpeed;
                          e.preventDefault();
                        } else if (e.key === "ArrowRight") {
                          target.scrollLeft += scrollSpeed;
                          e.preventDefault();
                        }
                      }}
                    >
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="bg-white sticky left-0 z-10 w-[48px] shadow-[1px_0_0_#e2e8f0]">No.</TableHead>
                          <TableHead
                            className="bg-white sticky left-[48px] z-10 cursor-pointer hover:bg-gray-50 transition-colors shadow-[1px_0_0_#e2e8f0]"
                            style={{ minWidth: '200px' }}
                            onClick={() => handleDashboardSort("Unit Name")}
                          >
                            Unit Name{" "}
                            {dashboardSort.key === "Unit Name" &&
                              (dashboardSort.dir === "asc" ? "↑" : "↓")}
                          </TableHead>
                          <TableHead
                            className="cursor-pointer hover:bg-gray-50 transition-colors"
                            onClick={() => handleDashboardSort("Category")}
                          >
                            Category{" "}
                            {dashboardSort.key === "Category" &&
                              (dashboardSort.dir === "asc" ? "↑" : "↓")}
                          </TableHead>
                          <TableHead
                            className="text-right cursor-pointer hover:bg-gray-50 transition-colors"
                            onClick={() => handleDashboardSort("Sanctioned")}
                          >
                            Sanctioned{" "}
                            {dashboardSort.key === "Sanctioned" &&
                              (dashboardSort.dir === "asc" ? "↑" : "↓")}
                          </TableHead>
                          <TableHead
                            className="text-right cursor-pointer hover:bg-gray-50 transition-colors"
                            onClick={() => handleDashboardSort("Posted (Total)")}
                          >
                            Posted{" "}
                            {dashboardSort.key === "Posted (Total)" &&
                              (dashboardSort.dir === "asc" ? "↑" : "↓")}
                          </TableHead>
                          <TableHead
                            className="text-right text-indigo-600 cursor-pointer hover:bg-indigo-50 transition-colors"
                            onClick={() => handleDashboardSort("WA In")}
                          >
                            WA In{" "}
                            {dashboardSort.key === "WA In" &&
                              (dashboardSort.dir === "asc" ? "↑" : "↓")}
                          </TableHead>
                          <TableHead
                            className="text-right text-indigo-600 cursor-pointer hover:bg-indigo-50 transition-colors"
                            onClick={() => handleDashboardSort("WA Out")}
                          >
                            WA Out{" "}
                            {dashboardSort.key === "WA Out" &&
                              (dashboardSort.dir === "asc" ? "↑" : "↓")}
                          </TableHead>
                          <TableHead
                            className="text-right cursor-pointer hover:bg-gray-50 transition-colors"
                            onClick={() => handleDashboardSort("Other Duty")}
                          >
                            Other Duty{" "}
                            {dashboardSort.key === "Other Duty" &&
                              (dashboardSort.dir === "asc" ? "↑" : "↓")}
                          </TableHead>
                          <TableHead
                            className="text-right cursor-pointer hover:bg-gray-50 transition-colors"
                            onClick={() => handleDashboardSort("Light Duty")}
                          >
                            Light Duty{" "}
                            {dashboardSort.key === "Light Duty" &&
                              (dashboardSort.dir === "asc" ? "↑" : "↓")}
                          </TableHead>
                          <TableHead
                            className="text-right cursor-pointer hover:bg-gray-50 transition-colors"
                            onClick={() => handleDashboardSort("On Leave")}
                          >
                            On Leave{" "}
                            {dashboardSort.key === "On Leave" &&
                              (dashboardSort.dir === "asc" ? "↑" : "↓")}
                          </TableHead>
                          <TableHead
                            className="text-right cursor-pointer hover:bg-gray-50 transition-colors"
                            onClick={() => handleDashboardSort("Suspended")}
                          >
                            Suspended{" "}
                            {dashboardSort.key === "Suspended" &&
                              (dashboardSort.dir === "asc" ? "↑" : "↓")}
                          </TableHead>
                          <TableHead
                            className="text-right cursor-pointer hover:bg-gray-50 transition-colors"
                            onClick={() => handleDashboardSort("Deputation")}
                          >
                            Deputation{" "}
                            {dashboardSort.key === "Deputation" &&
                              (dashboardSort.dir === "asc" ? "↑" : "↓")}
                          </TableHead>
                          <TableHead
                            className="text-right font-bold cursor-pointer hover:bg-gray-50 transition-colors"
                            onClick={() => handleDashboardSort("Actual")}
                          >
                            Actual{" "}
                            {dashboardSort.key === "Actual" &&
                              (dashboardSort.dir === "asc" ? "↑" : "↓")}
                          </TableHead>
                          <TableHead
                            className="text-right text-gray-600 cursor-pointer hover:bg-gray-50 transition-colors"
                            onClick={() => handleDashboardSort("Excess")}
                          >
                            Excess{" "}
                            {dashboardSort.key === "Excess" &&
                              (dashboardSort.dir === "asc" ? "↑" : "↓")}
                          </TableHead>
                          <TableHead
                            className="text-right text-orange-600 cursor-pointer hover:bg-orange-50 transition-colors"
                            onClick={() =>
                              handleDashboardSort("Shortage")
                            }
                          >
                            Shortage{" "}
                            {dashboardSort.key === "Shortage" &&
                              (dashboardSort.dir === "asc" ? "↑" : "↓")}
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {dashboardTableData.map((data, idx) => {
                          const m = strengthTab === "badali" ? data.badali : (strengthTab === "permanent" ? data.perm : data.total);
                          const s = strengthTab === "badali" ? data["Sanctioned (Badali)"] : (strengthTab === "permanent" ? data["Sanctioned"] : data["Sanctioned"] + data["Sanctioned (Badali)"]);
                          const actual = m.actual;
                          const excess = Math.max(0, actual - s);
                          const shortage = Math.max(0, s - actual);
                          
                          return (
                            <TableRow key={data.id}>
                              <TableCell className="bg-white sticky left-0 z-10 text-gray-500 font-mono text-xs shadow-[1px_0_0_#e2e8f0]">
                                {idx + 1}
                              </TableCell>
                              <TableCell className="bg-white sticky left-[48px] z-10 font-medium whitespace-nowrap shadow-[1px_0_0_#e2e8f0]">
                                {data["Unit Name"]}
                              </TableCell>
                              <TableCell className="whitespace-nowrap">{data["Category"]}</TableCell>
                              <TableCell className="text-right">
                                {s > 0 ? s : "-"}
                              </TableCell>
                              <TableCell className="text-right">
                                {m.posted > 0 ? m.posted : "-"}
                              </TableCell>
                              <TableCell className="text-right text-indigo-600">
                                {m.waIn > 0 ? `+${m.waIn}` : "-"}
                              </TableCell>
                              <TableCell className="text-right text-indigo-600">
                                {m.waOut > 0 ? `-${m.waOut}` : "-"}
                              </TableCell>
                              <TableCell className="text-right">
                                {m.otherDuty > 0 ? m.otherDuty : "-"}
                              </TableCell>
                              <TableCell className="text-right">
                                {m.lightDuty > 0 ? m.lightDuty : "-"}
                              </TableCell>
                              <TableCell className="text-right">
                                {m.onLeave > 0 ? m.onLeave : "-"}
                              </TableCell>
                              <TableCell className="text-right">
                                {m.suspended > 0 ? m.suspended : "-"}
                              </TableCell>
                              <TableCell className="text-right">
                                {m.deputation > 0 ? m.deputation : "-"}
                              </TableCell>
                              <TableCell className="text-right font-bold">
                                {actual > 0 ? actual : "-"}
                              </TableCell>
                              <TableCell className="text-right text-gray-600">
                                {excess > 0 ? `+${excess}` : "-"}
                              </TableCell>
                              <TableCell className="text-right text-orange-600 font-semibold">
                                {shortage > 0 ? `-${shortage}` : "-"}
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                    </div>
                  </CardContent>
                </Card>
                </Tabs>
              </TabsContent>

              <TabsContent value="employees">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <div>
                      <CardTitle>Employee Master List</CardTitle>
                      <CardDescription>
                        View all staff and their incumbency status.
                      </CardDescription>
                    </div>
                    <div className="flex gap-2">
                      <ExportOptions
                        data={filteredEmployeesData}
                        filename="employees_master_list"
                        title="Export Employees"
                      />
                      <Button
                        variant="outline"
                        onClick={() => setIsBulkUploadModalOpen(true)}
                      >
                        <UploadIcon className="w-4 h-4 mr-2" /> Bulk Upload
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => setIsBulkTransferModalOpen(true)}
                      >
                        <ArrowRightLeftIcon className="w-4 h-4 mr-2" /> Bulk
                        Transfer
                      </Button>
                      <Button onClick={() => setIsAddEmployeeModalOpen(true)}>
                        + Add Employee
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4 pt-4">
                    <div className="flex flex-col sm:flex-row flex-wrap gap-4 mb-6">
                      <div className="w-full sm:w-[240px]">
                        <label className="text-sm font-medium text-gray-700 block mb-1.5">
                          Transfer Eligibility
                        </label>
                        <Select
                          value={filterEligibility}
                          onValueChange={setFilterEligibility}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Filter by Eligibility" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All Employees</SelectItem>
                            <SelectItem value="eligible">
                              Eligible for Transfer
                            </SelectItem>
                            <SelectItem value="pending">
                              Pending Transfer
                            </SelectItem>
                            <SelectItem value="home">At Home Unit</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="w-full sm:w-[320px]">
                        <label className="text-sm font-medium text-gray-700 block mb-1.5">
                          Time at Current Unit
                        </label>
                        <Select
                          value={filterTransferDuration}
                          onValueChange={setFilterTransferDuration}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Time at Unit" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All Transfers</SelectItem>
                            <SelectItem value="under_6">
                              Transferred within last 6 months
                            </SelectItem>
                            <SelectItem value="over_6">
                              Transferred over 6 months ago
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="w-full sm:w-[240px]">
                        <label className="text-sm font-medium text-gray-700 block mb-1.5">
                          Employee Status
                        </label>
                        <Select
                          value={filterStatus}
                          onValueChange={setFilterStatus}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Filter by Status" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All Statuses</SelectItem>
                            <SelectItem value="active">
                              Active (Posted Only)
                            </SelectItem>
                            <SelectItem value="wa">Work Arrangement</SelectItem>
                            <SelectItem value="od">Other Duty</SelectItem>
                            <SelectItem value="ld">Light Duty</SelectItem>
                            <SelectItem value="leave">
                              On Leave / Long Leave
                            </SelectItem>
                            <SelectItem value="suspended">Suspended</SelectItem>
                            <SelectItem value="deputation">
                              Deputation
                            </SelectItem>
                            <SelectItem value="training">
                              Training / Special Duty
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-16">SL No.</TableHead>
                          <TableHead
                            className="cursor-pointer hover:bg-gray-50 transition-colors"
                            onClick={() =>
                              handleTableSort("employees", "penNumber")
                            }
                          >
                            PEN{getSortIcon("employees", "penNumber")}
                          </TableHead>
                          <TableHead
                            className="cursor-pointer hover:bg-gray-50 transition-colors"
                            onClick={() => handleTableSort("employees", "name")}
                          >
                            Name{getSortIcon("employees", "name")}
                          </TableHead>
                          <TableHead
                            className="cursor-pointer hover:bg-gray-50 transition-colors"
                            onClick={() =>
                              handleTableSort("employees", "category")
                            }
                          >
                            Category{getSortIcon("employees", "category")}
                          </TableHead>
                          <TableHead
                            className="cursor-pointer hover:bg-gray-50 transition-colors"
                            onClick={() =>
                              handleTableSort("employees", "currentUnit")
                            }
                          >
                            Current Unit
                            {getSortIcon("employees", "currentUnit")}
                          </TableHead>
                          <TableHead
                            className="cursor-pointer hover:bg-gray-50 transition-colors"
                            onClick={() =>
                              handleTableSort("employees", "homeUnit")
                            }
                          >
                            Home Unit{getSortIcon("employees", "homeUnit")}
                          </TableHead>
                          <TableHead
                            className="cursor-pointer hover:bg-gray-50 transition-colors"
                            onClick={() =>
                              handleTableSort(
                                "employees",
                                "monthsInCurrentUnit",
                              )
                            }
                          >
                            Time at Unit
                            {getSortIcon("employees", "monthsInCurrentUnit")}
                          </TableHead>
                          <TableHead
                            className="cursor-pointer hover:bg-gray-50 transition-colors"
                            onClick={() =>
                              handleTableSort("employees", "isEligible")
                            }
                          >
                            Transfer Eligibility
                            {getSortIcon("employees", "isEligible")}
                          </TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {getSortedData(
                          filteredEmployees,
                          "employees",
                          "name",
                          "asc",
                        ).map((emp, idx) => (
                          <TableRow key={emp.id}>
                            <TableCell className="text-gray-500 font-mono text-xs">
                              {idx + 1}
                            </TableCell>
                            <TableCell className="font-mono text-sm text-gray-500">
                              {emp.penNumber || "N/A"}
                            </TableCell>
                            <TableCell>
                              <div className="font-medium flex items-center">
                                {emp.name}{" "}
                                <span className="text-gray-400 font-mono text-xs ml-1">
                                  ({emp.penNumber || "N/A"})
                                </span>
                                {emp.isBadali && (
                                  <Badge
                                    variant="secondary"
                                    className="ml-2 bg-yellow-100 text-yellow-800 text-[10px] py-0 px-1 border-yellow-200"
                                  >
                                    Badali
                                  </Badge>
                                )}
                              </div>
                              {emp.workArrangementUnit && (
                                <div
                                  className="text-xs text-indigo-600 mt-0.5"
                                  title={`Arranged at ${emp.workArrangementUnit} from ${emp.workArrangementFromDate} to ${emp.workArrangementToDate}`}
                                >
                                  WA: {emp.workArrangementUnit}
                                </div>
                              )}
                              {emp.workingAs && (
                                <div className="text-xs text-orange-600 mt-0.5">
                                  OD: {emp.workingAs}
                                </div>
                              )}
                              {emp.lightDutyAs && (
                                <div className="text-xs text-cyan-600 mt-0.5">
                                  LD: {emp.lightDutyAs}
                                </div>
                              )}
                              {emp.leaveReason && (
                                <div className="text-xs text-red-600 mt-0.5">
                                  Leave: {emp.leaveReason}{emp.leaveMonths ? ` (${emp.leaveMonths} mo)` : ""}
                                </div>
                              )}
                              {emp.suspensionReason && (
                                <div className="text-xs text-red-800 mt-0.5 font-semibold">
                                  Suspended: {emp.suspensionReason}
                                </div>
                              )}
                              {emp.deputationTo && (
                                <div className="text-xs text-purple-600 mt-0.5">
                                  Deputation: {emp.deputationTo}
                                </div>
                              )}
                              {emp.trainingType && (
                                <div className="text-xs text-teal-600 mt-0.5">
                                  Training/SD: {emp.trainingType}
                                </div>
                              )}
                            </TableCell>
                            <TableCell>{emp.category}</TableCell>
                            <TableCell>{emp.currentUnit}</TableCell>
                            <TableCell>
                              {emp.homeUnit}
                              {emp.currentUnit !== emp.homeUnit && (
                                <span className="text-gray-500 text-xs ml-1">
                                  ({emp.distanceToHome} km)
                                </span>
                              )}
                            </TableCell>
                            <TableCell>{emp.monthsInCurrentUnit} mo</TableCell>
                            <TableCell>
                              {emp.currentUnit === emp.homeUnit ? (
                                <Badge
                                  variant="outline"
                                  className="text-gray-500"
                                >
                                  At Home Unit
                                </Badge>
                              ) : emp.isEligible ? (
                                <Badge className="bg-green-600">
                                  Eligible ({emp.requiredIncumbencyMonths} mo
                                  req)
                                </Badge>
                              ) : (
                                <Badge variant="destructive">
                                  Pending ({emp.monthsInCurrentUnit}/
                                  {emp.requiredIncumbencyMonths} mo)
                                </Badge>
                              )}
                            </TableCell>
                            <TableCell className="text-right whitespace-nowrap">
                              {!emp.workArrangementUnit && (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => {
                                    setWaEmployee(emp);
                                    setIsWAModalOpen(true);
                                  }}
                                  className="text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50"
                                  title="Assign Work Arrangement"
                                >
                                  <UserIcon className="h-4 w-4" />
                                </Button>
                              )}
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => {
                                  setTransferringEmployee(emp);
                                  setIsTransferModalOpen(true);
                                }}
                                className="text-green-600 hover:text-green-800 hover:bg-green-50"
                                title="Transfer"
                              >
                                <ArrowRightLeftIcon className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleEditClick(emp)}
                                className="text-blue-500 hover:text-blue-700 hover:bg-blue-50"
                                title="Edit"
                              >
                                <PencilIcon className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleDeleteEmployee(emp.id)}
                                className="text-red-500 hover:text-red-700 hover:bg-red-50"
                                title="Delete"
                              >
                                <TrashIcon className="h-4 w-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="categories" className="space-y-4">
                <CategoryManager
                  categories={categories}
                  categoryGroups={categoryGroups}
                  onRefresh={fetchEmployees}
                />
              </TabsContent>

              <TabsContent value="transfers">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                      <CardTitle>Process Transfers</CardTitle>
                      <CardDescription>
                        Select eligible employees and repatraite them or
                        transfer based on criteria.
                      </CardDescription>
                    </div>
                    <ExportOptions
                      data={eligibleTransfersData}
                      filename="eligible_transfers_list"
                      title="Export Eligible list"
                    />
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-6">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="w-16">SL No.</TableHead>
                            <TableHead
                              className="cursor-pointer hover:bg-gray-50 transition-colors"
                              onClick={() =>
                                handleTableSort("transfers", "name")
                              }
                            >
                              Employee{getSortIcon("transfers", "name")}
                            </TableHead>
                            <TableHead
                              className="cursor-pointer hover:bg-gray-50 transition-colors"
                              onClick={() =>
                                handleTableSort("transfers", "category")
                              }
                            >
                              Category{getSortIcon("transfers", "category")}
                            </TableHead>
                            <TableHead
                              className="cursor-pointer hover:bg-gray-50 transition-colors"
                              onClick={() =>
                                handleTableSort("transfers", "currentUnit")
                              }
                            >
                              Current Unit
                              {getSortIcon("transfers", "currentUnit")}
                            </TableHead>
                            <TableHead
                              className="cursor-pointer hover:bg-gray-50 transition-colors"
                              onClick={() =>
                                handleTableSort(
                                  "transfers",
                                  "monthsInCurrentUnit",
                                )
                              }
                            >
                              Time at Unit
                              {getSortIcon("transfers", "monthsInCurrentUnit")}
                            </TableHead>
                            <TableHead
                              className="cursor-pointer hover:bg-gray-50 transition-colors"
                              onClick={() =>
                                handleTableSort("transfers", "distanceToHome")
                              }
                            >
                              Dist from Home
                              {getSortIcon("transfers", "distanceToHome")}
                            </TableHead>
                            <TableHead>Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {getSortedData(
                            filteredEmployees.filter((e) => e.isEligible),
                            "transfers",
                            "monthsInCurrentUnit",
                            "desc",
                          ).map((emp, idx) => (
                            <TableRow key={emp.id}>
                              <TableCell className="text-gray-500 font-mono text-xs">
                                {idx + 1}
                              </TableCell>
                              <TableCell>
                                <div className="font-semibold text-sm">
                                  {emp.name}
                                </div>
                                <div className="text-xs text-muted-foreground">
                                  {emp.penNumber || "N/A"}
                                </div>
                              </TableCell>
                              <TableCell>{emp.category}</TableCell>
                              <TableCell>{emp.currentUnit}</TableCell>
                              <TableCell>
                                {emp.monthsInCurrentUnit} months
                              </TableCell>
                              <TableCell>
                                {emp.homeUnit} ({emp.distanceToHome} km)
                              </TableCell>
                              <TableCell>
                                <Select
                                  onValueChange={(val: string) => {
                                    if (val) requestTransfer(emp.id, val);
                                  }}
                                >
                                  <SelectTrigger className="w-full sm:w-[350px]">
                                    <SelectValue placeholder="Select Destination" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value={emp.homeUnit}>
                                      Repatriate to: {emp.homeUnit} (0 km)
                                    </SelectItem>
                                    {units
                                      .filter(
                                        (u) =>
                                          u.name !== emp.homeUnit &&
                                          u.name !== emp.currentUnit,
                                      )
                                      .map((u) => {
                                        const dist = getMockDistance(
                                          u.name,
                                          emp.homeUnit,
                                        );
                                        return (
                                          <SelectItem key={u.id} value={u.name}>
                                            {u.name} (Dist: {dist} km to Home)
                                          </SelectItem>
                                        );
                                      })}
                                  </SelectContent>
                                </Select>
                              </TableCell>
                            </TableRow>
                          ))}
                          {filteredEmployees.filter((e) => e.isEligible)
                            .length === 0 && (
                            <TableRow>
                              <TableCell
                                colSpan={7}
                                className="text-center py-8 text-gray-500"
                              >
                                No eligible employees found for transfer
                              </TableCell>
                            </TableRow>
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="work-arrangements" className="space-y-4">
                <Card>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle>Work Arrangement Management</CardTitle>
                        <CardDescription>
                          Manage temporary assignments without losing parent
                          unit incumbency.
                        </CardDescription>
                      </div>
                      <ExportOptions
                        data={workArrangementsData}
                        filename="work_arrangements"
                        title="Export Work Arrangements"
                      />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="border rounded-md">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead
                              className="cursor-pointer hover:bg-gray-50 transition-colors"
                              onClick={() => handleTableSort("wa", "penNumber")}
                            >
                              PEN{getSortIcon("wa", "penNumber")}
                            </TableHead>
                            <TableHead
                              className="cursor-pointer hover:bg-gray-50 transition-colors"
                              onClick={() => handleTableSort("wa", "name")}
                            >
                              Employee{getSortIcon("wa", "name")}
                            </TableHead>
                            <TableHead
                              className="cursor-pointer hover:bg-gray-50 transition-colors"
                              onClick={() => handleTableSort("wa", "category")}
                            >
                              Category{getSortIcon("wa", "category")}
                            </TableHead>
                            <TableHead
                              className="cursor-pointer hover:bg-gray-50 transition-colors"
                              onClick={() =>
                                handleTableSort("wa", "currentUnit")
                              }
                            >
                              Parent Unit{getSortIcon("wa", "currentUnit")}
                            </TableHead>
                            <TableHead
                              className="cursor-pointer hover:bg-gray-50 transition-colors"
                              onClick={() =>
                                handleTableSort("wa", "workArrangementUnit")
                              }
                            >
                              WA Target
                              {getSortIcon("wa", "workArrangementUnit")}
                            </TableHead>
                            <TableHead
                              className="cursor-pointer hover:bg-gray-50 transition-colors"
                              onClick={() =>
                                handleTableSort("wa", "workArrangementToDate")
                              }
                            >
                              Duration
                              {getSortIcon("wa", "workArrangementToDate")}
                            </TableHead>
                            <TableHead className="text-right">
                              Actions
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {getSortedData(
                            filteredEmployees.filter(
                              (e) => e.workArrangementUnit,
                            ),
                            "wa",
                            "workArrangementToDate",
                            "asc",
                          ).map((emp, idx) => {
                            const today = new Date();
                            today.setHours(0, 0, 0, 0);
                            const waDate = emp.workArrangementToDate
                              ? new Date(emp.workArrangementToDate)
                              : null;
                            const isExpiredWa =
                              waDate && waDate.getTime() < today.getTime();
                            const diffTime = waDate
                              ? waDate.getTime() - today.getTime()
                              : 0;
                            const diffDays = Math.ceil(
                              diffTime / (1000 * 60 * 60 * 24),
                            );
                            const isDueSoon = diffDays > 0 && diffDays <= 30;

                            return (
                              <TableRow
                                key={emp.id}
                                className={
                                  isExpiredWa
                                    ? "bg-red-50"
                                    : isDueSoon
                                      ? "bg-orange-50"
                                      : ""
                                }
                              >
                                <TableCell className="text-gray-500 font-mono text-xs">
                                  {idx + 1}
                                </TableCell>
                                <TableCell className="font-mono text-sm text-gray-500">
                                  {emp.penNumber}
                                </TableCell>
                                <TableCell>
                                  <div className="font-medium">
                                    {emp.name}{" "}
                                    <span className="text-gray-400 font-mono text-xs">
                                      ({emp.penNumber || "N/A"})
                                    </span>
                                  </div>
                                  <div className="text-xs text-gray-500">
                                    Order: {emp.workArrangementOrderNo || "N/A"}
                                  </div>
                                </TableCell>
                                <TableCell>{emp.category}</TableCell>
                                <TableCell>{emp.currentUnit}</TableCell>
                                <TableCell className="font-semibold text-indigo-600">
                                  {emp.workArrangementUnit}
                                </TableCell>
                                <TableCell className="text-sm">
                                  {emp.workArrangementFromDate} to{" "}
                                  {emp.workArrangementToDate}
                                  {isExpiredWa && (
                                    <Badge
                                      variant="destructive"
                                      className="ml-2 py-0"
                                    >
                                      Expired
                                    </Badge>
                                  )}
                                  {isDueSoon && (
                                    <Badge className="bg-orange-500 ml-2 py-0">
                                      Exp. in {diffDays}d
                                    </Badge>
                                  )}
                                  <div className="text-xs text-gray-500 mt-1">
                                    {emp.workArrangementReason}
                                  </div>
                                </TableCell>
                                <TableCell className="text-right">
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="text-xs"
                                    onClick={() => endWorkArrangement(emp.id)}
                                  >
                                    End WA
                                  </Button>
                                </TableCell>
                              </TableRow>
                            );
                          })}
                          {filteredEmployees.filter(
                            (e) => e.workArrangementUnit,
                          ).length === 0 && (
                            <TableRow>
                              <TableCell
                                colSpan={7}
                                className="text-center py-6 text-gray-500"
                              >
                                No active work arrangements found.
                              </TableCell>
                            </TableRow>
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="light-duty" className="space-y-4">
                <Card>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle>Light Duty Management</CardTitle>
                        <CardDescription>
                          Manage employees assigned to light duties.
                        </CardDescription>
                      </div>
                      <ExportOptions
                        data={lightDutyData}
                        filename="light_duty"
                        title="Export Light Duty"
                      />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="border rounded-md">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="w-16">SL No.</TableHead>
                            <TableHead
                              className="cursor-pointer hover:bg-gray-50 transition-colors"
                              onClick={() => handleTableSort("ld", "penNumber")}
                            >
                              PEN{getSortIcon("ld", "penNumber")}
                            </TableHead>
                            <TableHead
                              className="cursor-pointer hover:bg-gray-50 transition-colors"
                              onClick={() => handleTableSort("ld", "name")}
                            >
                              Employee{getSortIcon("ld", "name")}
                            </TableHead>
                            <TableHead
                              className="cursor-pointer hover:bg-gray-50 transition-colors"
                              onClick={() => handleTableSort("ld", "category")}
                            >
                              Category{getSortIcon("ld", "category")}
                            </TableHead>
                            <TableHead
                              className="cursor-pointer hover:bg-gray-50 transition-colors"
                              onClick={() =>
                                handleTableSort("ld", "currentUnit")
                              }
                            >
                              Current Unit{getSortIcon("ld", "currentUnit")}
                            </TableHead>
                            <TableHead
                              className="cursor-pointer hover:bg-gray-50 transition-colors"
                              onClick={() =>
                                handleTableSort("ld", "lightDutyAs")
                              }
                            >
                              Light Duty As{getSortIcon("ld", "lightDutyAs")}
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {getSortedData(
                            filteredEmployees.filter((e) => e.lightDutyAs),
                            "ld",
                            "name",
                            "asc",
                          ).map((emp, idx) => (
                            <TableRow key={emp.id}>
                              <TableCell className="text-gray-500 font-mono text-xs">
                                {idx + 1}
                              </TableCell>
                              <TableCell className="font-mono text-sm text-gray-500">
                                {emp.penNumber}
                              </TableCell>
                              <TableCell>
                                <div className="font-medium">
                                  {emp.name}{" "}
                                  <span className="text-gray-400 font-mono text-xs">
                                    ({emp.penNumber || "N/A"})
                                  </span>
                                </div>
                              </TableCell>
                              <TableCell>
                                <Badge variant="outline">{emp.category}</Badge>
                              </TableCell>
                              <TableCell>{emp.currentUnit}</TableCell>
                              <TableCell>{emp.lightDutyAs}</TableCell>
                            </TableRow>
                          ))}
                          {filteredEmployees.filter((e) => e.lightDutyAs)
                            .length === 0 && (
                            <TableRow>
                              <TableCell
                                colSpan={5}
                                className="text-center py-8 text-gray-500"
                              >
                                No employees on light duty
                              </TableCell>
                            </TableRow>
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="other-duty" className="space-y-4">
                <Card>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle>Other Duty Management</CardTitle>
                        <CardDescription>
                          Manage employees assigned to other duties.
                        </CardDescription>
                      </div>
                      <ExportOptions
                        data={otherDutyData}
                        filename="other_duty"
                        title="Export Other Duty"
                      />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="border rounded-md">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="w-16">SL No.</TableHead>
                            <TableHead
                              className="cursor-pointer hover:bg-gray-50 transition-colors"
                              onClick={() => handleTableSort("od", "penNumber")}
                            >
                              PEN{getSortIcon("od", "penNumber")}
                            </TableHead>
                            <TableHead
                              className="cursor-pointer hover:bg-gray-50 transition-colors"
                              onClick={() => handleTableSort("od", "name")}
                            >
                              Employee{getSortIcon("od", "name")}
                            </TableHead>
                            <TableHead
                              className="cursor-pointer hover:bg-gray-50 transition-colors"
                              onClick={() => handleTableSort("od", "category")}
                            >
                              Category{getSortIcon("od", "category")}
                            </TableHead>
                            <TableHead
                              className="cursor-pointer hover:bg-gray-50 transition-colors"
                              onClick={() =>
                                handleTableSort("od", "currentUnit")
                              }
                            >
                              Current Unit{getSortIcon("od", "currentUnit")}
                            </TableHead>
                            <TableHead
                              className="cursor-pointer hover:bg-gray-50 transition-colors"
                              onClick={() => handleTableSort("od", "workingAs")}
                            >
                              Working As (OD){getSortIcon("od", "workingAs")}
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {getSortedData(
                            filteredEmployees.filter((e) => e.workingAs),
                            "od",
                            "name",
                            "asc",
                          ).map((emp, idx) => (
                            <TableRow key={emp.id}>
                              <TableCell className="text-gray-500 font-mono text-xs">
                                {idx + 1}
                              </TableCell>
                              <TableCell className="font-mono text-sm text-gray-500">
                                {emp.penNumber}
                              </TableCell>
                              <TableCell>
                                <div className="font-medium">
                                  {emp.name}{" "}
                                  <span className="text-gray-400 font-mono text-xs">
                                    ({emp.penNumber || "N/A"})
                                  </span>
                                </div>
                              </TableCell>
                              <TableCell>
                                <Badge variant="outline">{emp.category}</Badge>
                              </TableCell>
                              <TableCell>{emp.currentUnit}</TableCell>
                              <TableCell>{emp.workingAs}</TableCell>
                            </TableRow>
                          ))}
                          {filteredEmployees.filter((e) => e.workingAs)
                            .length === 0 && (
                            <TableRow>
                              <TableCell
                                colSpan={5}
                                className="text-center py-8 text-gray-500"
                              >
                                No employees on other duty
                              </TableCell>
                            </TableRow>
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="badali" className="space-y-4">
                <Card>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle>Badali (Substitute) Employees</CardTitle>
                        <CardDescription>
                          View and manage employees marked as Badali.
                        </CardDescription>
                      </div>
                      <ExportOptions
                        data={badaliData}
                        filename="badali_employees"
                        title="Export Badali List"
                      />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="border rounded-md">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="w-16">SL No.</TableHead>
                            <TableHead
                              className="cursor-pointer hover:bg-gray-50 transition-colors"
                              onClick={() =>
                                handleTableSort("badali", "penNumber")
                              }
                            >
                              PEN{getSortIcon("badali", "penNumber")}
                            </TableHead>
                            <TableHead
                              className="cursor-pointer hover:bg-gray-50 transition-colors"
                              onClick={() => handleTableSort("badali", "name")}
                            >
                              Employee{getSortIcon("badali", "name")}
                            </TableHead>
                            <TableHead
                              className="cursor-pointer hover:bg-gray-50 transition-colors"
                              onClick={() =>
                                handleTableSort("badali", "category")
                              }
                            >
                              Category{getSortIcon("badali", "category")}
                            </TableHead>
                            <TableHead
                              className="cursor-pointer hover:bg-gray-50 transition-colors"
                              onClick={() =>
                                handleTableSort("badali", "currentUnit")
                              }
                            >
                              Current Unit{getSortIcon("badali", "currentUnit")}
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {getSortedData(
                            filteredEmployees.filter((e) => e.isBadali),
                            "badali",
                            "name",
                            "asc",
                          ).map((emp, idx) => (
                            <TableRow key={emp.id}>
                              <TableCell className="text-gray-500 font-mono text-xs">
                                {idx + 1}
                              </TableCell>
                              <TableCell className="font-mono text-sm text-gray-500">
                                {emp.penNumber}
                              </TableCell>
                              <TableCell>
                                <div className="font-medium">{emp.name}</div>
                              </TableCell>
                              <TableCell>
                                <Badge variant="outline">{emp.category}</Badge>
                              </TableCell>
                              <TableCell>{emp.currentUnit}</TableCell>
                            </TableRow>
                          ))}
                          {filteredEmployees.filter((e) => e.isBadali)
                            .length === 0 && (
                            <TableRow>
                              <TableCell
                                colSpan={5}
                                className="text-center py-8 text-gray-500"
                              >
                                No Badali employees found.
                              </TableCell>
                            </TableRow>
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="deceased" className="space-y-4">
                <Card>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle>Deceased / Expired Employees</CardTitle>
                        <CardDescription>
                          Records of employees marked as deceased.
                        </CardDescription>
                      </div>
                      <ExportOptions
                        data={deceasedEmployees}
                        filename="deceased_employees"
                        title="Export List"
                      />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="border rounded-md">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="w-16">SL No.</TableHead>
                            <TableHead
                              className="cursor-pointer hover:bg-gray-50 transition-colors"
                              onClick={() =>
                                handleTableSort("deceased", "penNumber")
                              }
                            >
                              PEN{getSortIcon("deceased", "penNumber")}
                            </TableHead>
                            <TableHead
                              className="cursor-pointer hover:bg-gray-50 transition-colors"
                              onClick={() =>
                                handleTableSort("deceased", "name")
                              }
                            >
                              Employee{getSortIcon("deceased", "name")}
                            </TableHead>
                            <TableHead
                              className="cursor-pointer hover:bg-gray-50 transition-colors"
                              onClick={() =>
                                handleTableSort("deceased", "category")
                              }
                            >
                              Category{getSortIcon("deceased", "category")}
                            </TableHead>
                            <TableHead
                              className="cursor-pointer hover:bg-gray-50 transition-colors"
                              onClick={() =>
                                handleTableSort("deceased", "currentUnit")
                              }
                            >
                              Unit{getSortIcon("deceased", "currentUnit")}
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {getSortedData(
                            deceasedEmployees.filter(
                              (e) =>
                                (filterCategory === "all" ||
                                  e.category === filterCategory) &&
                                (filterUnit === "all" ||
                                  e.currentUnit === filterUnit) &&
                                (searchQuery.trim() === "" ||
                                  e.name
                                    .toLowerCase()
                                    .includes(searchQuery.toLowerCase()) ||
                                  (e.penNumber &&
                                    e.penNumber
                                      .toLowerCase()
                                      .includes(searchQuery.toLowerCase()))),
                            ),
                            "deceased",
                            "name",
                            "asc",
                          ).map((emp, idx) => (
                            <TableRow key={emp.id}>
                              <TableCell className="text-gray-500 font-mono text-xs">
                                {idx + 1}
                              </TableCell>
                              <TableCell className="font-mono text-sm text-gray-500">
                                {emp.penNumber}
                              </TableCell>
                              <TableCell>
                                <div className="font-medium">
                                  {emp.name}{" "}
                                  <span className="text-gray-400 font-mono text-xs">
                                    ({emp.penNumber || "N/A"})
                                  </span>
                                </div>
                              </TableCell>
                              <TableCell>
                                <Badge variant="outline">{emp.category}</Badge>
                              </TableCell>
                              <TableCell>{emp.currentUnit}</TableCell>
                            </TableRow>
                          ))}
                          {deceasedEmployees.length === 0 && (
                            <TableRow>
                              <TableCell
                                colSpan={5}
                                className="text-center py-8 text-gray-500"
                              >
                                No deceased employee records found
                              </TableCell>
                            </TableRow>
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="analytics" className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                      <CardTitle>Unit Shortages & Excess</CardTitle>
                      <ExportOptions
                        data={unitShortagesData}
                        filename="unit_shortages_excess"
                        title="Export"
                      />
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4 max-h-[400px] overflow-y-auto">
                        {units.map((u) => {
                          const strengths = u.sanctionedStrength || {};
                          let totalS = 0;
                          let totalA = 0;
                          Object.keys(strengths).forEach((c) => {
                            totalS += strengths[c];
                            totalA += employees.filter(
                              (e) =>
                                e.currentUnit === u.name && e.category === c,
                            ).length;
                          });
                          const diff = totalA - totalS;
                          return (
                            <div
                              key={u.id}
                              className="flex justify-between items-center py-3 border-b"
                            >
                              <div className="flex-1">
                                <div className="font-medium text-sm">
                                  {u.name}
                                </div>
                                <div className="text-xs text-gray-500">
                                  Sanctioned: {totalS} | Actual: {totalA}
                                </div>
                              </div>
                              <div className="w-24 text-right">
                                {diff > 0 ? (
                                  <Badge className="bg-red-100 text-red-800">
                                    Excess: +{diff}
                                  </Badge>
                                ) : diff < 0 ? (
                                  <Badge className="bg-orange-100 text-orange-800">
                                    Shortage: {diff}
                                  </Badge>
                                ) : (
                                  <Badge variant="outline">Balanced</Badge>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Work Arrangement Overview</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4 max-h-[400px] overflow-y-auto">
                        {units.map((u) => {
                          const inflow = employees.filter(
                            (e) => e.workArrangementUnit === u.name,
                          ).length;
                          const outflow = employees.filter(
                            (e) =>
                              e.currentUnit === u.name && e.workArrangementUnit,
                          ).length;
                          if (inflow === 0 && outflow === 0) return null;
                          return (
                            <div
                              key={u.id}
                              className="flex justify-between items-center py-3 border-b"
                            >
                              <div className="font-medium text-sm">
                                {u.name}
                              </div>
                              <div className="flex gap-2">
                                {inflow > 0 && (
                                  <Badge className="bg-indigo-100 text-indigo-800">
                                    In: {inflow}
                                  </Badge>
                                )}
                                {outflow > 0 && (
                                  <Badge className="bg-orange-100 text-orange-800">
                                    Out: {outflow}
                                  </Badge>
                                )}
                              </div>
                            </div>
                          );
                        })}
                        {employees.filter((e) => e.workArrangementUnit)
                          .length === 0 && (
                          <div className="text-sm text-gray-500">
                            No active workflows to report.
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Expiring Arrangements</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4 max-h-[400px] overflow-y-auto">
                        {filteredEmployees
                          .filter(
                            (e) =>
                              e.workArrangementUnit && e.workArrangementToDate,
                          )
                          .sort(
                            (a, b) =>
                              new Date(a.workArrangementToDate!).getTime() -
                              new Date(b.workArrangementToDate!).getTime(),
                          )
                          .map((emp) => {
                            const expDate = new Date(
                              emp.workArrangementToDate!,
                            );
                            const isExpired =
                              expDate.getTime() < new Date().getTime();
                            return (
                              <div
                                key={emp.id}
                                className="flex flex-col py-3 border-b"
                              >
                                <div className="flex justify-between items-start">
                                  <div className="font-medium text-sm">
                                    {emp.name}{" "}
                                    <span className="text-gray-400 font-mono text-xs">
                                      ({emp.penNumber || "N/A"})
                                    </span>
                                  </div>
                                  <Badge
                                    variant={
                                      isExpired ? "destructive" : "outline"
                                    }
                                  >
                                    {isExpired ? "Expired" : "Expiring"}:{" "}
                                    {expDate.toLocaleDateString()}
                                  </Badge>
                                </div>
                                <div className="text-xs text-gray-500 mt-1">
                                  {emp.currentUnit} &rarr;{" "}
                                  {emp.workArrangementUnit}
                                </div>
                              </div>
                            );
                          })}
                        {employees.filter((e) => e.workArrangementUnit)
                          .length === 0 && (
                          <div className="text-sm text-gray-500">
                            No expiring items.
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="col-span-1 md:col-span-2 lg:col-span-3">
                    <CardHeader>
                      <CardTitle>
                        Staff Variance & Badali Summary by Category
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4 max-h-[400px] overflow-y-auto">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Category</TableHead>
                              <TableHead className="text-right">
                                Sanctioned (Perm)
                              </TableHead>
                              <TableHead className="text-right">
                                Sanctioned (Badali)
                              </TableHead>
                              <TableHead className="text-right text-indigo-600">
                                Permanent
                              </TableHead>
                              <TableHead className="text-right text-yellow-600">
                                Badali
                              </TableHead>
                              <TableHead className="text-right font-bold">
                                Total Filled
                              </TableHead>
                              <TableHead className="text-right">
                                Perm Variance
                              </TableHead>
                              <TableHead className="text-right">
                                Badali Variance
                              </TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {categories.map((c) => {
                              let totalSPerm = 0;
                              let totalSBadali = 0;
                              units.forEach((u) => {
                                if (u.sanctionedStrength?.[c.name])
                                  totalSPerm += u.sanctionedStrength[c.name];
                                if (
                                  (u as any).sanctionedBadaliStrength?.[c.name]
                                )
                                  totalSBadali += (u as any)
                                    .sanctionedBadaliStrength[c.name];
                              });
                              const perms = employees.filter(
                                (e) => e.category === c.name && !e.isBadali,
                              ).length;
                              const badalis = employees.filter(
                                (e) => e.category === c.name && !!e.isBadali,
                              ).length;
                              const totalA = perms + badalis;
                              const diffPerm = perms - totalSPerm;
                              const diffBadali = badalis - totalSBadali;
                              return (
                                <TableRow key={c.id}>
                                  <TableCell className="font-medium text-sm">
                                    {c.name}
                                  </TableCell>
                                  <TableCell className="text-right">
                                    {totalSPerm}
                                  </TableCell>
                                  <TableCell className="text-right">
                                    {totalSBadali}
                                  </TableCell>
                                  <TableCell className="text-right text-indigo-600">
                                    {perms}
                                  </TableCell>
                                  <TableCell className="text-right text-yellow-600">
                                    {badalis}
                                  </TableCell>
                                  <TableCell className="text-right font-bold">
                                    {totalA}
                                  </TableCell>
                                  <TableCell className="text-right">
                                    {diffPerm > 0 ? (
                                      <Badge className="bg-red-100 text-red-800">
                                        Excess: +{diffPerm}
                                      </Badge>
                                    ) : diffPerm < 0 ? (
                                      <Badge className="bg-orange-100 text-orange-800">
                                        Vacancy: {Math.abs(diffPerm)}
                                      </Badge>
                                    ) : (
                                      <Badge variant="outline">Balanced</Badge>
                                    )}
                                  </TableCell>
                                  <TableCell className="text-right">
                                    {diffBadali > 0 ? (
                                      <Badge className="bg-red-100 text-red-800">
                                        Excess: +{diffBadali}
                                      </Badge>
                                    ) : diffBadali < 0 ? (
                                      <Badge className="bg-orange-100 text-orange-800">
                                        Vacancy: {Math.abs(diffBadali)}
                                      </Badge>
                                    ) : (
                                      <Badge variant="outline">Balanced</Badge>
                                    )}
                                  </TableCell>
                                </TableRow>
                              );
                            })}
                          </TableBody>
                        </Table>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="col-span-1 lg:col-span-2">
                    <CardHeader className="flex flex-row items-center justify-between">
                      <CardTitle>Employees & Vacancy per Category</CardTitle>
                      <ExportOptions
                        data={categoryVacancyData}
                        filename="vacancy_per_category"
                        title="Export"
                      />
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4 max-h-[400px] overflow-y-auto">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead className="w-16">SL No.</TableHead>
                              <TableHead
                                className="cursor-pointer hover:bg-gray-50 transition-colors"
                                onClick={() =>
                                  handleTableSort("analytics", "category")
                                }
                              >
                                Category{getSortIcon("analytics", "category")}
                              </TableHead>
                              <TableHead
                                className="text-right cursor-pointer hover:bg-gray-50 transition-colors"
                                onClick={() =>
                                  handleTableSort("analytics", "sanctioned")
                                }
                              >
                                Sanctioned
                                {getSortIcon("analytics", "sanctioned")}
                              </TableHead>
                              <TableHead
                                className="text-right cursor-pointer hover:bg-gray-50 transition-colors"
                                onClick={() =>
                                  handleTableSort("analytics", "actual")
                                }
                              >
                                Actual{getSortIcon("analytics", "actual")}
                              </TableHead>
                              <TableHead
                                className="text-right cursor-pointer hover:bg-gray-50 transition-colors"
                                onClick={() =>
                                  handleTableSort("analytics", "diff")
                                }
                              >
                                Vacancy / Excess
                                {getSortIcon("analytics", "diff")}
                              </TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {getSortedData(
                              categories.map((c) => {
                                let totalS = 0;
                                units.forEach((u) => {
                                  if (u.sanctionedStrength?.[c.name])
                                    totalS += u.sanctionedStrength[c.name];
                                });
                                const totalA = employees.filter(
                                  (e) => e.category === c.name,
                                ).length;
                                const diff = totalA - totalS;
                                return {
                                  id: c.id,
                                  category: c.name,
                                  sanctioned: totalS,
                                  actual: totalA,
                                  diff,
                                };
                              }),
                              "analytics",
                              "category",
                              "asc",
                            ).map((row, idx) => (
                              <TableRow key={row.id}>
                                <TableCell className="text-gray-500 font-mono text-xs">
                                  {idx + 1}
                                </TableCell>
                                <TableCell className="font-medium text-sm">
                                  {row.category}
                                </TableCell>
                                <TableCell className="text-right">
                                  {row.sanctioned}
                                </TableCell>
                                <TableCell className="text-right">
                                  {row.actual}
                                </TableCell>
                                <TableCell className="text-right">
                                  {row.diff > 0 ? (
                                    <Badge className="bg-red-100 text-red-800">
                                      Excess: +{row.diff}
                                    </Badge>
                                  ) : row.diff < 0 ? (
                                    <Badge className="bg-orange-100 text-orange-800">
                                      Vacancy: {Math.abs(row.diff)}
                                    </Badge>
                                  ) : (
                                    <Badge variant="outline">Balanced</Badge>
                                  )}
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="retirement" className="space-y-4">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle>Retirement Overview & Forecast</CardTitle>
                    <ExportOptions
                      data={retirementData}
                      filename="retirement_forecast"
                      title="Export Retirements"
                    />
                  </CardHeader>
                  <CardContent>
                    <div className="max-h-[800px] overflow-y-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="w-16">SL No.</TableHead>
                            <TableHead
                              className="cursor-pointer hover:bg-gray-50 transition-colors"
                              onClick={() =>
                                handleTableSort("retirement", "penNumber")
                              }
                            >
                              PEN{getSortIcon("retirement", "penNumber")}
                            </TableHead>
                            <TableHead
                              className="cursor-pointer hover:bg-gray-50 transition-colors"
                              onClick={() =>
                                handleTableSort("retirement", "name")
                              }
                            >
                              Employee{getSortIcon("retirement", "name")}
                            </TableHead>
                            <TableHead
                              className="cursor-pointer hover:bg-gray-50 transition-colors"
                              onClick={() =>
                                handleTableSort("retirement", "category")
                              }
                            >
                              Category{getSortIcon("retirement", "category")}
                            </TableHead>
                            <TableHead
                              className="cursor-pointer hover:bg-gray-50 transition-colors"
                              onClick={() =>
                                handleTableSort("retirement", "currentUnit")
                              }
                            >
                              Current Unit
                              {getSortIcon("retirement", "currentUnit")}
                            </TableHead>
                            <TableHead
                              className="text-right cursor-pointer hover:bg-gray-50 transition-colors"
                              onClick={() =>
                                handleTableSort("retirement", "date")
                              }
                            >
                              Retirement Date{getSortIcon("retirement", "date")}
                            </TableHead>
                            <TableHead className="text-right">Status</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {getSortedData(
                            filteredEmployees
                              .map((e) => ({
                                emp: e,
                                date: getRetirementDate(
                                  e.dob,
                                  e.dateOfEntryInService,
                                  e.isBadali,
                                ),
                                name: e.name,
                                penNumber: e.penNumber,
                                category: e.category,
                                currentUnit: e.currentUnit,
                              }))
                              .filter((e) => e.date !== null),
                            "retirement",
                            "date",
                            "asc",
                          ).map(({ emp, date }, idx) => {
                            const today = new Date();
                            today.setHours(0, 0, 0, 0);
                            const diffTime = date!.getTime() - today.getTime();
                            const diffMonths = Math.ceil(
                              diffTime / (1000 * 60 * 60 * 24 * 30),
                            );
                            const diffDays = Math.ceil(
                              diffTime / (1000 * 60 * 60 * 24),
                            );
                            const isRetiringSoon = diffMonths <= 6;
                            const isRetiringNext30Days =
                              diffDays > 0 && diffDays <= 30;
                            const isPastRetirement = diffDays <= 0;

                            return (
                              <TableRow
                                key={emp.id}
                                className={
                                  isPastRetirement
                                    ? "bg-red-50"
                                    : isRetiringNext30Days
                                      ? "bg-orange-50"
                                      : ""
                                }
                              >
                                <TableCell className="text-gray-500 font-mono text-xs">
                                  {idx + 1}
                                </TableCell>
                                <TableCell className="font-mono text-sm text-gray-500">
                                  {emp.penNumber}
                                </TableCell>
                                <TableCell className="font-medium text-sm">
                                  {emp.name}{" "}
                                  <span className="text-gray-400 font-mono text-xs">
                                    ({emp.penNumber || "N/A"})
                                  </span>
                                </TableCell>
                                <TableCell className="text-sm">
                                  {emp.category}
                                </TableCell>
                                <TableCell className="text-sm">
                                  {emp.currentUnit}
                                </TableCell>
                                <TableCell className="text-right text-sm">
                                  {date!.toLocaleDateString()}
                                </TableCell>
                                <TableCell className="text-right">
                                  <Badge
                                    className={
                                      isPastRetirement
                                        ? "bg-red-500 hover:bg-red-600"
                                        : isRetiringNext30Days
                                          ? "bg-orange-500 hover:bg-orange-600"
                                          : ""
                                    }
                                    variant={
                                      (!isPastRetirement &&
                                        !isRetiringNext30Days &&
                                        (isRetiringSoon
                                          ? "default"
                                          : "secondary")) ||
                                      "default"
                                    }
                                  >
                                    {isPastRetirement
                                      ? "Retired"
                                      : isRetiringNext30Days
                                        ? `In ${diffDays}d`
                                        : `In ${diffMonths} mo`}
                                  </Badge>
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                      {employees.filter((e) => e.dob).length === 0 && (
                        <div className="text-sm text-gray-500 mt-4 px-2">
                          No date of birth data available.
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="history">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                      <CardTitle>Global Audit History</CardTitle>
                      <CardDescription>
                        View all events systematically recorded by the system.
                      </CardDescription>
                    </div>
                    <ExportOptions
                      data={historyData}
                      filename="audit_history"
                      title="Export History"
                    />
                  </CardHeader>
                  <CardContent>
                    <div className="border rounded-md">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="w-16">SL No.</TableHead>
                            <TableHead
                              className="cursor-pointer hover:bg-gray-50 transition-colors"
                              onClick={() =>
                                handleTableSort("history", "createdAt")
                              }
                            >
                              Time{getSortIcon("history", "createdAt")}
                            </TableHead>
                            <TableHead
                              className="cursor-pointer hover:bg-gray-50 transition-colors"
                              onClick={() =>
                                handleTableSort("history", "eventType")
                              }
                            >
                              Event{getSortIcon("history", "eventType")}
                            </TableHead>
                            <TableHead
                              className="cursor-pointer hover:bg-gray-50 transition-colors"
                              onClick={() =>
                                handleTableSort("history", "employeeName")
                              }
                            >
                              Employee{getSortIcon("history", "employeeName")}
                            </TableHead>
                            <TableHead
                              className="cursor-pointer hover:bg-gray-50 transition-colors"
                              onClick={() =>
                                handleTableSort("history", "penNumber")
                              }
                            >
                              PEN{getSortIcon("history", "penNumber")}
                            </TableHead>
                            <TableHead>Changes</TableHead>
                            <TableHead>Remarks</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {getSortedData(
                            filteredHistory
                              .slice(0, 50)
                              .map((h) => ({
                                ...h,
                                employeeName:
                                  employees.find((e) => e.id === h.employeeId)
                                    ?.name || "Unknown",
                              })),
                            "history",
                            "createdAt",
                            "desc",
                          ).map((h, idx) => (
                            <TableRow key={h.id}>
                              <TableCell className="text-gray-500 font-mono text-xs">
                                {idx + 1}
                              </TableCell>
                              <TableCell className="whitespace-nowrap text-xs text-gray-500">
                                {new Date(h.createdAt).toLocaleString()}
                              </TableCell>
                              <TableCell>
                                <Badge variant="outline">{h.eventType}</Badge>
                              </TableCell>
                              <TableCell>{(h as any).employeeName}</TableCell>
                              <TableCell>{h.penNumber}</TableCell>
                              <TableCell className="text-sm">
                                {h.oldUnit && h.newUnit ? (
                                  <span>
                                    {h.oldUnit} &rarr; {h.newUnit}
                                  </span>
                                ) : null}
                                {h.oldCategory && h.newCategory ? (
                                  <span>
                                    {h.oldCategory} &rarr; {h.newCategory}
                                  </span>
                                ) : null}
                              </TableCell>
                              <TableCell className="text-sm text-gray-600">
                                {h.remarks}
                                {h.eventType === "Deletion (Soft Delete)" && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="ml-2 h-6 text-xs"
                                    onClick={async () => {
                                      try {
                                        const res = await fetch(
                                          `/api/employees/${h.employeeId}/restore`,
                                          { method: "POST" },
                                        );
                                        if (res.ok) {
                                          await fetchEmployees();
                                        }
                                      } catch (e) {
                                        console.error(e);
                                      }
                                    }}
                                  >
                                    Restore
                                  </Button>
                                )}
                              </TableCell>
                            </TableRow>
                          ))}
                          {history.length === 0 && (
                            <TableRow>
                              <TableCell
                                colSpan={6}
                                className="text-center py-4"
                              >
                                No audit history available yet.
                              </TableCell>
                            </TableRow>
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        )}
      </main>

      {/* Add/Edit Employee Modal */}
      {isAddEmployeeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-card text-card-foreground rounded-lg shadow-xl w-full max-w-2xl mx-4 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b flex justify-between items-center bg-muted/50">
              <h2 className="text-xl font-semibold">
                {editingEmployeeId ? "Employee Profile" : "Add New Employee"}
              </h2>
              <button
                className="text-muted-foreground hover:text-foreground font-bold"
                onClick={() => {
                  setIsAddEmployeeModalOpen(false);
                  setEditingEmployeeId(null);
                }}
              >
                &times;
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-0 bg-card">
              {editingEmployeeId ? (
                <Tabs defaultValue="details" className="w-full">
                  <div className="px-6 pt-4">
                    <TabsList className="grid w-full grid-cols-3">
                      <TabsTrigger value="details">Details</TabsTrigger>
                      <TabsTrigger value="history">Service History</TabsTrigger>
                      <TabsTrigger value="transfer-history">
                        Transfer History
                      </TabsTrigger>
                    </TabsList>
                  </div>
                  <TabsContent value="details">
                    <form
                      onSubmit={handleAddEmployee}
                      className="px-6 py-4 space-y-4"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium mb-1">
                            Name *
                          </label>
                          <Input
                            required
                            value={newEmp.name}
                            onChange={(e) =>
                              setNewEmp({ ...newEmp, name: e.target.value })
                            }
                            placeholder="Employee Name"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-1">
                            PEN Number
                          </label>
                          <Input
                            value={newEmp.penNumber}
                            onChange={(e) =>
                              setNewEmp({
                                ...newEmp,
                                penNumber: e.target.value,
                              })
                            }
                            placeholder="PEN Number"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-1">
                            Date of Birth
                          </label>
                          <Input
                            type="date"
                            value={newEmp.dob}
                            onChange={(e) =>
                              setNewEmp({ ...newEmp, dob: e.target.value })
                            }
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-1">
                            Original Designation (Category) *
                          </label>
                          <Select
                            required
                            value={newEmp.category}
                            onValueChange={(val) =>
                              setNewEmp({ ...newEmp, category: val })
                            }
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select Category" />
                            </SelectTrigger>
                            <SelectContent>
                              {categories.map((c) => (
                                <SelectItem key={c.id} value={c.name}>
                                  {c.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-1">
                            Working As (Other Duty)
                          </label>
                          <Input
                            value={newEmp.workingAs}
                            onChange={(e) =>
                              setNewEmp({
                                ...newEmp,
                                workingAs: e.target.value,
                              })
                            }
                            placeholder="e.g. Inspector"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-1">
                            Light Duty As
                          </label>
                          <Input
                            value={newEmp.lightDutyAs}
                            onChange={(e) =>
                              setNewEmp({
                                ...newEmp,
                                lightDutyAs: e.target.value,
                              })
                            }
                            placeholder="e.g. Guard"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-1">
                            Leave/Long Leave Reason
                          </label>
                          <Input
                            value={newEmp.leaveReason}
                            onChange={(e) =>
                              setNewEmp({
                                ...newEmp,
                                leaveReason: e.target.value,
                              })
                            }
                            placeholder="e.g. LWA, Medical"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-1 flex items-center gap-1.5">
                            Leave Duration (Months)
                            <span className="text-xs text-muted-foreground font-normal">(Extends required incumbency)</span>
                          </label>
                          <Input
                            type="number"
                            min="0"
                            value={newEmp.leaveMonths || ""}
                            onChange={(e) =>
                              setNewEmp({
                                ...newEmp,
                                leaveMonths: Number(e.target.value) || 0,
                              })
                            }
                            placeholder="e.g. 6"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-1">
                            Suspension Reason
                          </label>
                          <Input
                            value={newEmp.suspensionReason}
                            onChange={(e) =>
                              setNewEmp({
                                ...newEmp,
                                suspensionReason: e.target.value,
                              })
                            }
                            placeholder="e.g. Disciplinary Action"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-1">
                            Deputation To
                          </label>
                          <Input
                            value={newEmp.deputationTo}
                            onChange={(e) =>
                              setNewEmp({
                                ...newEmp,
                                deputationTo: e.target.value,
                              })
                            }
                            placeholder="e.g. K-SWIFT"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-1">
                            Training / Special Duty
                          </label>
                          <Input
                            value={newEmp.trainingType}
                            onChange={(e) =>
                              setNewEmp({
                                ...newEmp,
                                trainingType: e.target.value,
                              })
                            }
                            placeholder="e.g. Induction Training"
                          />
                        </div>
                        <div className="col-span-1 md:col-span-2 border-t pt-4 mt-2">
                          <h3 className="font-medium text-sm mb-3">
                            Work Arrangement Details
                          </h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium mb-1">
                                Work Arrangement Unit
                              </label>
                              <Select
                                value={newEmp.workArrangementUnit}
                                onValueChange={(val) =>
                                  setNewEmp({
                                    ...newEmp,
                                    workArrangementUnit: val,
                                  })
                                }
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Select WA Unit" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="">None</SelectItem>
                                  {units.map((u) => (
                                    <SelectItem key={u.id} value={u.name}>
                                      {u.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <label className="block text-sm font-medium mb-1">
                                Order Number
                              </label>
                              <Input
                                value={newEmp.workArrangementOrderNo}
                                onChange={(e) =>
                                  setNewEmp({
                                    ...newEmp,
                                    workArrangementOrderNo: e.target.value,
                                  })
                                }
                                placeholder="e.g. WA/2026/01"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium mb-1">
                                From Date
                              </label>
                              <Input
                                type="date"
                                value={newEmp.workArrangementFromDate}
                                onChange={(e) =>
                                  setNewEmp({
                                    ...newEmp,
                                    workArrangementFromDate: e.target.value,
                                  })
                                }
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium mb-1">
                                To Date
                              </label>
                              <Input
                                type="date"
                                value={newEmp.workArrangementToDate}
                                onChange={(e) =>
                                  setNewEmp({
                                    ...newEmp,
                                    workArrangementToDate: e.target.value,
                                  })
                                }
                              />
                            </div>
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-1">
                            Current (Parent) Unit *
                          </label>
                          <Select
                            required
                            value={newEmp.currentUnit}
                            onValueChange={(val) =>
                              setNewEmp({ ...newEmp, currentUnit: val })
                            }
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select Current Unit" />
                            </SelectTrigger>
                            <SelectContent>
                              {units.map((u) => (
                                <SelectItem key={u.id} value={u.name}>
                                  {u.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-1">
                            Home Unit *
                          </label>
                          <Select
                            required
                            value={newEmp.homeUnit}
                            onValueChange={(val) =>
                              setNewEmp({ ...newEmp, homeUnit: val })
                            }
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select Home Unit" />
                            </SelectTrigger>
                            <SelectContent>
                              {units.map((u) => (
                                <SelectItem key={u.id} value={u.name}>
                                  {u.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-1">
                            Date of Entry in Service
                          </label>
                          <Input
                            type="date"
                            value={newEmp.dateOfEntryInService}
                            onChange={(e) =>
                              setNewEmp({
                                ...newEmp,
                                dateOfEntryInService: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-1">
                            Date of Entry in Current Unit
                          </label>
                          <Input
                            type="date"
                            value={newEmp.dateOfEntry}
                            onChange={(e) =>
                              setNewEmp({
                                ...newEmp,
                                dateOfEntry: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div className="md:col-span-2 mt-2">
                          <label className="flex items-center space-x-2 text-sm font-medium cursor-pointer">
                            <input
                              type="checkbox"
                              checked={newEmp.isBadali || false}
                              onChange={(e) =>
                                setNewEmp({
                                  ...newEmp,
                                  isBadali: e.target.checked,
                                })
                              }
                              className="rounded border-gray-300 w-4 h-4 text-indigo-600 focus:ring-indigo-500"
                            />
                            <span>
                              Is Badali (Substitute/Temporary) Employee?
                            </span>
                          </label>
                        </div>
                      </div>

                      {editingEmployeeId && (
                        <div className="mt-4 p-4 border rounded bg-red-50 flex items-center justify-between">
                          <div>
                            <h4 className="font-semibold text-red-800">
                              Mark as Deceased (Expired)
                            </h4>
                            <p className="text-xs text-red-600 mt-1">
                              Check this box if the employee has expired
                              (deceased). They will be moved to the Deceased
                              list.
                            </p>
                          </div>
                          <div className="flex items-center space-x-2">
                            <input
                              type="checkbox"
                              id="isDeceased"
                              checked={newEmp.isDeceased}
                              onChange={(e) =>
                                setNewEmp({
                                  ...newEmp,
                                  isDeceased: e.target.checked,
                                })
                              }
                              className="w-5 h-5 accent-red-600 cursor-pointer"
                            />
                            <label
                              htmlFor="isDeceased"
                              className="text-sm font-medium text-red-800 cursor-pointer"
                            >
                              Deceased
                            </label>
                          </div>
                        </div>
                      )}

                      <div className="flex justify-end pt-4 gap-3 border-t mt-6">
                        <Button
                          variant="outline"
                          type="button"
                          onClick={() => {
                            setIsAddEmployeeModalOpen(false);
                            setEditingEmployeeId(null);
                          }}
                        >
                          Cancel
                        </Button>
                        <Button type="submit">Save Changes</Button>
                      </div>
                    </form>
                  </TabsContent>
                  <TabsContent value="history">
                    <div className="px-6 py-4 space-y-4 max-h-[60vh] overflow-y-auto">
                      {history.filter((h) => h.employeeId === editingEmployeeId)
                        .length === 0 ? (
                        <div className="text-center text-gray-500 py-8">
                          No history available for this employee.
                        </div>
                      ) : (
                        <div className="space-y-4 border-l-2 border-gray-200 ml-3">
                          {history
                            .filter((h) => h.employeeId === editingEmployeeId)
                            .map((ev) => (
                              <div key={ev.id} className="relative pl-6 pb-4">
                                <div className="absolute w-3 h-3 bg-blue-500 rounded-full -left-[7px] top-1.5 border-2 border-white"></div>
                                <div className="text-sm font-semibold">
                                  {ev.eventType}
                                </div>
                                <div className="text-xs text-gray-500">
                                  {new Date(ev.createdAt).toLocaleString()}
                                </div>
                                {ev.oldUnit && ev.newUnit && (
                                  <div className="text-sm mt-1 text-gray-700">
                                    Transfer: {ev.oldUnit} &rarr; {ev.newUnit}
                                  </div>
                                )}
                                {ev.oldCategory && ev.newCategory && (
                                  <div className="text-sm mt-1 text-gray-700">
                                    Promoted: {ev.oldCategory} &rarr;{" "}
                                    {ev.newCategory}
                                  </div>
                                )}
                                {ev.remarks && (
                                  <div className="text-sm mt-1 text-gray-600 bg-gray-50 p-2 rounded">
                                    {ev.remarks}
                                  </div>
                                )}
                              </div>
                            ))}
                        </div>
                      )}
                    </div>
                  </TabsContent>
                  <TabsContent value="transfer-history">
                    <div className="px-6 py-4 space-y-4 max-h-[60vh] overflow-y-auto">
                      {history.filter(
                        (h) =>
                          h.employeeId === editingEmployeeId &&
                          (h.eventType.includes("Transfer") ||
                            (h.oldUnit && h.newUnit)),
                      ).length === 0 ? (
                        <div className="text-center text-gray-500 py-8">
                          No transfer history available for this employee.
                        </div>
                      ) : (
                        <div className="space-y-4 border-l-2 border-indigo-200 ml-3">
                          {history
                            .filter(
                              (h) =>
                                h.employeeId === editingEmployeeId &&
                                (h.eventType.includes("Transfer") ||
                                  (h.oldUnit && h.newUnit)),
                            )
                            .map((ev) => (
                              <div key={ev.id} className="relative pl-6 pb-4">
                                <div className="absolute w-3 h-3 bg-indigo-500 rounded-full -left-[7px] top-1.5 border-2 border-white"></div>
                                <div className="text-sm font-semibold text-indigo-900">
                                  {ev.eventType}
                                </div>
                                <div className="text-xs text-indigo-500 font-mono">
                                  {new Date(ev.createdAt).toLocaleDateString()}{" "}
                                  {new Date(ev.createdAt).toLocaleTimeString()}
                                </div>
                                {ev.oldUnit && ev.newUnit && (
                                  <div className="text-sm mt-1 text-gray-800 bg-indigo-50 inline-block px-2 py-1 rounded border border-indigo-100">
                                    Transferred from{" "}
                                    <span className="font-semibold">
                                      {ev.oldUnit}
                                    </span>{" "}
                                    to{" "}
                                    <span className="font-semibold">
                                      {ev.newUnit}
                                    </span>
                                  </div>
                                )}
                                {ev.remarks && (
                                  <div className="text-sm mt-1 text-gray-600 italic">
                                    {ev.remarks}
                                  </div>
                                )}
                              </div>
                            ))}
                        </div>
                      )}
                    </div>
                  </TabsContent>
                </Tabs>
              ) : (
                <form
                  onSubmit={handleAddEmployee}
                  className="px-6 py-4 space-y-4"
                >
                  {/* Form inputs for Add Mode */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Name *
                      </label>
                      <Input
                        required
                        value={newEmp.name}
                        onChange={(e) =>
                          setNewEmp({ ...newEmp, name: e.target.value })
                        }
                        placeholder="Employee Name"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        PEN Number
                      </label>
                      <Input
                        value={newEmp.penNumber}
                        onChange={(e) =>
                          setNewEmp({ ...newEmp, penNumber: e.target.value })
                        }
                        placeholder="PEN Number"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Date of Birth
                      </label>
                      <Input
                        type="date"
                        value={newEmp.dob}
                        onChange={(e) =>
                          setNewEmp({ ...newEmp, dob: e.target.value })
                        }
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Original Designation (Category) *
                      </label>
                      <Select
                        required
                        value={newEmp.category}
                        onValueChange={(val) =>
                          setNewEmp({ ...newEmp, category: val })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select Category" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map((c) => (
                            <SelectItem key={c.id} value={c.name}>
                              {c.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Working As (Other Duty)
                      </label>
                      <Input
                        value={newEmp.workingAs}
                        onChange={(e) =>
                          setNewEmp({ ...newEmp, workingAs: e.target.value })
                        }
                        placeholder="e.g. Inspector"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Light Duty As
                      </label>
                      <Input
                        value={newEmp.lightDutyAs}
                        onChange={(e) =>
                          setNewEmp({ ...newEmp, lightDutyAs: e.target.value })
                        }
                        placeholder="e.g. Guard"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Leave/Long Leave Reason
                      </label>
                      <Input
                        value={newEmp.leaveReason}
                        onChange={(e) =>
                          setNewEmp({ ...newEmp, leaveReason: e.target.value })
                        }
                        placeholder="e.g. LWA, Medical"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1 flex items-center gap-1.5">
                        Leave Duration (Months)
                        <span className="text-xs text-muted-foreground font-normal">(Extends required incumbency)</span>
                      </label>
                      <Input
                        type="number"
                        min="0"
                        value={newEmp.leaveMonths || ""}
                        onChange={(e) =>
                          setNewEmp({
                            ...newEmp,
                            leaveMonths: Number(e.target.value) || 0,
                          })
                        }
                        placeholder="e.g. 6"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Suspension Reason
                      </label>
                      <Input
                        value={newEmp.suspensionReason}
                        onChange={(e) =>
                          setNewEmp({
                            ...newEmp,
                            suspensionReason: e.target.value,
                          })
                        }
                        placeholder="e.g. Disciplinary Action"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Deputation To
                      </label>
                      <Input
                        value={newEmp.deputationTo}
                        onChange={(e) =>
                          setNewEmp({ ...newEmp, deputationTo: e.target.value })
                        }
                        placeholder="e.g. K-SWIFT"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Training / Special Duty
                      </label>
                      <Input
                        value={newEmp.trainingType}
                        onChange={(e) =>
                          setNewEmp({ ...newEmp, trainingType: e.target.value })
                        }
                        placeholder="e.g. Induction Training"
                      />
                    </div>
                    <div className="col-span-1 md:col-span-2 border-t pt-4 mt-2">
                      <h3 className="font-medium text-sm mb-3">
                        Work Arrangement Details
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium mb-1">
                            Work Arrangement Unit
                          </label>
                          <Select
                            value={newEmp.workArrangementUnit}
                            onValueChange={(val) =>
                              setNewEmp({ ...newEmp, workArrangementUnit: val })
                            }
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select WA Unit" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="">None</SelectItem>
                              {units.map((u) => (
                                <SelectItem key={u.id} value={u.name}>
                                  {u.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-1">
                            Order Number
                          </label>
                          <Input
                            value={newEmp.workArrangementOrderNo}
                            onChange={(e) =>
                              setNewEmp({
                                ...newEmp,
                                workArrangementOrderNo: e.target.value,
                              })
                            }
                            placeholder="e.g. WA/2026/01"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-1">
                            From Date
                          </label>
                          <Input
                            type="date"
                            value={newEmp.workArrangementFromDate}
                            onChange={(e) =>
                              setNewEmp({
                                ...newEmp,
                                workArrangementFromDate: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-1">
                            To Date
                          </label>
                          <Input
                            type="date"
                            value={newEmp.workArrangementToDate}
                            onChange={(e) =>
                              setNewEmp({
                                ...newEmp,
                                workArrangementToDate: e.target.value,
                              })
                            }
                          />
                        </div>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Current (Parent) Unit *
                      </label>
                      <Select
                        required
                        value={newEmp.currentUnit}
                        onValueChange={(val) =>
                          setNewEmp({ ...newEmp, currentUnit: val })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select Current Unit" />
                        </SelectTrigger>
                        <SelectContent>
                          {units.map((u) => (
                            <SelectItem key={u.id} value={u.name}>
                              {u.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Home Unit *
                      </label>
                      <Select
                        required
                        value={newEmp.homeUnit}
                        onValueChange={(val) =>
                          setNewEmp({ ...newEmp, homeUnit: val })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select Home Unit" />
                        </SelectTrigger>
                        <SelectContent>
                          {units.map((u) => (
                            <SelectItem key={u.id} value={u.name}>
                              {u.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Date of Entry in Service
                      </label>
                      <Input
                        type="date"
                        value={newEmp.dateOfEntryInService}
                        onChange={(e) =>
                          setNewEmp({
                            ...newEmp,
                            dateOfEntryInService: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Date of Entry in Current Unit *
                      </label>
                      <Input
                        required
                        type="date"
                        value={newEmp.dateOfEntry}
                        onChange={(e) =>
                          setNewEmp({ ...newEmp, dateOfEntry: e.target.value })
                        }
                      />
                    </div>
                    <div className="md:col-span-2 mt-2">
                      <label className="flex items-center space-x-2 text-sm font-medium cursor-pointer">
                        <input
                          type="checkbox"
                          checked={newEmp.isBadali || false}
                          onChange={(e) =>
                            setNewEmp({ ...newEmp, isBadali: e.target.checked })
                          }
                          className="rounded border-gray-300 w-4 h-4 text-indigo-600 focus:ring-indigo-500"
                        />
                        <span>Is Badali (Substitute/Temporary) Employee?</span>
                      </label>
                    </div>
                  </div>
                  <div className="flex justify-end pt-4 gap-3 border-t mt-6">
                    <Button
                      variant="outline"
                      type="button"
                      onClick={() => setIsAddEmployeeModalOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button type="submit">Save Employee</Button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Bulk Upload Modal */}
      {isBulkUploadModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-card text-card-foreground rounded-lg shadow-xl w-full max-w-2xl mx-4 overflow-hidden">
            <div className="px-6 py-4 border-b flex justify-between items-center">
              <h2 className="text-xl font-semibold">Bulk Upload Employees</h2>
              <button
                className="text-muted-foreground hover:text-foreground font-bold"
                onClick={() => setIsBulkUploadModalOpen(false)}
              >
                &times;
              </button>
            </div>
            <form onSubmit={handleBulkUpload} className="px-6 py-4 space-y-4">
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-sm font-medium">
                    Paste CSV Data
                  </label>
                  <Button
                    type="button"
                    variant="link"
                    className="p-0 h-auto text-xs"
                    onClick={() =>
                      downloadCsvTemplate(
                        "bulk_employees_template.csv",
                        "penNumber,name,category,currentUnit,homeUnit,dateOfEntryInCurrentUnit,dateOfEntryInService,workingAs,leaveReason,lightDutyAs,leaveMonths\n900012,John Doe,DRIVER,ATD,ATD,2022-01-01,2020-01-01,,,,,0",
                      )
                    }
                  >
                    <DownloadIcon className="w-3 h-3 mr-1" /> Download Template
                  </Button>
                </div>
                <textarea
                  required
                  rows={10}
                  className="w-full border rounded-md p-2 text-sm font-mono"
                  placeholder="penNumber,name,category,currentUnit,homeUnit,YYYY-MM-DD(Unit),YYYY-MM-DD(Service),workingAs,leaveReason,lightDutyAs,leaveMonths"
                  value={bulkCsvText}
                  onChange={(e) => setBulkCsvText(e.target.value)}
                ></textarea>
                <p className="text-xs text-gray-500 mt-2">
                  Please include header row. Columns: PEN, Name, Category,
                  Current Unit, Home Unit, Date of Entry (Unit), Date of Entry
                  in Service, Working As (OD), Leave Reason, Light Duty As, Leave Duration (Months).
                </p>
              </div>
              <div className="flex justify-end pt-4 gap-3 border-t mt-6">
                <Button
                  variant="outline"
                  type="button"
                  onClick={() => setIsBulkUploadModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">Upload CSV</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Manual Transfer Modal */}
      {isTransferModalOpen && transferringEmployee && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-card text-card-foreground rounded-lg shadow-xl w-full max-w-md mx-4 overflow-hidden">
            <div className="px-6 py-4 border-b flex justify-between items-center">
              <h2 className="text-xl font-semibold">Transfer Employee</h2>
              <button
                className="text-muted-foreground hover:text-foreground font-bold"
                onClick={() => {
                  setIsTransferModalOpen(false);
                  setTransferringEmployee(null);
                }}
              >
                &times;
              </button>
            </div>
            <form
              onSubmit={handleManualTransferSubmit}
              className="px-6 py-4 space-y-4"
            >
              <p className="font-medium">
                Transferring: {transferringEmployee.name} (
                {transferringEmployee.penNumber || "N/A"})
              </p>
              <p className="text-sm text-gray-500 mb-4">
                Current Unit: {transferringEmployee.currentUnit}
              </p>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Target Unit *
                </label>
                <Select
                  required
                  value={transferTargetUnit}
                  onValueChange={setTransferTargetUnit}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Destination Unit" />
                  </SelectTrigger>
                  <SelectContent>
                    {units.map((u) => (
                      <SelectItem key={u.id} value={u.name}>
                        {u.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Date of Entry at Target Unit (Optional)
                </label>
                <Input
                  type="date"
                  value={transferTargetDate}
                  onChange={(e) => setTransferTargetDate(e.target.value)}
                />
              </div>
              <div className="flex justify-end pt-4 gap-3 border-t mt-6">
                <Button
                  variant="outline"
                  type="button"
                  onClick={() => {
                    setIsTransferModalOpen(false);
                    setTransferringEmployee(null);
                  }}
                >
                  Cancel
                </Button>
                <Button type="submit">Confirm Transfer</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk Transfer Modal */}
      {isBulkTransferModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-card text-card-foreground rounded-lg shadow-xl w-full max-w-2xl mx-4 overflow-hidden">
            <div className="px-6 py-4 border-b flex justify-between items-center">
              <h2 className="text-xl font-semibold">Bulk Transfer Employees</h2>
              <button
                className="text-muted-foreground hover:text-foreground font-bold"
                onClick={() => setIsBulkTransferModalOpen(false)}
              >
                &times;
              </button>
            </div>
            <form
              onSubmit={handleBulkTransferSubmit}
              className="px-6 py-4 space-y-4"
            >
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-sm font-medium">
                    Paste CSV Data
                  </label>
                  <Button
                    type="button"
                    variant="link"
                    className="p-0 h-auto text-xs"
                    onClick={() =>
                      downloadCsvTemplate(
                        "bulk_transfer_template.csv",
                        "penNumber,targetUnit,dateOfTransfer\n900012,CTO,2023-01-01",
                      )
                    }
                  >
                    <DownloadIcon className="w-3 h-3 mr-1" /> Download Template
                  </Button>
                </div>
                <textarea
                  required
                  rows={10}
                  className="w-full border rounded-md p-2 text-sm font-mono"
                  placeholder="penNumber,targetUnit,YYYY-MM-DD(Optional Date)"
                  value={bulkTransferCsvText}
                  onChange={(e) => setBulkTransferCsvText(e.target.value)}
                ></textarea>
                <p className="text-xs text-gray-500 mt-2">
                  Please include header row. Columns: PEN, Target Unit, Target
                  Date (Optional).
                </p>
              </div>
              <div className="flex justify-end pt-4 gap-3 border-t mt-6">
                <Button
                  variant="outline"
                  type="button"
                  onClick={() => setIsBulkTransferModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">Confirm Transfers</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk Strength Modal */}
      {isBulkStrengthModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-card text-card-foreground rounded-lg shadow-xl w-full max-w-2xl mx-4 overflow-hidden">
            <div className="px-6 py-4 border-b flex justify-between items-center">
              <h2 className="text-xl font-semibold">
                Bulk Upload Sanctioned Strength
              </h2>
              <button
                className="text-muted-foreground hover:text-foreground font-bold"
                onClick={() => setIsBulkStrengthModalOpen(false)}
              >
                &times;
              </button>
            </div>
            <form
              onSubmit={handleBulkStrengthSubmit}
              className="px-6 py-4 space-y-4"
            >
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-sm font-medium">
                    Paste CSV Data
                  </label>
                  <Button
                    type="button"
                    variant="link"
                    className="p-0 h-auto text-xs"
                    onClick={() =>
                      downloadCsvTemplate(
                        "bulk_strength_template.csv",
                        "unitName,category,perm strength,badali strength\nThiruvananthapuram City,Mechanic,12,3\nThiruvananthapuram City,Assistant,6,1",
                      )
                    }
                  >
                    <DownloadIcon className="w-3 h-3 mr-1" /> Download Template
                  </Button>
                </div>
                <textarea
                  required
                  rows={10}
                  className="w-full border rounded-md p-2 text-sm font-mono"
                  placeholder="Unit Name,Category,Perm Strength,Badali Strength"
                  value={bulkStrengthCsvText}
                  onChange={(e) => setBulkStrengthCsvText(e.target.value)}
                ></textarea>
                <p className="text-xs text-gray-500 mt-2">
                  Please include header row. Columns: Unit Name, Category, Perm
                  Strength, [Optional: Badali Strength].
                </p>
              </div>
              <div className="flex justify-end pt-4 gap-3 border-t mt-6">
                <Button
                  variant="outline"
                  type="button"
                  onClick={() => setIsBulkStrengthModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">Upload Strength Data</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Assign Work Arrangement Modal */}
      {isWAModalOpen && waEmployee && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-card text-card-foreground rounded-lg shadow-xl w-full max-w-lg mx-4 overflow-hidden">
            <div className="px-6 py-4 border-b flex justify-between items-center bg-muted/50">
              <h2 className="text-xl font-semibold">Assign Work Arrangement</h2>
              <button
                className="text-muted-foreground hover:text-foreground font-bold"
                onClick={() => {
                  setIsWAModalOpen(false);
                  setWaEmployee(null);
                }}
              >
                &times;
              </button>
            </div>
            <form onSubmit={handleWASubmit} className="px-6 py-4 space-y-4">
              <div className="text-sm border-b pb-4 mb-4">
                Assigning <strong>{waEmployee.name}</strong> (PEN:{" "}
                {waEmployee.penNumber})<br />
                Parent Unit:{" "}
                <span className="font-semibold">{waEmployee.currentUnit}</span>
              </div>
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Target Unit (WA) *
                  </label>
                  <Select
                    required
                    value={waTargetUnit}
                    onValueChange={setWaTargetUnit}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select Target Unit" />
                    </SelectTrigger>
                    <SelectContent>
                      {units.map((u) => (
                        <SelectItem key={u.id} value={u.name}>
                          {u.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      From Date *
                    </label>
                    <Input
                      required
                      type="date"
                      value={waFromDate}
                      onChange={(e) => setWaFromDate(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      To Date *
                    </label>
                    <Input
                      required
                      type="date"
                      value={waToDate}
                      onChange={(e) => setWaToDate(e.target.value)}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Reason *
                  </label>
                  <Input
                    required
                    value={waReason}
                    onChange={(e) => setWaReason(e.target.value)}
                    placeholder="e.g. Temporary Shortage"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Order Number
                  </label>
                  <Input
                    value={waOrderNo}
                    onChange={(e) => setWaOrderNo(e.target.value)}
                    placeholder="e.g. WA/2026/01"
                  />
                </div>
              </div>
              <div className="flex justify-end pt-4 gap-3 border-t mt-6">
                <Button
                  variant="outline"
                  type="button"
                  onClick={() => {
                    setIsWAModalOpen(false);
                    setWaEmployee(null);
                  }}
                >
                  Cancel
                </Button>
                <Button type="submit">Assign arrangement</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
