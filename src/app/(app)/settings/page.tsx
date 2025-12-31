
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { useData } from "@/context/data-context";
import { Coins, CreditCard, Percent, Printer, Wallet, Receipt, Webhook, KeyRound, Users, Scan } from "lucide-react";
import ReceiptSettings from "@/components/settings/receipt-settings";
import IntegrationSettings from "@/components/settings/integration-settings";
import PaymentGatewaySettings from "@/components/settings/payment-gateway-settings";
import StaffSettings from "@/components/settings/staff-settings";
import { PaymentMethodStatus } from "@/lib/types";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function SettingsPage() {
  const { appSettings, setAppSettings } = useData();
  const { toast } = useToast();
  const [isTaxAlertOpen, setIsTaxAlertOpen] = useState(false);
  const [pendingTaxStatus, setPendingTaxStatus] = useState<boolean | null>(null);


  const handleSave = () => {
    toast({
        title: "Pengaturan Disimpan",
        description: "Perubahan Anda telah berhasil disimpan.",
    });
  };

  const handlePaymentMethodChange = (method: keyof PaymentMethodStatus, checked: boolean) => {
    setAppSettings(prev => ({
        ...prev,
        paymentMethods: {
            ...prev.paymentMethods,
            [method]: checked
        }
    }))
  }

  const handleTaxSwitchChange = (checked: boolean) => {
    setPendingTaxStatus(checked);
    setIsTaxAlertOpen(true);
  };

  const handleConfirmTaxChange = () => {
    if (pendingTaxStatus === null) return;
    setAppSettings(prev => ({ ...prev, isTaxEnabled: pendingTaxStatus }));
    toast({
      title: "Pengaturan Pajak Diperbarui",
      description: `Pajak telah ${pendingTaxStatus ? 'diaktifkan' : 'dinonaktifkan'}.`,
    });
    setIsTaxAlertOpen(false);
    setPendingTaxStatus(null);
  };


  return (
    <>
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Pengaturan</h1>
      <Tabs defaultValue="payments" className="w-full">
        <TabsList className="h-auto flex-wrap justify-start">
          <TabsTrigger value="payments">
            <Percent className="mr-2 h-4 w-4" />
            Pembayaran & Pajak
          </TabsTrigger>
          <TabsTrigger value="gateways">
            <KeyRound className="mr-2 h-4 w-4" />
            Payment Gateway
            </TabsTrigger>
          <TabsTrigger value="receipt">
             <Receipt className="mr-2 h-4 w-4" />
            Struk
            </TabsTrigger>
          <TabsTrigger value="devices">
            <Printer className="mr-2 h-4 w-4" />
            Perangkat</TabsTrigger>
          <TabsTrigger value="integrations">
            <Webhook className="mr-2 h-4 w-4" />
            Integrasi
          </TabsTrigger>
          <TabsTrigger value="staff">
            <Users className="mr-2 h-4 w-4" />
            Manajemen Staf
          </TabsTrigger>
        </TabsList>
        <TabsContent value="payments" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                    <CardTitle>Metode Pembayaran</CardTitle>
                    <CardDescription>
                        Aktifkan atau nonaktifkan metode pembayaran yang tersedia saat checkout.
                    </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                    <div className="flex items-center justify-between rounded-lg border p-4">
                        <div className="flex items-center space-x-3">
                        <Coins className="h-5 w-5 text-muted-foreground"/>
                        <Label htmlFor="cash-payment" className="font-medium">Tunai</Label>
                        </div>
                        <Switch id="cash-payment" checked={appSettings.paymentMethods.cash} onCheckedChange={(c) => handlePaymentMethodChange('cash', c)} />
                    </div>
                    <div className="flex items-center justify-between rounded-lg border p-4">
                        <div className="flex items-center space-x-3">
                        <CreditCard className="h-5 w-5 text-muted-foreground"/>
                        <Label htmlFor="card-payment" className="font-medium">Kartu Kredit</Label>
                        </div>
                        <Switch id="card-payment" checked={appSettings.paymentMethods.creditCard} onCheckedChange={(c) => handlePaymentMethodChange('creditCard', c)} />
                    </div>
                    <div className="flex items-center justify-between rounded-lg border p-4">
                        <div className="flex items-center space-x-3">
                        <Wallet className="h-5 w-5 text-muted-foreground"/>
                        <Label htmlFor="ewallet-payment" className="font-medium">E-Wallet</Label>
                        </div>
                        <Switch id="ewallet-payment" checked={appSettings.paymentMethods.ewallet} onCheckedChange={(c) => handlePaymentMethodChange('ewallet', c)} />
                    </div>
                     <div className="flex items-center justify-between rounded-lg border p-4">
                        <div className="flex items-center space-x-3">
                        <Scan className="h-5 w-5 text-muted-foreground"/>
                        <Label htmlFor="qris-payment" className="font-medium">QRIS</Label>
                        </div>
                        <Switch id="qris-payment" checked={appSettings.paymentMethods.qris} onCheckedChange={(c) => handlePaymentMethodChange('qris', c)} />
                    </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Pajak</CardTitle>
                        <CardDescription>Kelola pengaturan pajak untuk penjualan.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center justify-between rounded-lg border p-4">
                            <div className="flex items-center space-x-3">
                                <Percent className="h-5 w-5 text-muted-foreground"/>
                                <Label htmlFor="tax-enabled" className="font-medium">Aktifkan PPN (11%)</Label>
                            </div>
                            <Switch 
                                id="tax-enabled" 
                                checked={appSettings.isTaxEnabled}
                                onCheckedChange={handleTaxSwitchChange}
                            />
                        </div>
                    </CardContent>
                </Card>
            </div>
        </TabsContent>
        <TabsContent value="gateways" className="mt-6">
            <PaymentGatewaySettings />
        </TabsContent>
        <TabsContent value="receipt" className="mt-6">
            <ReceiptSettings />
        </TabsContent>
        <TabsContent value="devices" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Perangkat Keras</CardTitle>
              <CardDescription>
                Konfigurasi printer dan perangkat keras terhubung lainnya.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="rounded-lg border p-4 space-y-4">
                    <div className="flex items-center gap-3">
                        <Printer className="h-5 w-5 text-muted-foreground" />
                        <h3 className="font-medium">Printer Struk</h3>
                    </div>
                    
                    <div className="flex items-center justify-between">
                        <Label htmlFor="auto-print">Cetak struk secara otomatis</Label>
                        <Switch 
                            id="auto-print" 
                            checked={appSettings.autoPrintReceipt}
                            onCheckedChange={(checked) => setAppSettings(prev => ({ ...prev, autoPrintReceipt: checked }))}
                        />
                    </div>

                    <RadioGroup defaultValue="thermal" className="pt-2">
                        <Label className="text-muted-foreground text-sm">Tipe Printer</Label>
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="thermal" id="thermal-printer" />
                            <Label htmlFor="thermal-printer">Printer Thermal</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="standard" id="standard-printer" />
                            <Label htmlFor="standard-printer">Printer Standar</Label>
                        </div>
                    </RadioGroup>
                </div>

                <div className="rounded-lg border p-4 space-y-4">
                    <h3 className="font-medium">Pengaturan Bluetooth</h3>
                     <Button variant="outline">Pindai Perangkat Bluetooth</Button>
                </div>
                <div className="flex justify-end pt-4">
                    <Button onClick={handleSave}>Simpan Perubahan</Button>
                </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="integrations" className="mt-6">
          <IntegrationSettings />
        </TabsContent>
         <TabsContent value="staff" className="mt-6">
          <StaffSettings />
        </TabsContent>
      </Tabs>
    </div>
    <AlertDialog open={isTaxAlertOpen} onOpenChange={setIsTaxAlertOpen}>
        <AlertDialogContent>
            <AlertDialogHeader>
                <AlertDialogTitle>Konfirmasi Perubahan Pajak</AlertDialogTitle>
                <AlertDialogDescription>
                    Mengubah pengaturan pajak di tengah shift yang sedang berjalan dapat menyebabkan perbedaan data pada laporan penjualan akhir Anda. Apakah Anda yakin ingin melanjutkan?
                </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
                <AlertDialogCancel onClick={() => setPendingTaxStatus(null)}>Batal</AlertDialogCancel>
                <AlertDialogAction onClick={handleConfirmTaxChange}>
                    Lanjutkan
                </AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
    </>
  );
}

    