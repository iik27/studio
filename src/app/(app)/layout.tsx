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
      {/* Sidebar trigger for all screen sizes */}
      <div className="absolute top-3 left-4 z-20">
        <SidebarTrigger />
      </div>
      <div className="flex min-h-screen">
        <AppSidebar userRole={userRole} />
        <div className="relative flex flex-1 flex-col">
          <header className="sticky top-0 z-10 flex h-14 items-center justify-end gap-4 border-b bg-background px-4 sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
             <AppHeader />
          </header>
          <main className="flex-1 p-4 md:p-6 lg:p-8 bg-background/95">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
