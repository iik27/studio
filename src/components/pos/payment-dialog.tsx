"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Coins, CreditCard, Wallet, Printer } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface PaymentDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  totalAmount: number;
  onConfirmPayment: (paymentMethod: string) => void;
}

const paymentMethods = [
  { id: 'cash', label: 'Cash', icon: Coins },
  { id: 'credit', label: 'Credit Card', icon: CreditCard },
  { id: 'ewallet', label: 'E-Wallet', icon: Wallet },
]

export default function PaymentDialog({
  isOpen,
  onOpenChange,
  totalAmount,
  onConfirmPayment,
}: PaymentDialogProps) {

  const { toast } = useToast();
  
  const handleConfirm = () => {
    // In a real app, you would have state for selected payment method
    const selectedPaymentMethod = "Credit Card"; 
    onConfirmPayment(selectedPaymentMethod);
    toast({
      title: "Payment Successful",
      description: (
        <div className="flex items-center gap-2">
            <Printer className="h-4 w-4" />
            <span>Receipt sent to printer.</span>
        </div>
      ),
    })
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Complete Payment</DialogTitle>
          <DialogDescription>Select a payment method to finalize the transaction.</DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <div className="flex items-baseline justify-center mb-6">
            <span className="text-2xl text-muted-foreground mr-1">Total:</span>
            <span className="text-5xl font-bold tracking-tight text-primary">${totalAmount.toFixed(2)}</span>
          </div>
          
          <RadioGroup defaultValue="credit" className="grid grid-cols-3 gap-4">
            {paymentMethods.map(method => (
                <div key={method.id}>
                    <RadioGroupItem value={method.id} id={method.id} className="peer sr-only" />
                    <Label
                        htmlFor={method.id}
                        className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                    >
                        <method.icon className="mb-3 h-6 w-6" />
                        {method.label}
                    </Label>
                </div>
            ))}
          </RadioGroup>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleConfirm}>Confirm Payment</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
