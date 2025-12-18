import AppHeader from '@/components/layout/app-header';
import AppSidebar from '@/components/layout/app-sidebar';
import { SidebarProvider, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // In a real app, this would come from an authentication context/provider.
  const userRole = 'admin'; 

  return (
    <SidebarProvider>
      <div className="flex min-h-screen">
        <AppSidebar userRole={userRole} />
        <SidebarInset>
          <AppHeader>
             <SidebarTrigger className="sm:hidden" />
          </AppHeader>
          <main className="flex-1 p-4 md:p-6 lg:p-8 bg-background/95">
            {children}
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
