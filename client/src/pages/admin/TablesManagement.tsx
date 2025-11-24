import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Table } from '@shared/schema';
import { useToast } from '@/hooks/use-toast';
import { TableDialog } from '@/components/admin/TableDialog';
import {
  Table as UITable,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Plus, Edit, ToggleLeft } from 'lucide-react';

export function TablesManagement() {
  const [selectedTable, setSelectedTable] = useState<Table | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: tables, isLoading } = useQuery<Table[]>({
    queryKey: ['/api/tables'],
    queryFn: async () => {
      const response = await fetch('/api/tables');
      if (!response.ok) throw new Error('Failed to fetch tables');
      return response.json();
    },
  });

  const addTableMutation = useMutation({
    mutationFn: async (data: Partial<Table>) => {
      const response = await fetch('/api/tables', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to add table');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tables'] });
      setIsDialogOpen(false);
      toast({
        title: 'Table added',
        description: 'New table has been added successfully.',
      });
    },
    onError: () => {
      toast({
        title: 'Error',
        description: 'Failed to add table. Please try again.',
        variant: 'destructive',
      });
    },
  });

  const updateTableMutation = useMutation({
    mutationFn: async (data: Partial<Table> & { id: number }) => {
      const response = await fetch(`/api/tables/${data.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to update table');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tables'] });
      setIsDialogOpen(false);
      toast({
        title: 'Table updated',
        description: 'Table has been updated successfully.',
      });
    },
    onError: () => {
      toast({
        title: 'Error',
        description: 'Failed to update table. Please try again.',
        variant: 'destructive',
      });
    },
  });

  const handleAddTable = () => {
    setSelectedTable(null);
    setIsDialogOpen(true);
  };

  const handleEditTable = (table: Table) => {
    setSelectedTable(table);
    setIsDialogOpen(true);
  };

  const handleSubmit = (data: Partial<Table>) => {
    if (selectedTable) {
      updateTableMutation.mutate({ ...data, id: selectedTable.id });
    } else {
      addTableMutation.mutate(data);
    }
  };

  const handleToggleAvailability = async (table: Table) => {
    try {
      await fetch(`/api/tables/${table.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isAvailable: !table.isAvailable }),
      });
      queryClient.invalidateQueries({ queryKey: ['/api/tables'] });
      toast({
        title: 'Table updated',
        description: `Table ${table.number} is now ${!table.isAvailable ? 'available' : 'occupied'}.`,
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update table availability.',
        variant: 'destructive',
      });
    }
  };

  if (isLoading) {
    return <div>Loading tables...</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Tables Management</h2>
        <Button onClick={handleAddTable} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Add Table
        </Button>
      </div>

      <UITable>
        <TableHeader>
          <TableRow>
            <TableHead>Table Number</TableHead>
            <TableHead>Seats</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {tables?.map((table) => (
            <TableRow key={table.id}>
              <TableCell>#{table.number}</TableCell>
              <TableCell>{table.seats}</TableCell>
              <TableCell>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    table.isAvailable
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}
                >
                  {table.isAvailable ? 'Available' : 'Occupied'}
                </span>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleEditTable(table)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleToggleAvailability(table)}
                  >
                    <ToggleLeft className="h-4 w-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </UITable>

      <TableDialog
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        onSubmit={handleSubmit}
        table={selectedTable}
      />
    </div>
  );
}
