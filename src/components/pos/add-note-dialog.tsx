
'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { OrderItem } from '@/lib/types';
import { Label } from '../ui/label';

interface AddNoteDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  orderItem: OrderItem;
  onSave: (notes: string) => void;
}

export default function AddNoteDialog({
  isOpen,
  onOpenChange,
  orderItem,
  onSave,
}: AddNoteDialogProps) {
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (isOpen && orderItem) {
      setNotes(orderItem.notes || '');
    }
  }, [isOpen, orderItem]);

  const handleSave = () => {
    onSave(notes);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Tambah/Ubah Catatan</DialogTitle>
          <DialogDescription>
            Tambahkan catatan khusus untuk item: <span className="font-semibold">{orderItem.item.name}</span>
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-2">
            <Label htmlFor="item-notes">Catatan</Label>
            <Textarea 
                id="item-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="cth. Tanpa gula, es batu sedikit, dll."
                className="min-h-[100px]"
            />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Batal
          </Button>
          <Button onClick={handleSave}>Simpan Catatan</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
