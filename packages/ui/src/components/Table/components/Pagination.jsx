import { Pagination as HeroPagination } from "@heroui/react";
import { useMemo } from "react";
import { Button } from "../../Button";
import { ChevronLeft } from "lucide-react";
import { ChevronRight } from "lucide-react";

export default function Pagination({ page, pageSet, pagination = {} }) {
  return useMemo(() => {
    const { hasNextPage = false, hasPrevPage = false, currentPage = 1, totalPages = 0, totalDocuments = 0, limit = 10 } = pagination;
    if (!totalPages || totalPages === 1) return null;

    const start = (currentPage - 1) * limit + 1;
    const end = Math.min(currentPage * limit, totalDocuments);

    return (
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 w-full text-sm text-gray-600 mt-4">
        {/* Rows per page */}
        <div className="flex items-center gap-2">
           <span>Rows per Page</span>
           <div className="flex items-center gap-1 border border-gray-200 rounded-lg px-2 py-1">
              <span>{limit}</span>
              <ChevronRight className="rotate-90 w-4 h-4 text-gray-400" />
           </div>
        </div>

        {/* Pagination Controls */}
        <div className="flex justify-center items-center gap-2">
            <Button
            onClick={() => pageSet(prev => (prev > 1 ? prev - 1 : prev))}
            startContent={<ChevronLeft size={18} className="text-gray-500 p-0" />}
            fit
            size="sm"
            className="rounded-lg bg-white h-9 w-20 border border-gray-200 disabled:bg-gray-50 disabled:opacity-50"
            color="default"
            variant="bordered"
            disabled={!hasPrevPage}
            >
            Prev
            </Button>
            
            <HeroPagination
            isCompact
            classNames={{ 
                wrapper: "gap-1 bg-transparent shadow-none", 
                item: "bg-transparent shadow-none hover:bg-gray-100 rounded-lg text-gray-600 font-medium data-[active=true]:bg-gray-100 data-[active=true]:text-gray-900 data-[active=true]:font-bold",
                cursor: "bg-gray-100 shadow-none text-gray-900 font-bold rounded-lg"
            }}
            color="default"
            page={currentPage}
            total={totalPages}
            onChange={pageSet}
            />

            <Button
            onClick={() => pageSet(prev => (prev < totalPages ? prev + 1 : prev))}
            endContent={<ChevronRight size={18} className="text-gray-500 p-0" />}
            fit
            size="sm"
            className="rounded-lg bg-white h-9 w-20 border border-gray-200 disabled:bg-gray-50 disabled:opacity-50"
            color="default"
            variant="bordered"
            disabled={!hasNextPage}
            >
            Next
            </Button>
        </div>

        <div className="flex items-center gap-4">
             {/* Go to Page */}
             <div className="flex items-center gap-2">
                <span className="text-gray-400">/</span>
                <span>Go to Page</span>
                <input 
                    type="number" 
                    className="w-12 h-8 border border-gray-200 rounded-lg text-center text-sm outline-none focus:border-gray-400" 
                    defaultValue={currentPage}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                            const val = parseInt(e.currentTarget.value);
                            if (val >= 1 && val <= totalPages) pageSet(val);
                        }
                    }}
                />
                <span 
                    className="cursor-pointer text-gray-500 hover:text-gray-700"
                    onClick={(e) => {
                        // Logic to trigger go if needed, or just rely on Enter in input
                        // Use previous sibling value roughly?
                        const input = e.target.previousSibling;
                        if(input) {
                            const val = parseInt(input.value);
                             if (val >= 1 && val <= totalPages) pageSet(val);
                        }
                    }}
                >Go &gt;</span>
             </div>

            {/* Showing count */}
            <div>
                 Showing {start} - {end} of {totalDocuments}
            </div>
        </div>
      </div>
    );
  }, [page, pagination]);
}
