import { useState, useMemo, ReactNode,useEffect } from "react";
import {
  Search,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
export type Column<T> = {
  key: string;
  label: string;
  render: (row: T) => ReactNode;
  hidden?: string;
  searchable?: (row: T) => string;
};

type Pagination = {
  currentPage: number;
  totalPages: number;
  limit: number;
  total?: number;
};

type Props<T> = {
  data: T[];
  columns: Column<T>[];
  loading?: boolean;

  pagination?: Pagination;
  onPageChange?: (page: number) => void;
 searchValue?: string;
  onSearchChange?: (value: string) => void;
  perPage?: number;
  onPerPageChange?: (limit: number) => void;

  searchPlaceholder?: string;
  emptyText?: string;
  emptyIcon?: ReactNode;
  extraFilters?: ReactNode;

  customFilter?: (row: T, query: string) => boolean;
};
export default function AdminDataTable<T extends { id?: string }>({
  data,
  columns,
  loading,
  pagination,
  onPageChange,
  perPage = 10,
  onPerPageChange,
searchValue,
onSearchChange,
  searchPlaceholder = "Search...",
  emptyText = "No data found",
  emptyIcon,
  extraFilters,
  customFilter,
}: Props<T>) {

 const [search, setSearch] = useState("");

useEffect(() => {
  if (!onSearchChange) return;

  const timer = setTimeout(() => {
    onSearchChange(search.trim());
  }, 500);

  return () => clearTimeout(timer);
}, [search, onSearchChange]);


const PAGE_OPTIONS = [10, 25, 50, 100];
  // ✅ SEARCH (client-side only)
  const filtered = useMemo(() => {
  if (onSearchChange) {
    return data; // server-side search
  }

  if (!search.trim()) return data;

  const q = search.toLowerCase();

  if (customFilter) {
    return data.filter((row) => customFilter(row, q));
  }

  return data.filter((row) =>
    columns.some((col) => {
      if (!col.searchable) return false;
      return col.searchable(row).toLowerCase().includes(q);
    })
  );
}, [
  data,
  search,
  columns,
  customFilter,
  onSearchChange,
]);

  // ================= LOADING =================
  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

 
const maxVisiblePages = 5;

const startPage = pagination
  ? Math.max(
      1,
      pagination.currentPage - Math.floor(maxVisiblePages / 2)
    )
  : 1;

let endPage = startPage + maxVisiblePages - 1;

if (pagination && endPage > pagination.totalPages) {
  endPage = pagination.totalPages;
}

const adjustedStartPage = Math.max(
  1,
  endPage - maxVisiblePages + 1
);

const visiblePages = Array.from(
  { length: endPage - adjustedStartPage + 1 },
  (_, i) => adjustedStartPage + i
);
  return (
    <div>
      {/* TOP BAR */}
<div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
  <div className="flex items-center gap-2 text-sm text-muted-foreground">
    <span>Show</span>

    <select
      value={perPage}
      onChange={(e) =>
        onPerPageChange?.(Number(e.target.value))
      }
      className="form-input w-auto py-1.5 px-2 text-sm"
    >
      {PAGE_OPTIONS.map((n) => (
        <option key={n} value={n}>
          {n}
        </option>
      ))}
    </select>

    <span>entries</span>

   
  </div>

  <div className="flex items-center gap-3 w-full sm:w-auto">
    {extraFilters}

    <div className="relative flex-1 sm:flex-none sm:w-64">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />

<input
  type="text"
  placeholder={searchPlaceholder}
  value={search}
  onChange={(e) => setSearch(e.target.value)}
  className="form-input pl-10 text-sm"
/>
    </div>
  </div>
</div>
{filtered.length === 0 ? (
  <div className="bg-card border border-border rounded-2xl py-20 text-center text-muted-foreground">
    {emptyIcon}
    <p className="font-medium mt-3">{emptyText}</p>
  </div>
) : (
  <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/40">
            {columns.map((col) => (
              <th
                key={col.key}
                className={`text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide ${
                  col.key === "actions" ? "text-right" : ""
                } ${
                  col.hidden
                    ? `hidden ${col.hidden}:table-cell`
                    : ""
                }`}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-border">
          {filtered.map((row, i) => (
            <tr
              key={(row as any).id ?? i}
              className="hover:bg-muted/30 transition-colors"
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={`px-5 py-4 ${
                    col.key === "actions" ? "text-right" : ""
                  } ${
                    col.hidden
                      ? `hidden ${col.hidden}:table-cell`
                      : ""
                  }`}
                >
                  {col.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
)}

      {/* PAGINATION */}
  {/* PAGINATION */}
{pagination &&  (
  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-4">
    <p className="text-sm text-muted-foreground">
      Page {pagination.currentPage} of {pagination.totalPages}
      {pagination.total !== undefined && (
        <span className="ml-2">
          ({pagination.total} records)
        </span>
      )}
    </p>

    <div className="flex items-center gap-1 flex-wrap">
      {/* Prev */}
 <button
  onClick={() =>
    onPageChange?.(pagination.currentPage - 1)
  }
  disabled={pagination.currentPage === 1}
  className="flex items-center justify-center w-9 h-9 rounded-lg border border-border hover:bg-muted disabled:opacity-40"
>
  <ChevronLeft className="w-4 h-4" />
</button>

      {/* First page */}
      {adjustedStartPage > 1 && (
        <>
          <button
            onClick={() => onPageChange?.(1)}
            className="px-3 py-1 text-sm rounded-lg border border-border"
          >
            1
          </button>

          {adjustedStartPage > 2 && (
            <span className="px-2 text-muted-foreground">
              ...
            </span>
          )}
        </>
      )}

      {/* Visible pages */}
      {visiblePages.map((page) => (
        <button
          key={page}
          onClick={() => onPageChange?.(page)}
          className={`px-3 py-1 text-sm rounded-lg border ${
            pagination.currentPage === page
              ? "bg-primary text-primary-foreground border-primary"
              : "border-border hover:bg-muted"
          }`}
        >
          {page}
        </button>
      ))}

      {/* Last page */}
      {endPage < pagination.totalPages && (
        <>
          {endPage < pagination.totalPages - 1 && (
            <span className="px-2 text-muted-foreground">
              ...
            </span>
          )}

          <button
            onClick={() =>
              onPageChange?.(pagination.totalPages)
            }
            className="px-3 py-1 text-sm rounded-lg border border-border"
          >
            {pagination.totalPages}
          </button>
        </>
      )}

      {/* Next */}
    <button
  onClick={() =>
    onPageChange?.(pagination.currentPage + 1)
  }
  disabled={
    pagination.currentPage === pagination.totalPages
  }
  className="flex items-center justify-center w-9 h-9 rounded-lg border border-border hover:bg-muted disabled:opacity-40"
>
  <ChevronRight className="w-4 h-4" />
</button>
    </div>
  </div>
)}
    </div>
  );
}