
'use client';

import { useData } from "@/context/data-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { Switch } from "../ui/switch";
import { Button } from "../ui/button";
import { useToast } from "@/hooks/use-toast";
import { IntegrationPlatform } from "@/lib/types";
import { Copy, Utensils, Grab, Globe } from "lucide-react";
import React from "react";

const platformDetails: { [key in IntegrationPlatform]: { name: string, icon: React.ElementType } } = {
    gofood: { name: "GoFood", icon: Utensils },
    grabfood: { name: "GrabFood", icon: Grab },
    web: { name: "Web / App Kustom", icon: Globe },
};

export default function IntegrationSettings() {
    const { appSettings, setAppSettings } = useData();
    const { integrations } = appSettings;
    const { toast } = useToast();

    const handleIntegrationChange = <K extends keyof (typeof integrations)[T], T extends IntegrationPlatform>(platform: T, key: K, value: (typeof integrations)[T][K]) => {
        setAppSettings(prev => ({
            ...prev,
            integrations: {
                ...prev.integrations,
                [platform]: {
                    ...prev.integrations[platform],
                    [key]: value
                }
            }
        }));
    };

    const handleCopyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        toast({
            title: "URL Disalin",
            description: "Webhook URL telah disalin ke clipboard.",
        });
    };

    const handleSave = () => {
        toast({
            title: "Pengaturan Disimpan",
            description: "Perubahan pengaturan integrasi telah berhasil disimpan.",
        });
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {(Object.keys(integrations) as IntegrationPlatform[]).map(platform => {
                const details = platformDetails[platform];
                const settings = integrations[platform];
                const Icon = details.icon;

                return (
                    <Card key={platform}>
                        <CardHeader className="flex flex-row items-start justify-between">
                            <div className="flex items-center gap-3">
                                <Icon className="w-6 h-6" />
                                <div>
                                    <CardTitle>{details.name}</CardTitle>
                                    <CardDescription>Kelola integrasi dengan {details.name}.</CardDescription>
                                </div>
                            </div>
                            <Switch
                                checked={settings.isActive}
                                onCheckedChange={(c) => handleIntegrationChange(platform, 'isActive', c)}
                            />
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="space-y-2">
                                <Label htmlFor={`webhook-url-${platform}`}>URL Webhook</Label>
                                <div className="flex gap-2">
                                    <Input id={`webhook-url-${platform}`} value={settings.webhookUrl} readOnly />
                                    <Button variant="outline" size="icon" onClick={() => handleCopyToClipboard(settings.webhookUrl)}>
                                        <Copy className="h-4 w-4" />
                                    </Button>
                                </div>
                                <p className="text-xs text-muted-foreground">Salin URL ini dan masukkan ke pengaturan di platform {details.name}.</p>
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor={`secret-key-${platform}`}>Secret Key</Label>
                                <Input 
                                    id={`secret-key-${platform}`} 
                                    placeholder="Masukkan secret key dari platform"
                                    value={settings.secretKey}
                                    onChange={(e) => handleIntegrationChange(platform, 'secretKey', e.target.value)}
                                />
                                <p className="text-xs text-muted-foreground">Digunakan untuk memverifikasi permintaan yang masuk.</p>
                            </div>
                        </CardContent>
                    </Card>
                );
            })}
            <div className="lg:col-span-3 flex justify-end">
                <Button onClick={handleSave}>Simpan Semua Perubahan</Button>
            </div>
        </div>
    )
}
