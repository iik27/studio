

'use client';

import { useData } from "@/context/data-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { Switch } from "../ui/switch";
import ReceiptPreview from "./receipt-preview";
import { Button } from "../ui/button";
import { useToast } from "@/hooks/use-toast";

export default function ReceiptSettings() {
    const { appSettings, setAppSettings } = useData();
    const { receipt } = appSettings;
    const { toast } = useToast();

    const handleReceiptChange = <K extends keyof typeof receipt>(key: K, value: (typeof receipt)[K]) => {
        setAppSettings(prev => ({
            ...prev,
            receipt: {
                ...prev.receipt,
                [key]: value
            }
        }));
    };

    const handleSave = () => {
        toast({
            title: "Pengaturan Disimpan",
            description: "Perubahan pengaturan struk telah berhasil disimpan.",
        });
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            <div className="lg:col-span-2 space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Kustomisasi Struk</CardTitle>
                        <CardDescription>Atur informasi yang akan ditampilkan pada struk pelanggan.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-8">
                        <div className="space-y-6 rounded-lg border p-4">
                            <div className="space-y-2">
                                <Label htmlFor="storeName">Nama Toko</Label>
                                <Input 
                                    id="storeName"
                                    placeholder="Nama Toko Anda"
                                    value={receipt.storeName}
                                    onChange={(e) => handleReceiptChange('storeName', e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="storeAddress">Alamat Toko</Label>
                                <Textarea 
                                    id="storeAddress"
                                    placeholder="Alamat lengkap toko Anda"
                                    value={receipt.storeAddress}
                                    onChange={(e) => handleReceiptChange('storeAddress', e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="logoUrl">URL Logo</Label>
                                <Input 
                                    id="logoUrl"
                                    placeholder="https://example.com/logo.png"
                                    value={receipt.logoUrl}
                                    onChange={(e) => handleReceiptChange('logoUrl', e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="space-y-6 rounded-lg border p-4">
                            <div className="space-y-2">
                                <Label htmlFor="headerText">Teks Header</Label>
                                <Textarea 
                                    id="headerText"
                                    placeholder="cth. Terima kasih atas kunjungan Anda!"
                                    value={receipt.headerText}
                                    onChange={(e) => handleReceiptChange('headerText', e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="footerText">Teks Footer</Label>
                                <Textarea 
                                    id="footerText"
                                    placeholder="cth. Silakan datang kembali!"
                                    value={receipt.footerText}
                                    onChange={(e) => handleReceiptChange('footerText', e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="space-y-4 rounded-lg border p-4">
                            <h3 className="font-medium leading-none">Elemen Struk</h3>
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="showLogo" className="font-normal">Tampilkan Logo Toko</Label>
                                    <Switch 
                                        id="showLogo"
                                        checked={receipt.showLogo}
                                        onCheckedChange={(c) => handleReceiptChange('showLogo', c)}
                                    />
                                </div>
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="showStoreAddress" className="font-normal">Tampilkan Alamat Toko</Label>
                                    <Switch 
                                        id="showStoreAddress"
                                        checked={receipt.showStoreAddress}
                                        onCheckedChange={(c) => handleReceiptChange('showStoreAddress', c)}
                                    />
                                </div>
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="showCashierName" className="font-normal">Tampilkan Nama Kasir</Label>
                                    <Switch 
                                        id="showCashierName"
                                        checked={receipt.showCashierName}
                                        onCheckedChange={(c) => handleReceiptChange('showCashierName', c)}
                                    />
                                </div>
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="showTimestamp" className="font-normal">Tampilkan Tanggal & Waktu</Label>
                                    <Switch 
                                        id="showTimestamp"
                                        checked={receipt.showTimestamp}
                                        onCheckedChange={(c) => handleReceiptChange('showTimestamp', c)}
                                    />
                                </div>
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="showPaymentMethod" className="font-normal">Tampilkan Metode Pembayaran</Label>
                                    <Switch 
                                        id="showPaymentMethod"
                                        checked={receipt.showPaymentMethod}
                                        onCheckedChange={(c) => handleReceiptChange('showPaymentMethod', c)}
                                    />
                                </div>
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="showQueueNumber" className="font-normal">Tampilkan Nomor Antrian</Label>
                                    <Switch 
                                        id="showQueueNumber"
                                        checked={receipt.showQueueNumber}
                                        onCheckedChange={(c) => handleReceiptChange('showQueueNumber', c)}
                                    />
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <div className="flex justify-end">
                    <Button onClick={handleSave}>Simpan Perubahan</Button>
                </div>
            </div>
            <div className="lg:col-span-1 space-y-4 sticky top-20">
                <Label className="text-center block text-muted-foreground">Preview Struk</Label>
                <ReceiptPreview />
            </div>
        </div>
    )
}
