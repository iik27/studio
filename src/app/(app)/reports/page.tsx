'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText } from "lucide-react";

export default function ReportsPage() {
  return (
    <div className="flex items-center justify-center h-full">
        <div className="text-center space-y-4">
            <div className="inline-block p-4 bg-muted rounded-full">
                <FileText className="w-10 h-10 text-muted-foreground" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight">Fitur Laporan akan Segera Hadir</h1>
            <p className="text-muted-foreground max-w-md mx-auto">
                Kami sedang bekerja keras untuk memberikan Anda analisis dan laporan mendalam. Pantau terus untuk pembaruan berikutnya!
            </p>
        </div>
    </div>
  );
}
