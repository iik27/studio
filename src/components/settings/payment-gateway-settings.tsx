'use client';

import { useData } from "@/context/data-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { Switch } from "../ui/switch";
import { Button } from "../ui/button";
import { useToast } from "@/hooks/use-toast";
import { PaymentGatewaySettings as PaymentGatewaySettingsType } from "@/lib/types";
import { KeyRound, Server } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";

export default function PaymentGatewaySettings() {
    const { appSettings, setAppSettings } = useData();
    const { paymentGateway } = appSettings;
    const { toast } = useToast();

    const handleGatewayChange = <K extends keyof PaymentGatewaySettingsType>(key: K, value: PaymentGatewaySettingsType[K]) => {
        setAppSettings(prev => ({
            ...prev,
            paymentGateway: {
                ...prev.paymentGateway,
                [key]: value
            }
        }));
    };

    const handleSave = () => {
        toast({
            title: "Pengaturan Disimpan",
            description: "Pengaturan payment gateway telah berhasil disimpan.",
        });
    };

    return (
        <div className="grid grid-cols-1 gap-6">
            <Card>
                <CardHeader className="flex flex-row items-start justify-between">
                    <div className="flex items-center gap-3">
                        <KeyRound className="w-6 h-6" />
                        <div>
                            <CardTitle>Integrasi Payment Gateway</CardTitle>
                            <CardDescription>Hubungkan dengan penyedia layanan pembayaran untuk menerima pembayaran digital.</CardDescription>
                        </div>
                    </div>
                    <Switch
                        checked={paymentGateway.isActive}
                        onCheckedChange={(c) => handleGatewayChange('isActive', c)}
                    />
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-2">
                        <Label htmlFor="provider">Penyedia Layanan</Label>
                        <Select
                            value={paymentGateway.provider}
                            onValueChange={(p) => handleGatewayChange('provider', p as PaymentGatewaySettingsType['provider'])}
                        >
                            <SelectTrigger id="provider">
                                <SelectValue placeholder="Pilih penyedia layanan..." />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="midtrans">Midtrans</SelectItem>
                                <SelectItem value="xendit">Xendit</SelectItem>
                                <SelectItem value="stripe">Stripe</SelectItem>
                            </SelectContent>
                        </Select>
                         <p className="text-xs text-muted-foreground">Pilih payment gateway yang Anda gunakan.</p>
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="public-key">Public Key / Client Key</Label>
                        <Input
                            id="public-key"
                            placeholder="Masukkan Public Key atau Client Key Anda"
                            value={paymentGateway.publicKey}
                            onChange={(e) => handleGatewayChange('publicKey', e.target.value)}
                        />
                         <p className="text-xs text-muted-foreground">Kunci ini akan digunakan di sisi klien untuk memulai transaksi.</p>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="secret-key">Secret Key / Server Key</Label>
                        <Input
                            id="secret-key"
                            placeholder="Masukkan Secret Key atau Server Key Anda"
                            value={paymentGateway.secretKey}
                            onChange={(e) => handleGatewayChange('secretKey', e.target.value)}
                            type="password"
                        />
                         <p className="text-xs text-muted-foreground">Kunci ini digunakan di sisi server untuk keamanan. Jaga kerahasiaannya.</p>
                    </div>
                </CardContent>
            </Card>
             <div className="flex justify-end">
                <Button onClick={handleSave}>Simpan Perubahan</Button>
            </div>
        </div>
    )
}
