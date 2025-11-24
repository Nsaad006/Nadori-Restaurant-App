import { QrCode } from 'lucide-react';

export function NoTableBanner() {
  return (
    <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-4">
      <div className="flex items-center">
        <QrCode className="h-5 w-5 text-yellow-400 mr-2" />
        <p className="text-sm text-yellow-700">
          Scan your table's QR code to start ordering!
        </p>
      </div>
    </div>
  );
}
