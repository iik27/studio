import { Sidebar, SidebarHeader, SidebarContent, SidebarFooter } from "@/components/ui/sidebar"
import { Package } from "lucide-react"
import NavMenu from "./nav-menu";

interface AppSidebarProps {
    userRole: 'admin' | 'cashier';
}

export default function AppSidebar({ userRole }: AppSidebarProps) {
  return (
    <Sidebar>
        <SidebarHeader>
            <div className="flex items-center gap-2">
                <Package className="w-8 h-8 text-sidebar-primary" />
                <h1 className="text-2xl font-bold text-white tracking-tight font-headline">
                    Kasirin
                </h1>
            </div>
        </SidebarHeader>
        <SidebarContent>
            <NavMenu userRole={userRole} />
        </SidebarContent>
        <SidebarFooter>
            {/* Can add footer content here */}
        </SidebarFooter>
    </Sidebar>
  );
}
