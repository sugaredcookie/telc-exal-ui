import React from "react";
import { Pencil, Trash2, ChevronLeft, ChevronRight } from "lucide-react";

export interface Column<T> {
  key: string;
  header: string;
  render?: (item: T, index: number) => React.ReactNode;
  align?: "left" | "center" | "right";
  className?: string;
}

export interface ActionButton<T> {
  label?: string;
  icon?: React.ReactNode;
  onClick: (item: T) => void;
  className?: string;
  variant?: "edit" | "delete" | "view" | "custom";
}

export interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  actions?: ActionButton<T>[];
  keyField: string | ((item: T) => string); // Field name or function to use as React key
  loading?: boolean;
  emptyMessage?: string;
  headerClassName?: string;
  rowClassName?: string;
  showPagination?: boolean;
  currentPage?: number;
  totalPages?: number;
  onPageChange?: (page: number) => void;
  searchable?: boolean;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  minWidth?: string;
}

export default function DataTable<T extends Record<string, any>>({
  data,
  columns,
  actions = [],
  keyField,
  loading = false,
  emptyMessage = "No data available",
  headerClassName = "bg-[#A81411] text-white",
  rowClassName = "",
  showPagination = false,
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  searchable = false,
  searchValue = "",
  onSearchChange,
  searchPlaceholder = "Search...",
  minWidth = "800px",
}: DataTableProps<T>) {
  // Default render function
  const defaultRender = (item: T, key: string) => {
    const value = item[key];
    if (value === null || value === undefined) return "-";
    if (typeof value === "boolean") return value ? "Yes" : "No";
    if (value instanceof Date) return new Date(value).toLocaleDateString();
    return String(value);
  };

  // Get default action button styling
  const getActionButtonClass = (variant?: string) => {
    switch (variant) {
      case "edit":
        return "p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition";
      case "delete":
        return "p-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition";
      case "view":
        return "p-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition";
      default:
        return "p-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition";
    }
  };

  // Get default action icon
  const getActionIcon = (variant?: string) => {
    switch (variant) {
      case "edit":
        return <Pencil size={18} />;
      case "delete":
        return <Trash2 size={18} />;
      default:
        return null;
    }
  };

  return (
    <div className="w-full">
      {/* Search Bar */}
      {searchable && (
        <div className="mb-4 flex justify-end">
          <div className="relative w-full sm:w-72">
            <input
              type="text"
              placeholder={searchPlaceholder}
              value={searchValue}
              onChange={(e) => onSearchChange?.(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#A81411] focus:outline-none text-sm"
            />
            <svg
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
            </svg>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="text-center py-8 text-gray-600">Loading data...</div>
      )}

      {/* Table */}
      {!loading && (
        <div className="overflow-x-auto -mx-4 sm:mx-0">
          <table
            className="w-full border min-w-[800px]"
            style={{ minWidth }}
          >
            <thead>
              <tr className={`${headerClassName} text-xs sm:text-sm`}>
                {columns.map((column) => (
                  <th
                    key={column.key}
                    className={`p-2 sm:p-3 text-${column.align || "center"} ${
                      column.className || ""
                    }`}
                  >
                    {column.header}
                  </th>
                ))}
                {actions.length > 0 && (
                  <th className="p-2 sm:p-3 text-center">Actions</th>
                )}
              </tr>
            </thead>

            <tbody>
              {data.length === 0 ? (
                <tr>
                  <td
                    colSpan={columns.length + (actions.length > 0 ? 1 : 0)}
                    className="p-8 text-center text-gray-500"
                  >
                    {emptyMessage}
                  </td>
                </tr>
              ) : (
                data.map((item, index) => {
                  const key = typeof keyField === 'function' 
                    ? keyField(item) 
                    : (item[keyField] || index);
                  
                  return (
                    <tr
                      key={key}
                      className={`border-b hover:bg-gray-50 transition ${rowClassName}`}
                    >
                      {columns.map((column) => (
                        <td
                          key={column.key}
                          className={`p-2 sm:p-3 text-${column.align || "center"} ${
                            column.className || ""
                          }`}
                        >
                          {column.render
                            ? column.render(item, index)
                            : defaultRender(item, column.key)}
                        </td>
                      ))}
                      {actions.length > 0 && (
                        <td className="p-2 sm:p-3">
                          <div className="flex justify-center gap-2 sm:gap-3">
                            {actions.map((action, actionIndex) => (
                              <button
                                key={actionIndex}
                                onClick={() => action.onClick(item)}
                                className={
                                  action.className ||
                                  getActionButtonClass(action.variant)
                                }
                                title={action.label}
                              >
                                {action.icon ||
                                  (action.variant && getActionIcon(action.variant)) ||
                                  action.label}
                              </button>
                            ))}
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {showPagination && totalPages > 1 && (
        <div className="mt-6 flex justify-center items-center gap-4">
          <button
            onClick={() => onPageChange?.(currentPage - 1)}
            disabled={currentPage === 1}
            className="flex items-center gap-2 px-4 py-2 bg-[#A81411] text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#8f110f] transition text-sm"
          >
            <ChevronLeft size={16} />
            Previous
          </button>

          <span className="text-sm text-gray-700">
            Page {currentPage} of {totalPages}
          </span>

          <button
            onClick={() => onPageChange?.(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="flex items-center gap-2 px-4 py-2 bg-[#A81411] text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#8f110f] transition text-sm"
          >
            Next
            <ChevronRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
}

