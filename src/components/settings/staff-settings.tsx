
'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useData } from "@/context/data-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Badge } from "../ui/badge";
import { MoreHorizontal, PlusCircle, Trash2, Pencil, KeyRound } from "lucide-react";
import { Button } from "../ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "../ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import AddUserDialog from "./add-user-dialog";
import { User } from "@/lib/types";
import EditUserDialog from "./edit-user-dialog";
import { Input } from "../ui/input";
import { Label } from "../ui/label";

export default function StaffSettings() {
    const { users, addUser, updateUser, appSettings, setAppSettings } = useData();
    const { toast } = useToast();
    const [isAddUserOpen, setIsAddUserOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);

    const handleDeleteUser = (userName: string) => {
        toast({
            variant: "destructive",
            title: "Fitur Dalam Pengembangan",
            description: `Menghapus pengguna (${userName}) akan segera tersedia setelah terhubung ke database.`
        });
    };

    const handlePinChange = (pin: string) => {
        // Only allow numeric input and limit to 6 digits
        const numericPin = pin.replace(/[^0-9]/g, '').slice(0, 6);
        setAppSettings(prev => ({
            ...prev,
            refundPin: numericPin
        }));
    };
    
    const handleSavePin = () => {
        if (!appSettings.refundPin || appSettings.refundPin.length < 4) {
             toast({
                variant: "destructive",
                title: "PIN Tidak Valid",
                description: "PIN harus terdiri dari 4-6 digit angka.",
            });
            return;
        }
        toast({
            title: "PIN Disimpan",
            description: "PIN persetujuan refund telah berhasil diperbarui."
        })
    }

    return (
        <>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>Manajemen Staf</CardTitle>
                                <CardDescription>Tambah, hapus, atau ubah peran pengguna di sini.</CardDescription>
                            </div>
                            <Button onClick={() => setIsAddUserOpen(true)}>
                                <PlusCircle className="mr-2 h-4 w-4" />
                                Tambah Pengguna
                            </Button>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Pengguna</TableHead>
                                        <TableHead>Peran</TableHead>
                                        <TableHead className="text-right">Aksi</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {users.map((user) => (
                                        <TableRow key={user.id}>
                                            <TableCell>
                                                <div className="flex items-center gap-3">
                                                    <Avatar>
                                                        <AvatarImage src={user.avatar} alt={user.name} />
                                                        <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                                                    </Avatar>
                                                    <div>
                                                        <p className="font-medium">{user.name}</p>
                                                        <p className="text-sm text-muted-foreground">{user.email}</p>
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant={user.role === 'admin' ? 'default' : 'secondary'}>
                                                    {user.role}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" className="h-8 w-8 p-0">
                                                            <span className="sr-only">Buka menu</span>
                                                            <MoreHorizontal className="h-4 w-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuLabel>Aksi</DropdownMenuLabel>
                                                        <DropdownMenuItem onClick={() => setEditingUser(user)}>
                                                            <Pencil className="mr-2 h-4 w-4" />
                                                            Ubah
                                                        </DropdownMenuItem>
                                                        <DropdownMenuSeparator />
                                                        <DropdownMenuItem
                                                            onClick={() => handleDeleteUser(user.name)}
                                                            className="text-destructive focus:bg-destructive/10 focus:text-destructive"
                                                        >
                                                            <Trash2 className="mr-2 h-4 w-4" />
                                                            Hapus
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </div>
                <div className="lg:col-span-1">
                    <Card>
                         <CardHeader>
                            <CardTitle>Keamanan</CardTitle>
                            <CardDescription>Kelola pengaturan keamanan untuk tindakan sensitif.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="space-y-3">
                                <Label htmlFor="refund-pin">PIN Persetujuan Refund</Label>
                                 <div className="flex items-center gap-2">
                                     <KeyRound className="h-5 w-5 text-muted-foreground" />
                                    <Input 
                                        id="refund-pin"
                                        type="password"
                                        placeholder="4-6 digit PIN"
                                        value={appSettings.refundPin || ''}
                                        onChange={(e) => handlePinChange(e.target.value)}
                                        maxLength={6}
                                    />
                                 </div>
                                <p className="text-xs text-muted-foreground">PIN ini akan diminta saat kasir melakukan pembatalan/refund transaksi.</p>
                            </div>
                            <Button onClick={handleSavePin} className="w-full">Simpan PIN</Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
            <AddUserDialog
                isOpen={isAddUserOpen}
                onOpenChange={setIsAddUserOpen}
                onUserAdded={(newUser) => {
                    addUser(newUser);
                    toast({
                        title: "Pengguna Ditambahkan",
                        description: `${newUser.name} telah ditambahkan sebagai ${newUser.role}.`
                    });
                    setIsAddUserOpen(false);
                }}
            />
            {editingUser && (
                <EditUserDialog
                    isOpen={!!editingUser}
                    onOpenChange={() => setEditingUser(null)}
                    user={editingUser}
                    onUserUpdated={(updatedUser) => {
                        updateUser(editingUser.id, updatedUser);
                        toast({
                            title: "Pengguna Diperbarui",
                            description: `Data untuk ${updatedUser.name} telah diperbarui.`
                        });
                        setEditingUser(null);
                    }}
                />
            )}
        </>
    )
}
