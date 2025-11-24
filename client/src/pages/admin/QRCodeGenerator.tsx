import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Table } from '@shared/schema';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Download } from 'lucide-react';

export function QRCodeGenerator() {
  const { data: tables, isLoading } = useQuery<Table[]>({
    queryKey: ['tables'],
    queryFn: async () => {
      const response = await fetch('/api/tables');
      if (!response.ok) throw new Error('Failed to fetch tables');
      return response.json();
    },
  });

  const downloadQRCode = async (tableId: number) => {
    try {
      const response = await fetch(`/api/tables/${tableId}/qr`);
      if (!response.ok) throw new Error('Failed to generate QR code');
      const data = await response.json();
      
      // Create a temporary link to download the QR code
      const link = document.createElement('a');
      link.href = data.qrCode;
      link.download = `table-${tableId}-qr.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Error downloading QR code:', error);
    }
  };

  if (isLoading) {
    return <div>Loading tables...</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Table QR Codes</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {tables?.map((table) => (
          <Card key={table.id}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold">Table #{table.number}</h3>
                  <p className="text-sm text-gray-500">{table.seats} seats</p>
                </div>
                <Button
                  onClick={() => downloadQRCode(table.id)}
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-2"
                >
                  <Download className="h-4 w-4" />
                  Download QR
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
