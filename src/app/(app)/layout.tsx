import AppHeader from '@/components/layout/app-header';
import AppSidebar from '@/components/layout/app-sidebar';
import { SidebarProvider } from '@/components/ui/sidebar';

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
        <div className="flex-1 flex flex-col">
          <AppHeader />
          <main className="flex-1 p-4 md:p-6 lg:p-8 bg-background/95">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
