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
            <SidebarTrigger asChild>
              <Button variant="ghost" className="w-full justify-start gap-2 text-white hover:bg-sidebar-accent hover:text-white">
                <div className="flex items-center gap-2">
                  <Package className="w-8 h-8 text-sidebar-primary shrink-0" />
                  <h1 className="text-2xl font-bold tracking-tight font-headline truncate">
                      Kasirin
                  </h1>
                </div>
              </Button>
            </SidebarTrigger>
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
