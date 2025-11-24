import { createContext, useContext, useState, useEffect } from 'react';

interface TableContextType {
  tableId: number | null;
  setTableId: (id: number | null) => void;
}

const TableContext = createContext<TableContextType | undefined>(undefined);

export function TableProvider({ children }: { children: React.ReactNode }) {
  const [tableId, setTableId] = useState<number | null>(() => {
    const stored = localStorage.getItem('currentTable');
    return stored ? parseInt(stored, 10) : null;
  });

  useEffect(() => {
    if (tableId) {
      localStorage.setItem('currentTable', tableId.toString());
    } else {
      localStorage.removeItem('currentTable');
    }
  }, [tableId]);

  return (
    <TableContext.Provider value={{ tableId, setTableId }}>
      {children}
    </TableContext.Provider>
  );
}

export function useTable() {
  const context = useContext(TableContext);
  if (context === undefined) {
    throw new Error('useTable must be used within a TableProvider');
  }
  return context;
}
