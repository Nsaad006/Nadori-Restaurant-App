import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Table } from '@shared/schema';
import { RefreshCw } from 'lucide-react';


interface TableDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Partial<Table>) => void;
  table?: Table | null;
}

export function TableDialog({ isOpen, onClose, onSubmit, table }: TableDialogProps) {
  const [formData, setFormData] = useState({
    number: '',
    seats: '',
  });
  const [qrCode, setQrCode] = useState<string | null>(null);

  useEffect(() => {
    if (table) {
      setFormData({
        number: table.number.toString(),
        seats: table.seats.toString(),
      });
      fetchQRCode(table.id);
    } else {
      setFormData({ number: '', seats: '' });
      setQrCode(null);
    }
  }, [table]);

  const fetchQRCode = async (tableId: number) => {
    try {
      const response = await fetch(`/api/tables/${tableId}/qr`);
      if (response.ok) {
        const data = await response.json();
        setQrCode(data.qrCode);
      }
    } catch (error) {
      console.error('Error fetching QR code:', error);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      number: parseInt(formData.number),
      seats: parseInt(formData.seats),
    });
  };

  const handleRegenerateQR = async () => {
    if (table) {
      await fetchQRCode(table.id);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{table ? 'Edit Table' : 'Add New Table'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="number" className="text-right">
                Table Number
              </Label>
              <Input
                id="number"
                type="number"
                value={formData.number}
                onChange={(e) => setFormData({ ...formData, number: e.target.value })}
                className="col-span-3"
                required
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="seats" className="text-right">
                Seats
              </Label>
              <Input
                id="seats"
                type="number"
                value={formData.seats}
                onChange={(e) => setFormData({ ...formData, seats: e.target.value })}
                className="col-span-3"
                required
              />
            </div>
            {table && (
              <div className="mt-4">
                <div className="flex items-center justify-between mb-2">
                  <Label>QR Code</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleRegenerateQR}
                    className="flex items-center gap-2"
                  >
                    <RefreshCw className="h-4 w-4" />
                    Regenerate
                  </Button>
                </div>
                {qrCode ? (
                  <div className="flex flex-col items-center gap-2 p-4 border rounded-lg">
                    <img src={qrCode} alt={`QR Code for Table ${table.number}`} className="w-48 h-48" />
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        const link = document.createElement('a');
                        link.href = qrCode;
                        link.download = `table-${table.number}-qr.png`;
                        link.click();
                      }}
                    >
                      Download QR Code
                    </Button>
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-48 border rounded-lg">
                    Loading QR code...
                  </div>
                )}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">{table ? 'Save Changes' : 'Add Table'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
