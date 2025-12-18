"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Coins, CreditCard, Printer, Wallet } from "lucide-react";

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
      <Tabs defaultValue="payments" className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="payments">Payments</TabsTrigger>
          <TabsTrigger value="devices">Devices</TabsTrigger>
        </TabsList>
        <TabsContent value="payments">
          <Card>
            <CardHeader>
              <CardTitle>Payment Methods</CardTitle>
              <CardDescription>
                Enable or disable payment methods available at checkout.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="flex items-center space-x-3">
                  <Coins className="h-5 w-5 text-muted-foreground"/>
                  <Label htmlFor="cash-payment" className="font-medium">Cash</Label>
                </div>
                <Switch id="cash-payment" defaultChecked />
              </div>
              <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="flex items-center space-x-3">
                  <CreditCard className="h-5 w-5 text-muted-foreground"/>
                  <Label htmlFor="card-payment" className="font-medium">Credit Card</Label>
                </div>
                <Switch id="card-payment" defaultChecked />
              </div>
              <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="flex items-center space-x-3">
                  <Wallet className="h-5 w-5 text-muted-foreground"/>
                  <Label htmlFor="ewallet-payment" className="font-medium">E-Wallet</Label>
                </div>
                <Switch id="ewallet-payment" defaultChecked />
              </div>
              <div className="flex justify-end pt-4">
                <Button>Save Changes</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="devices">
          <Card>
            <CardHeader>
              <CardTitle>Peripheral Devices</CardTitle>
              <CardDescription>
                Configure printers and other connected hardware.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="rounded-lg border p-4 space-y-4">
                    <div className="flex items-center gap-3">
                        <Printer className="h-5 w-5 text-muted-foreground" />
                        <h3 className="font-medium">Receipt Printer</h3>
                    </div>
                    
                    <div className="flex items-center justify-between">
                        <Label htmlFor="auto-print">Automatically print receipt</Label>
                        <Switch id="auto-print" defaultChecked />
                    </div>

                    <RadioGroup defaultValue="thermal" className="pt-2">
                        <Label className="text-muted-foreground text-sm">Printer Type</Label>
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="thermal" id="thermal-printer" />
                            <Label htmlFor="thermal-printer">Thermal Printer</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="standard" id="standard-printer" />
                            <Label htmlFor="standard-printer">Standard Printer</Label>
                        </div>
                    </RadioGroup>
                </div>

                <div className="rounded-lg border p-4 space-y-4">
                    <h3 className="font-medium">Bluetooth Settings</h3>
                     <Button variant="outline">Scan for Bluetooth Devices</Button>
                </div>
                <div className="flex justify-end pt-4">
                    <Button>Save Changes</Button>
                </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
