"use client";

import Image from "next/image";
import { Progress } from "@mantine/core";
import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Icon } from "@/shared/components/ui/Icon";
import {
  Button,
  DataTable,
  EmptyState,
  MantineBoundary,
  PageHeader,
  Pill,
  SubjectPill,
  TextLink,
  ToolbarRow,
  type DataTableColumn,
  type SortDirection,
} from "@/shared/components/ui/kit";
import { ROUTES } from "@/shared/lib/constants";
import { formatRelativeTime, formatPercent } from "@/lib/i18n/formatters";

export interface StudentRow {
  id: string;
  username: string;
  class_id: string | null;
  profiles: {
    full_name: string;
    email: string;
    avatar_url: string | null;
  } | null;
  isActive: boolean;
  progressPercent: number;
  lastActiveAt: string | null;
}

export interface StudentsPageContentProps {
  profile: {
    id: string;
    full_name: string;
    email: string;
    role: string;
    avatar_url?: string | null;
  };
  students: StudentRow[];
  classMap: Record<string, string>;
}

type FilterValue = "all" | "active" | "inactive";

const FILTER_OPTIONS: { value: FilterValue; label: string }[] = [
  { value: "all", label: "Toți" },
  { value: "active", label: "Activi" },
  { value: "inactive", label: "Inactivi" },
];

const SORT_KEYS = [
  "name",
  "class",
  "status",
  "progress",
  "lastActive",
] as const;
type SortKey = (typeof SORT_KEYS)[number];

function isFilterValue(value: string | null): value is FilterValue {
  return value === "active" || value === "inactive" || value === "all";
}

export function StudentsPageContent({
  students,
  classMap,
}: StudentsPageContentProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const filterParam = searchParams.get("filter");
  const filter: FilterValue = isFilterValue(filterParam) ? filterParam : "all";

  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");

  function setFilter(next: FilterValue) {
    const params = new URLSearchParams(searchParams.toString());
    if (next === "all") {
      params.delete("filter");
    } else {
      params.set("filter", next);
    }
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  }

  const filteredRows = useMemo(() => {
    let rows = students;
    if (filter === "active") rows = rows.filter((s) => s.isActive);
    if (filter === "inactive") rows = rows.filter((s) => !s.isActive);

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      rows = rows.filter(
        (s) =>
          (s.profiles?.full_name ?? "").toLowerCase().includes(q) ||
          s.username.toLowerCase().includes(q),
      );
    }

    const sorted = [...rows].sort((a, b) => {
      const direction = sortDirection === "asc" ? 1 : -1;
      const fa = a.profiles?.full_name ?? a.username;
      const fb = b.profiles?.full_name ?? b.username;

      switch (sortKey) {
        case "name":
          return fa.localeCompare(fb, "ro") * direction;
        case "class": {
          const ca = a.class_id ? (classMap[a.class_id] ?? "") : "";
          const cb = b.class_id ? (classMap[b.class_id] ?? "") : "";
          return ca.localeCompare(cb, "ro") * direction;
        }
        case "status":
          return (Number(b.isActive) - Number(a.isActive)) * direction;
        case "progress":
          return (a.progressPercent - b.progressPercent) * direction;
        case "lastActive": {
          const ta = a.lastActiveAt ? new Date(a.lastActiveAt).getTime() : 0;
          const tb = b.lastActiveAt ? new Date(b.lastActiveAt).getTime() : 0;
          return (ta - tb) * direction;
        }
        default:
          return 0;
      }
    });

    return sorted;
  }, [students, filter, search, sortKey, sortDirection, classMap]);

  function handleSortChange(key: string, direction: SortDirection) {
    if ((SORT_KEYS as readonly string[]).includes(key)) {
      setSortKey(key as SortKey);
      setSortDirection(direction);
    }
  }

  const filterCounts = useMemo(
    () => ({
      all: students.length,
      active: students.filter((student) => student.isActive).length,
      inactive: students.filter((student) => !student.isActive).length,
    }),
    [students],
  );
  const averageProgress = useMemo(() => {
    if (students.length === 0) return 0;
    const sum = students.reduce((acc, student) => acc + student.progressPercent, 0);
    return Math.round(sum / students.length);
  }, [students]);

  const isFiltered = filter !== "all" || search.trim() !== "";

  const columns: DataTableColumn<StudentRow>[] = [
    {
      key: "name",
      header: "Elev",
      sortable: true,
      cell: (row) => <StudentCell row={row} />,
      mobileLabel: "Elev",
      mobileRender: (row) => (
        <div className="flex items-center justify-end gap-3">
          <div className="text-right">
            <p className="font-bold text-on-surface">
              {row.profiles?.full_name ?? row.username}
            </p>
            <p className="text-xs text-on-surface-variant">@{row.username}</p>
          </div>
          <StudentAvatar row={row} />
        </div>
      ),
    },
    {
      key: "class",
      header: "Clasă",
      sortable: true,
      cell: (row) =>
        row.class_id ? (
          <SubjectPill tone="neutral">
            {classMap[row.class_id] ?? "Necunoscută"}
          </SubjectPill>
        ) : (
          <span className="text-on-surface-variant text-sm">Fără clasă</span>
        ),
    },
    {
      key: "status",
      header: "Status",
      sortable: true,
      cell: (row) => (
        <Pill tone={row.isActive ? "lime" : "neutral"}>
          {row.isActive ? "Activ" : "Inactiv"}
        </Pill>
      ),
    },
    {
      key: "progress",
      header: "Progres",
      sortable: true,
      align: "right",
      cell: (row) => <ProgressBar value={row.progressPercent} />,
      mobileRender: (row) => (
        <span className="font-bold text-on-surface tabular-nums">
          {formatPercent(row.progressPercent)}
        </span>
      ),
    },
    {
      key: "lastActive",
      header: "Ultima activitate",
      sortable: true,
      align: "right",
      cell: (row) =>
        row.lastActiveAt ? (
          <span className="text-on-surface-variant text-sm">
            {formatRelativeTime(row.lastActiveAt)}
          </span>
        ) : (
          <span className="text-on-surface-variant text-sm">—</span>
        ),
    },
    {
      key: "actions",
      header: <span className="sr-only">Acțiuni</span>,
      align: "right",
      cell: (row) => (
        <TextLink href={ROUTES.TEACHER.STUDENT(row.id)}>Vezi detalii</TextLink>
      ),
      mobileLabel: " ",
      mobileRender: (row) => (
        <TextLink href={ROUTES.TEACHER.STUDENT(row.id)}>Vezi detalii</TextLink>
      ),
    },
  ];

  const emptyState =
    students.length === 0 ? (
      <EmptyState
        icon="Users"
        title="Încă nu ai adăugat elevi"
        description="Adaugă primul elev pentru a-i da acces la jocurile educaționale și a-i urmări progresul."
        action={
          <Button href={ROUTES.TEACHER.STUDENT_NEW}>
            <Icon name="Plus" size={20} aria-hidden />
            Adaugă elev
          </Button>
        }
      />
    ) : (
      <EmptyState
        icon="FunnelSimple"
        title="Niciun elev nu corespunde filtrului"
        description="Schimbă filtrul sau termenii de căutare pentru a vedea mai mulți elevi."
      />
    );

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-6 px-4 py-6 text-on-surface sm:px-6 lg:px-10 lg:py-8">
      <PageHeader
        title="Elevii mei"
        description="Gestionează conturile elevilor tăi și urmărește progresul lor."
        actions={
          <Button href={ROUTES.TEACHER.STUDENT_NEW}>
            <Icon name="Plus" size={20} aria-hidden />
            Elev nou
          </Button>
        }
      />

      {students.length > 0 && (
        <section
          aria-label="Rezumat elevi"
          className="grid grid-cols-1 gap-3 rounded-2xl bg-gold-soft p-4 sm:grid-cols-3"
        >
          <div className="rounded-xl bg-surface-container-lowest px-4 py-3.5 shadow-soft-sm">
            <p className="text-xs font-medium text-on-surface-variant">Total elevi</p>
            <p className="mt-1 font-headline text-2xl font-bold tabular-nums text-on-surface">
              {filterCounts.all}
            </p>
          </div>
          <div className="rounded-xl bg-surface-container-lowest px-4 py-3.5 shadow-soft-sm">
            <p className="text-xs font-medium text-on-surface-variant">Elevi activi</p>
            <p className="mt-1 font-headline text-2xl font-bold tabular-nums text-on-surface">
              {filterCounts.active}
            </p>
          </div>
          <div className="rounded-xl bg-surface-container-lowest px-4 py-3.5 shadow-soft-sm">
            <p className="text-xs font-medium text-on-surface-variant">Progres mediu</p>
            <p className="mt-1 font-headline text-2xl font-bold tabular-nums text-on-surface">
              {formatPercent(averageProgress)}
            </p>
          </div>
        </section>
      )}

      <div className="space-y-5">
        {students.length > 0 && (
          <ToolbarRow
            filters={FILTER_OPTIONS.map((option) => ({
              key: option.value,
              label: option.label,
              count: filterCounts[option.value],
            }))}
            activeFilterKey={filter}
            onFilterChange={setFilter}
            filtersLabel="Filtrează elevi"
            search={{
              'aria-label': 'Caută elevi',
              placeholder: 'Caută elevi…',
              value: search,
              onChange: (event) => setSearch(event.target.value),
            }}
          />
        )}

        <DataTable<StudentRow>
          columns={columns}
          rows={filteredRows}
          getRowKey={(row) => row.id}
          sortKey={sortKey}
          sortDirection={sortDirection}
          onSortChange={handleSortChange}
          empty={emptyState}
          caption={isFiltered ? "Listă elevi filtrată" : "Listă elevi"}
        />
      </div>
    </div>
  );
}

const STUDENT_AVATAR_TONES = [
  "bg-gold-soft text-on-gold",
  "bg-blue-soft text-blue-deep",
  "bg-accent-soft text-accent-deep",
  "bg-primary-soft text-primary-deep",
] as const;

function avatarToneFor(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return STUDENT_AVATAR_TONES[hash % STUDENT_AVATAR_TONES.length];
}

function StudentAvatar({ row }: { row: StudentRow }) {
  const profileData = row.profiles;
  const displayName = profileData?.full_name || row.username;
  if (profileData?.avatar_url) {
    return (
      <div className="relative w-10 h-10 rounded-full overflow-hidden border border-outline-variant bg-surface-container">
        <Image
          src={profileData.avatar_url}
          alt={displayName}
          fill
          className="object-cover"
          sizes="40px"
        />
      </div>
    );
  }
  return (
    <div
      className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold ${avatarToneFor(row.id)}`}
    >
      {displayName.charAt(0).toUpperCase()}
    </div>
  );
}

function StudentCell({ row }: { row: StudentRow }) {
  return (
    <div className="flex items-center gap-3">
      <StudentAvatar row={row} />
      <div>
        <p className="font-bold text-on-surface">
          {row.profiles?.full_name ?? row.username}
        </p>
        <p className="text-xs text-on-surface-variant">@{row.username}</p>
      </div>
    </div>
  );
}

function ProgressBar({ value }: { value: number }) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className="flex items-center justify-end gap-2 min-w-[140px]">
      <MantineBoundary>
        <Progress.Root
          unstyled
          className="flex-1 max-w-[110px] h-2 rounded-full bg-surface-container overflow-hidden"
          role="progressbar"
          aria-valuenow={clamped}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Progres ${formatPercent(clamped)}`}
        >
          <Progress.Section
            value={clamped}
            withAria={false}
            className="h-full bg-primary"
            style={{ width: `${clamped}%` }}
          />
        </Progress.Root>
      </MantineBoundary>
      <span className="text-sm font-semibold text-on-surface tabular-nums">
        {formatPercent(clamped)}
      </span>
    </div>
  );
}
