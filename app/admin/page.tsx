import { AdminSidebar } from "@/components/admin/admin-sidebar"
import { AdminHeader } from "@/components/admin/admin-header"
import { DashboardStats } from "@/components/admin/dashboard-stats"
import { RecentOrders } from "@/components/admin/recent-orders"
import { SalesChart } from "@/components/admin/sales-chart"
import { AdminRealtimeEvents } from "@/components/admin/realtime-events"

export default function AdminDashboard() {
  const isRTL = typeof document !== "undefined" && document?.dir === "rtl"
  return (
    <div className={`flex h-screen bg-background ${isRTL ? "flex-row-reverse" : ""}`}>
      <AdminSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <AdminHeader />
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-muted/50 p-4 sm:p-6">
          <AdminRealtimeEvents />
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold">Dashboard</h1>
              <p className="text-sm sm:text-base text-muted-foreground">Welcome back! Here's what's happening with your store.</p>
            </div>
            <DashboardStats />
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 md:gap-6">
              <SalesChart />
              <RecentOrders />
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
