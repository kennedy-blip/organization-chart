import { useState, useEffect, useMemo } from "react";
import { cn } from "./utils/cn";

// Employee data type
interface Employee {
  id: string;
  name: string;
  title: string;
  department: string;
  email: string;
  avatar: string;
  managerId: string | null;
  children?: Employee[];
}

// Department colors
const departmentColors: Record<string, string> = {
  Executive: "from-purple-500 to-indigo-600",
  Technology: "from-blue-500 to-cyan-600",
  Engineering: "from-emerald-500 to-teal-600",
  Product: "from-orange-500 to-amber-600",
  Finance: "from-green-500 to-emerald-600",
  Operations: "from-pink-500 to-rose-600",
  "Human Resources": "from-violet-500 to-purple-600",
};

// Empty state - start with no employees
const initialOrgData: Employee | null = null;

// Employee Card Component
function EmployeeCard({
  employee,
  isExpanded,
  hasChildren,
  onToggle,
  isHighlighted,
  onAddChild,
  onDelete,
}: {
  employee: Employee;
  isExpanded: boolean;
  hasChildren: boolean;
  onToggle: () => void;
  isHighlighted: boolean;
  onAddChild: (employeeId: string) => void;
  onDelete: (employeeId: string) => void;
}) {
  const colorClass = departmentColors[employee.department] || "from-gray-500 to-slate-600";

  return (
    <div className="flex flex-col items-center">
      {/* Expand/Collapse Button */}
      {hasChildren && (
        <button
          onClick={onToggle}
          className={cn(
            "mb-2 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white shadow-md transition-all duration-300 hover:scale-110 active:scale-95",
            isExpanded
              ? "bg-indigo-500 text-white"
              : "bg-white text-indigo-500"
          )}
        >
          <svg
            className={cn(
              "h-4 w-4 transition-transform duration-300",
              isExpanded ? "rotate-180" : ""
            )}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      )}

      {/* Employee Card */}
      <div
        className={cn(
          "relative flex w-56 flex-col rounded-xl border-2 bg-white p-4 shadow-lg transition-all duration-500 ease-out",
          isHighlighted
            ? "border-indigo-500 ring-4 ring-indigo-200 scale-105 animate-pulse"
            : "border-slate-200 hover:border-slate-300 hover:shadow-xl",
          !hasChildren && "cursor-default"
        )}
        onClick={hasChildren ? onToggle : undefined}
      >
        {/* Department Badge */}
        <div
          className={cn(
            "absolute -right-2 -top-2 rounded-full px-2 py-0.5 text-xs font-medium text-white shadow transition-all duration-300 hover:scale-110",
            `bg-gradient-to-r ${colorClass}`
          )}
        >
          {employee.department}
        </div>

        {/* Avatar */}
        <div className="mx-auto mb-3">
          <div
            className={cn(
              "h-16 w-16 rounded-full border-4 border-white shadow-md bg-gradient-to-br transition-all duration-300 hover:scale-110",
              colorClass
            )}
          >
            <img
              src={employee.avatar}
              alt={employee.name}
              className="h-full w-full rounded-full object-cover"
            />
          </div>
        </div>

        {/* Info */}
        <div className="text-center">
          <h3 className="font-semibold text-slate-900">{employee.name}</h3>
          <p className="text-sm text-indigo-600">{employee.title}</p>
          <p className="mt-2 text-xs text-slate-500">{employee.email}</p>
        </div>

        {/* Direct Reports Count */}
        {hasChildren && (
          <div className="mt-3 text-center">
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600">
              <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
              View team
            </span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-3 flex justify-center gap-2">
          <button
            onClick={(e) => { e.stopPropagation(); onAddChild(employee.id); }}
            className="rounded-full bg-green-500 p-1.5 text-white transition-all duration-200 hover:bg-green-600 hover:scale-110 active:scale-95"
            title="Add Subordinate"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(employee.id); }}
            className="rounded-full bg-red-500 p-1.5 text-white transition-all duration-200 hover:bg-red-600 hover:scale-110 active:scale-95"
            title="Delete Employee"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}

// Tree Node Component
function TreeNode({
  employee,
  expandedIds,
  toggleExpanded,
  highlightedId,
  onAddChild,
  onDelete,
}: {
  employee: Employee;
  expandedIds: Set<string>;
  toggleExpanded: (id: string) => void;
  highlightedId: string | null;
  onAddChild: (employeeId: string) => void;
  onDelete: (employeeId: string) => void;
}) {
  const hasChildren = employee.children && employee.children.length > 0;
  const isExpanded = expandedIds.has(employee.id);
  const isHighlighted = highlightedId === employee.id;
  const children = employee.children || [];

  return (
    <div className="flex flex-col items-center">
      <EmployeeCard
        employee={employee}
        isExpanded={isExpanded}
        hasChildren={!!hasChildren}
        onToggle={() => toggleExpanded(employee.id)}
        isHighlighted={isHighlighted}
        onAddChild={onAddChild}
        onDelete={onDelete}
      />

      {/* Children */}
      {hasChildren && isExpanded && (
        <>
          {/* Vertical line from parent */}
          <div className="h-8 w-0.5 bg-slate-300 animate-fade-in" />

          {/* Horizontal connector line */}
          {children.length > 1 && (
            <div
              className="h-0.5 bg-slate-300 animate-fade-in"
              style={{
                width: `calc(${children.length * 100}% - 2rem)`,
                maxWidth: "600px",
              }}
            />
          )}

          {/* Children nodes */}
          <div className="flex flex-wrap justify-center gap-4 pt-4 animate-fade-in">
            {children.map((child) => (
              <div key={child.id} className="flex flex-col items-center">
                {/* Vertical line to child */}
                <div className="h-8 w-0.5 bg-slate-300 animate-fade-in" />
                <TreeNode
                  employee={child}
                  expandedIds={expandedIds}
                  toggleExpanded={toggleExpanded}
                  highlightedId={highlightedId}
                  onAddChild={onAddChild}
                  onDelete={onDelete}
                />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// Search Component
function SearchBar({
  value,
  onChange,
  results,
  onSelect,
}: {
  value: string;
  onChange: (value: string) => void;
  results: Employee[];
  onSelect: (employee: Employee) => void;
}) {
  return (
    <div className="relative">
      <div className="relative">
        <svg
          className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.35-4.35" />
        </svg>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Search employees by name, title, or department..."
          className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 transition-all duration-200"
        />
        {value && (
          <button
            onClick={() => onChange("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {/* Search Results Dropdown */}
      {value && results.length > 0 && (
        <div className="absolute z-50 mt-2 max-h-80 w-full overflow-auto rounded-xl border border-slate-200 bg-white shadow-xl animate-fade-in">
          {results.map((employee) => {
            const colorClass = departmentColors[employee.department] || "from-gray-500 to-slate-600";
            return (
              <button
                key={employee.id}
                onClick={() => onSelect(employee)}
                className="flex w-full items-center gap-3 border-b border-slate-100 p-3 text-left last:border-0 hover:bg-slate-50 transition-colors"
              >
                <div className={cn("h-10 w-10 flex-shrink-0 rounded-full bg-gradient-to-br", colorClass)}>
                  <img
                    src={employee.avatar}
                    alt={employee.name}
                    className="h-full w-full rounded-full object-cover"
                  />
                </div>
                <div className="flex-1 overflow-hidden">
                  <p className="font-medium text-slate-900 truncate">{employee.name}</p>
                  <p className="text-xs text-slate-500 truncate">{employee.title} · {employee.department}</p>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {value && results.length === 0 && (
        <div className="absolute z-50 mt-2 w-full rounded-xl border border-slate-200 bg-white p-4 text-center shadow-xl animate-fade-in">
          <p className="text-sm text-slate-500">No employees found</p>
        </div>
      )}
    </div>
  );
}

// Add Employee Modal
function AddEmployeeModal({
  isOpen,
  onClose,
  onSave,
  managerId,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSave: (employee: { name: string; title: string; department: string; email: string; managerId: string | null }) => void;
  managerId: string | null;
}) {
  const [formData, setFormData] = useState({
    name: "",
    title: "",
    department: "Engineering",
    email: "",
  });

  useEffect(() => {
    if (!isOpen) {
      setFormData({ name: "", title: "", department: "Engineering", email: "" });
    }
  }, [isOpen]);

  const departments = Object.keys(departmentColors);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.title || !formData.email) return;
    onSave({ ...formData, managerId });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl animate-scale-in">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">
            {managerId ? "Add Subordinate" : "Add Root Employee"}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Name *</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              placeholder="John Doe"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Title *</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              placeholder="Software Engineer"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Department *</label>
            <select
              value={formData.department}
              onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            >
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Email *</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              placeholder="john@company.com"
              required
            />
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 rounded-lg bg-indigo-500 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-600 transition-colors"
            >
              Add Employee
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Flatten tree for search
function flattenTree(emp: Employee, result: Employee[] = []): Employee[] {
  result.push(emp);
  if (emp.children) {
    for (const child of emp.children) {
      flattenTree(child, result);
    }
  }
  return result;
}

// Find path to employee
function findEmployeePath(emp: Employee, targetId: string, path: string[] = []): string[] | null {
  const currentPath = [...path, emp.id];
  if (emp.id === targetId) {
    return currentPath;
  }
  if (emp.children) {
    for (const child of emp.children) {
      const found = findEmployeePath(child, targetId, currentPath);
      if (found) return found;
    }
  }
  return null;
}

// Find and delete employee
function deleteEmployee(emp: Employee, targetId: string): Employee | null {
  if (emp.id === targetId) {
    return null; // Remove this employee
  }
  if (emp.children) {
    const filteredChildren = emp.children.map((child) => deleteEmployee(child, targetId)).filter(Boolean) as Employee[];
    return { ...emp, children: filteredChildren };
  }
  return emp;
}

// Add employee to tree
function addEmployee(emp: Employee, managerId: string | null, newEmployee: Employee): Employee {
  if (emp.id === managerId) {
    return {
      ...emp,
      children: [...(emp.children || []), newEmployee],
    };
  }
  if (emp.children) {
    return {
      ...emp,
      children: emp.children.map((child) => addEmployee(child, managerId, newEmployee)),
    };
  }
  return emp;
}

// Main App Component
export function App() {
  const [orgData, setOrgData] = useState<Employee | null>(initialOrgData);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState("");
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [addManagerId, setAddManagerId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  // Flatten employees for search
  const allEmployees = useMemo(() => {
    if (!orgData) return [];
    return flattenTree(orgData);
  }, [orgData]);

  // Filter employees based on search
  const searchResults = useMemo(() => {
    if (!searchQuery.trim() || !orgData) return [];
    const query = searchQuery.toLowerCase();
    return allEmployees.filter(
      (emp) =>
        emp.name.toLowerCase().includes(query) ||
        emp.title.toLowerCase().includes(query) ||
        emp.department.toLowerCase().includes(query)
    );
  }, [allEmployees, searchQuery, orgData]);

  // Toggle expand/collapse
  const toggleExpanded = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  // Expand all
  const expandAll = () => {
    if (!orgData) return;
    const allIds = allEmployees.map((emp) => emp.id);
    setExpandedIds(new Set(allIds));
  };

  // Collapse all
  const collapseAll = () => {
    setExpandedIds(new Set());
  };

  // Show toast notification
  const showToast = (message: string, type: "success" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Add employee
  const handleAddEmployee = (employeeData: { name: string; title: string; department: string; email: string; managerId: string | null }) => {
    const newEmployee: Employee = {
      ...employeeData,
      id: Date.now().toString(),
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(employeeData.name)}`,
      children: [],
    };

    if (!orgData) {
      // First employee becomes the root
      setOrgData(newEmployee);
      setExpandedIds(new Set([newEmployee.id]));
    } else {
      setOrgData((prev) => prev ? addEmployee(prev, addManagerId, newEmployee) : null);
      if (addManagerId) {
        setExpandedIds((prev) => new Set([...prev, addManagerId]));
      }
    }

    showToast(`Added ${employeeData.name} to the organization`);
  };

  // Delete employee
  const handleDeleteEmployee = (employeeId: string) => {
    if (!orgData) return;

    // Prevent deleting the root if it has children
    if (orgData.id === employeeId && orgData.children && orgData.children.length > 0) {
      showToast("Cannot delete root employee with subordinates. Delete subordinates first.", "error");
      return;
    }

    const employeeName = allEmployees.find((e) => e.id === employeeId)?.name || "Employee";
    const updatedData = deleteEmployee(orgData, employeeId);

    if (updatedData) {
      setOrgData(updatedData);
      setExpandedIds((prev) => {
        const next = new Set(prev);
        next.delete(employeeId);
        return next;
      });
      showToast(`Removed ${employeeName} from the organization`);
    } else {
      // Deleted the root
      setOrgData(null);
      setExpandedIds(new Set());
      showToast("Organization is now empty");
    }
  };

  // Add child to employee
  const handleAddChild = (employeeId: string) => {
    setAddManagerId(employeeId);
    setShowAddModal(true);
  };

  // Handle search result selection
  const handleSelectEmployee = (employee: Employee) => {
    if (!orgData) return;
    const path = findEmployeePath(orgData, employee.id);
    if (path) {
      // Expand all nodes in path
      setExpandedIds(new Set(path));
      // Highlight the selected employee
      setHighlightedId(employee.id);
      setSearchQuery("");

      // Clear highlight after 3 seconds
      setTimeout(() => setHighlightedId(null), 3000);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-zinc-100">
      {/* Toast Notification */}
      {toast && (
        <div className={cn(
          "fixed top-4 left-1/2 z-50 -translate-x-1/2 px-6 py-3 rounded-xl shadow-lg animate-fade-in",
          toast.type === "success" ? "bg-green-500 text-white" : "bg-red-500 text-white"
        )}>
          {toast.message}
        </div>
      )}

      {/* Header */}
      <div className="sticky top-0 z-40 border-b border-slate-200 bg-white/80 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 py-4">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            {/* Logo & Title */}
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-200">
                <svg className="h-5 w-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900">Organization Chart</h1>
                <p className="text-xs text-slate-500">{allEmployees.length} employee{allEmployees.length !== 1 ? "s" : ""}</p>
              </div>
            </div>

            {/* Search */}
            <div className="w-full md:w-96">
              {orgData && (
                <SearchBar
                  value={searchQuery}
                  onChange={setSearchQuery}
                  results={searchResults}
                  onSelect={handleSelectEmployee}
                />
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              <button
                onClick={() => { setAddManagerId(null); setShowAddModal(true); }}
                className="rounded-lg bg-green-500 px-3 py-2 text-sm font-medium text-white hover:bg-green-600 transition-all duration-200 hover:scale-105 active:scale-95"
              >
                + Add Employee
              </button>
              {orgData && (
                <>
                  <button
                    onClick={expandAll}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    Expand All
                  </button>
                  <button
                    onClick={collapseAll}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    Collapse All
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Chart Area */}
      <div className="overflow-x-auto p-8">
        {orgData ? (
          <div className="flex min-w-max justify-center pb-8">
            <TreeNode
              employee={orgData}
              expandedIds={expandedIds}
              toggleExpanded={toggleExpanded}
              highlightedId={highlightedId}
              onAddChild={handleAddChild}
              onDelete={handleDeleteEmployee}
            />
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in">
            <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-indigo-100 to-purple-100">
              <svg className="h-12 w-12 text-indigo-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
            </div>
            <h2 className="mb-2 text-2xl font-bold text-slate-900">Build Your Organization</h2>
            <p className="mb-6 max-w-md text-slate-600">
              Start by adding your first employee. You can then add subordinates to build your organizational hierarchy.
            </p>
            <button
              onClick={() => { setAddManagerId(null); setShowAddModal(true); }}
              className="rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-3 font-semibold text-white shadow-lg shadow-indigo-200 transition-all duration-200 hover:scale-105 hover:shadow-xl active:scale-95"
            >
              Add Your First Employee
            </button>
          </div>
        )}
      </div>

      {/* Legend */}
      {orgData && (
        <div className="fixed bottom-4 right-4 rounded-xl border border-slate-200 bg-white p-4 shadow-lg animate-fade-in">
          <p className="mb-2 text-xs font-semibold text-slate-600">Departments</p>
          <div className="flex flex-wrap gap-2">
            {Object.entries(departmentColors).map(([dept, color]) => (
              <div key={dept} className="flex items-center gap-1.5">
                <div className={cn("h-3 w-3 rounded-full bg-gradient-to-br", color)} />
                <span className="text-xs text-slate-600">{dept}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add Employee Modal */}
      <AddEmployeeModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSave={handleAddEmployee}
        managerId={addManagerId}
      />
    </div>
  );
}
