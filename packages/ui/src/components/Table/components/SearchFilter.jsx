"use client";

import { Button, Input, ShowChildren } from "../..";
import { Plus, Search } from "lucide-react";
import { useCallback, useMemo } from "react";

export default function SearchFilter({
  filterValue,
  hasSearchFilter,
  filterValueSet,
  pageSet,
  onAdd,
  customAddButton,
  searchFilterContainerClassName = "",
  searchFilterItemPlaceholder = "",
}) {
  const onSearchChange = useCallback(value => {
    if (value) {
      filterValueSet(value);
      pageSet(1);
    } else {
      filterValueSet("");
    }
  }, []);

  const onClear = useCallback(() => {
    filterValueSet("");
    pageSet(1);
  }, []);

  return useMemo(() => {
    return (
      <div className="flex flex-col gap-4">
        <div className={`max-xs:flex-col ${searchFilterContainerClassName} flex flex-1 justify-between gap-4 items-end`}>
          <Input
            name="search"
            aria-label="search-filter"
            isClearable
            containerClassName="w-full md:max-w-[44%]"
            className="shadow-none"
            placeholder={`Search by ${searchFilterItemPlaceholder}`}
            startContent={<Search size={20} />}
            value={filterValue}
            onClear={() => onClear()}
            onValueChange={onSearchChange}
          />
          <ShowChildren ef={customAddButton}>{customAddButton && customAddButton}</ShowChildren>
          <ShowChildren ef={onAdd}>
            <div className="flex max-sm:w-full max-xs:flex-col gap-3 xs:items-center">
              {onAdd && (
                <div className="flex max-xs:w-full">
                  <Button onClick={onAdd} color="primary" endContent={<Plus size={22} />}>
                    Add New
                  </Button>
                </div>
              )}
            </div>
          </ShowChildren>
        </div>
      </div>
    );
  }, [filterValue, onSearchChange, hasSearchFilter, customAddButton]);
}
