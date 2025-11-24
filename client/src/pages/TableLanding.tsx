import { useEffect } from 'react';
import { useLocation, useRoute, useRouter } from 'wouter';
import { useTable } from '../contexts/TableContext';
import { useQuery } from '@tanstack/react-query';

export function TableLanding() {
  const [, params] = useRoute<{ id: string }>('/table/:id');
  const [, navigate] = useLocation();
  const { setTableId } = useTable();
  const tableId = params?.id ? parseInt(params.id, 10) : null;

  // Verify if table exists
  const { data: table, isLoading, error } = useQuery({
    queryKey: ['table', tableId],
    queryFn: async () => {
      if (!tableId) return null;
      const response = await fetch(`/api/tables/${tableId}`);
      if (!response.ok) throw new Error('Table not found');
      return response.json();
    },
  });

  useEffect(() => {
    if (table && tableId) {
      setTableId(tableId);
      navigate('/menu');
    }
  }, [table, tableId, setTableId, navigate]);

  if (isLoading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <h1 className="text-2xl font-bold text-red-600">Invalid Table</h1>
        <p className="mt-2">This table does not exist.</p>
      </div>
    );
  }

  return null; // Will redirect if table is valid
}
