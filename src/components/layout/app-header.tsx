
'use client';

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuGroup,
    DropdownMenuTrigger,
  } from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar"
import { LogOut, User as UserIcon, Calendar, Power, RefreshCw, Loader2 } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { useData } from "@/context/data-context";

interface User {
  name: string;
  email: string;
  avatar: string;
}

export default function AppHeader({ children }: { children?: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [date, setDate] = useState('');
  const pathname = usePathname();
  const router = useRouter();
  const { toast } = useToast();
  const { syncData } = useData();
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    // This runs on the client-side
    const storedName = localStorage.getItem('userName');
    const storedEmail = localStorage.getItem('userEmail');
    const storedAvatar = localStorage.getItem('userAvatar');
    if (storedName && storedEmail && storedAvatar) {
      setUser({ name: storedName, email: storedEmail, avatar: storedAvatar });
    }
    setDate(new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }));
  }, []);
  
  const handleLogout = () => {
    // Clear user session from localStorage
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userAvatar');

    // Redirect to the login page
    router.push('/');
  };

  const handleSyncData = () => {
    setIsSyncing(true);
    // Simulate API call
    setTimeout(() => {
        syncData();
        toast({
            title: "Sinkronisasi Berhasil",
            description: "Data produk dan voucher telah diperbarui.",
        });
        setIsSyncing(false);
    }, 1000);
  };

  return (
    <>
        <div className="flex w-full items-center justify-end gap-4">
            <div className="flex-1">
              {pathname === '/pos' && (
                  <div className="hidden md:flex items-center gap-2 text-sm font-medium text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      <span>{date}</span>
                  </div>
              )}
            </div>
            {children}
            
            <div className="hidden md:flex items-center gap-2">
                <Button variant="outline" className='shrink-0 h-9' onClick={handleSyncData} disabled={isSyncing}>
                    {isSyncing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />}
                    Sinkronisasi
                </Button>
                <Button variant="outline" className='shrink-0 h-9' onClick={() => toast({ title: 'Fitur Segera Hadir', description: 'Logika buka/tutup shift sedang dalam pengembangan.'})}>
                    <Power className="mr-2 h-4 w-4" />
                    Shift
                </Button>
            </div>

            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                     <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                        <Avatar className="h-9 w-9">
                            {user && <AvatarImage src={user.avatar} alt={user.name} />}
                            <AvatarFallback>{user ? user.name.charAt(0) : 'U'}</AvatarFallback>
                        </Avatar>
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                   {user && (
                     <DropdownMenuLabel className="font-normal">
                        <div className="flex flex-col space-y-1">
                            <p className="text-sm font-medium leading-none">{user.name}</p>
                            <p className="text-xs leading-none text-muted-foreground">
                                {user.email}
                            </p>
                        </div>
                    </DropdownMenuLabel>
                   )}
                    <DropdownMenuSeparator />
                    <DropdownMenuGroup>
                      <DropdownMenuItem asChild>
                        <Link href="/profile">
                            <UserIcon className="mr-2 h-4 w-4" />
                            <span>Profil</span>
                        </Link>
                      </DropdownMenuItem>
                    </DropdownMenuGroup>
                    
                    <div className="md:hidden">
                      <DropdownMenuSeparator />
                      <DropdownMenuGroup>
                          <DropdownMenuItem onClick={handleSyncData} disabled={isSyncing}>
                            {isSyncing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />}
                            <span>Sinkronisasi Data</span>
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => toast({ title: 'Fitur Segera Hadir' })}>
                            <Power className="mr-2 h-4 w-4" />
                            <span>Manajemen Shift</span>
                          </DropdownMenuItem>
                      </DropdownMenuGroup>
                    </div>

                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout}>
                        <LogOut className="mr-2 h-4 w-4" />
                        <span>Keluar</span>
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    </>
  )
}
