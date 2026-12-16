"use client";

import { useState, useMemo } from "react";
import { Reveal } from "@/components/common/Reveal";
import { motionTokens } from "@/lib/motion";
import { EmptyState } from "@/components/common/EmptyState";
import { Search, GraduationCap, CalendarDays, Users, Filter, X } from "lucide-react";

export interface DirectoryMember {
  id: string;
  name: string;
  position: string;
  qualification: string;
  joinedDate: string;
  category?: string;
}

interface FacultyDirectoryClientProps {
  faculty: DirectoryMember[];
}

export function FacultyDirectoryClient({ faculty }: FacultyDirectoryClientProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [designationFilter, setDesignationFilter] = useState("ALL");

  // Extract unique designations
  const designations = useMemo(() => {
    const list = Array.from(new Set(faculty.map((f) => f.position)));
    return ["ALL", ...list];
  }, [faculty]);

  // Filtered faculty list
  const filteredList = useMemo(() => {
    return faculty.filter((member) => {
      const query = searchQuery.trim().toLowerCase();
      const matchesSearch = [member.name, member.position, member.qualification, member.joinedDate]
        .some((value) => value.toLowerCase().includes(query));

      const matchesDesignation =
        designationFilter === "ALL" || member.position === designationFilter;

      return matchesSearch && matchesDesignation;
    });
  }, [faculty, searchQuery, designationFilter]);

  return (
    <div className="space-y-8">
      {/* Search and Designation Filter Bar */}
      <div className="bg-white p-5 sm:p-6 rounded-xl border border-sand shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between">
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-royal-blue absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search faculty by name, designation, or degree..."
              className="w-full pl-10 pr-10 py-2.5 rounded-lg border border-sand bg-mist/40 text-text placeholder-text-muted text-xs sm:text-sm focus-visible:outline-2 focus-visible:outline-royal-blue transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text p-1"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Designation Filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-text-muted shrink-0 hidden sm:block" />
            <select
              value={designationFilter}
              onChange={(e) => setDesignationFilter(e.target.value)}
              className="py-2.5 px-3 rounded-lg border border-sand bg-white text-text text-xs sm:text-sm focus-visible:outline-2 focus-visible:outline-royal-blue"
              aria-label="Filter by faculty designation"
            >
              {designations.map((desig) => (
                <option key={desig} value={desig}>
                  {desig === "ALL" ? "All Designations" : desig}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Results Counter & Active Query Feedback */}
        <div className="flex items-center justify-between text-xs text-text-muted border-t border-sand/60 pt-3">
          <span>
            Showing <strong className="text-text">{filteredList.length}</strong> faculty{" "}
            {filteredList.length === 1 ? "member" : "members"}
          </span>
          {(searchQuery || designationFilter !== "ALL") && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setDesignationFilter("ALL");
              }}
              className="text-blue-text font-semibold hover:underline"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Equal-size, text-only faculty cards */}
      {filteredList.length > 0 ? (
        <Reveal key={`${searchQuery}-${designationFilter}`} effect="fade" duration={motionTokens.durationFilter} observe={false}>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 auto-rows-fr gap-5 sm:gap-6">
            {filteredList.map((member) => (
              <article key={member.id} className="relative h-full min-h-[220px] rounded-xl border border-sand bg-white p-6 shadow-xs flex flex-col overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-[3px] bg-royal-blue" aria-hidden="true" />
                <h3 className="font-heading font-bold text-lg text-text leading-snug">{member.name}</h3>
                <p className="mt-2 flex items-center gap-2 text-sm text-text-muted">
                  <GraduationCap className="w-4 h-4 shrink-0 text-royal-blue" aria-hidden="true" />
                  {member.qualification}
                </p>
                <p className="mt-3 text-sm font-semibold text-blue-text">{member.position}</p>
                {member.category && <p className="mt-1 text-xs text-text-muted">{member.category}</p>}
                <div className="mt-auto pt-4">
                  <p className="border-t border-sand/60 pt-3 flex items-center gap-2 text-sm text-text">
                    <CalendarDays className="w-4 h-4 shrink-0 text-royal-blue" aria-hidden="true" />
                    <span><strong>Joined:</strong> {member.joinedDate}</span>
                  </p>
                </div>
              </article>
            ))}
          </div>
        </Reveal>
      ) : (
        <EmptyState
          icon={<Users className="w-6 h-6 text-royal-blue" />}
          title="No Matching Faculty Found"
          message="No faculty profiles match your search criteria. Try modifying your search term or clearing the designation filter."
          actionText="Reset Search"
          onAction={() => {
            setSearchQuery("");
            setDesignationFilter("ALL");
          }}
        />
      )}
    </div>
  );
}
