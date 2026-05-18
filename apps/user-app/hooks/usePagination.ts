import { useState } from "react";

export function usePagination({ defaultRowsPerPage = 10 } = {}) {
  const [page, pageSet] = useState(1);
  const [rowsPerPage, rowsPerPageSet] = useState(defaultRowsPerPage);

  return { page, pageSet, rowsPerPage, rowsPerPageSet };
}
