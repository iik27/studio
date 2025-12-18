import { Sidebar, SidebarHeader, SidebarContent, SidebarFooter, SidebarTrigger } from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button";
import { Package } from "lucide-react"
import NavMenu from "./nav-menu";

interface AppSidebarProps {
    userRole: 'admin' | 'cashier';
}

export default function AppSidebar({ userRole }: AppSidebarProps) {
  return (
    <Sidebar>
        <SidebarHeader>
            <div className="w-full justify-start gap-2 text-white h-auto p-2 flex items-center">
                <Package className="w-8 h-8 text-sidebar-primary shrink-0" />
                <h1 className="text-2xl font-bold tracking-tight font-headline truncate group-data-[collapsible=icon]:hidden">
                    Kasirin
                </h1>
                <SidebarTrigger className="ml-auto group-data-[collapsible=icon]:hidden" />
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
