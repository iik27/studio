
'use client';

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
  } from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar"
import { LogOut, User as UserIcon, Calendar, Power } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export default function AppHeader({ children }: { children?: React.ReactNode }) {
  // Mock user data. In a real app, this would come from an auth context.
  const user = { name: "Admin", email: "admin@kasirin.com" };
  const [date, setDate] = useState('');
  const pathname = usePathname();

  useEffect(() => {
    setDate(new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }));
  }, []);


  return (
    <>
        <div className="flex w-full items-center justify-end gap-4">
            <div className="flex-1" />
            {children}
            {pathname === '/pos' && (
                <div className="hidden md:flex items-center gap-4">
                    <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                        <Calendar className="h-4 w-4" />
                        <span>{date}</span>
                    </div>
                    <Button variant="outline" size="sm">
                        <Power className="mr-2 h-4 w-4" />
                        Tutup Shift
                    </Button>
                </div>
            )}
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                     <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                        <Avatar className="h-9 w-9">
                            <AvatarImage src={`https://avatar.vercel.sh/${user.email}.png`} alt={user.name} />
                            <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                    <DropdownMenuLabel className="font-normal">
                        <div className="flex flex-col space-y-1">
                            <p className="text-sm font-medium leading-none">{user.name}</p>
                            <p className="text-xs leading-none text-muted-foreground">
                                {user.email}
                            </p>
                        </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem>
                        <UserIcon className="mr-2 h-4 w-4" />
                        <span>Profil</span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <Link href="/">
                        <DropdownMenuItem>
                            <LogOut className="mr-2 h-4 w-4" />
                            <span>Keluar</span>
                        </DropdownMenuItem>
                    </Link>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    </>
  )
}
