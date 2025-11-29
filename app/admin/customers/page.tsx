"use client"

import { useState } from "react"
import useSWR from "swr"
import { AdminSidebar } from "@/components/admin/admin-sidebar"
import { AdminHeader } from "@/components/admin/admin-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"
// Real data fetched from API instead of local-storage mocks
type Customer = {
  id: number
  name: string
  email: string
  phone: string
  role: string
  active: boolean
  totalOrders: number
  totalSpent: number
  createdAt: string
  updatedAt: string
  lastLoginAt: string | null
}

const fetcher = (url: string) => fetch(url).then(r => {
  if (!r.ok) throw new Error(`Failed ${r.status}`)
  return r.json()
})
import { Search, Eye, UserCheck, UserX, Users, DollarSign, ShoppingCart } from "lucide-react"

export default function AdminCustomersPage() {
  const [page, setPage] = useState(1)
  const [pageSize] = useState(25)
  const [customers, setCustomers] = useState<Customer[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [roleFilter, setRoleFilter] = useState("all")
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false)
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null)
  const { toast } = useToast()

  const { data, isLoading, error } = useSWR(`/api/admin/customers?page=${page}&pageSize=${pageSize}&q=${encodeURIComponent(searchTerm)}`, fetcher, {
    keepPreviousData: true,
    onSuccess: (d) => setCustomers(d.data as Customer[])
  })

  const filteredCustomers = customers.filter((customer) => {
    const matchesSearch =
      customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.email.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && customer.isActive) ||
      (statusFilter === "inactive" && !customer.isActive)

    const matchesRole = roleFilter === "all" || customer.role === roleFilter

    return matchesSearch && matchesStatus && matchesRole
  })

  const handleToggleStatus = async (customerId: number) => {
    const c = customers.find(cu => cu.id === customerId)
    if (!c) return
    try {
      const res = await fetch(`/api/admin/customers/${customerId}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ active: !c.active }) })
      if (!res.ok) throw new Error('Failed')
      // Optimistic update
      setCustomers(prev => prev.map(p => p.id === customerId ? { ...p, active: !p.active } : p))
      toast({ title: 'Customer Updated', description: `Customer has been ${!c.active ? 'activated' : 'deactivated'}` })
    } catch (e:any) {
      toast({ title: 'Update Failed', description: e.message, variant: 'destructive' })
    }
  }

  const openViewDialog = (customer: Customer) => {
    setSelectedCustomer(customer)
    setIsViewDialogOpen(true)
  }

  // Calculate stats
  const totalCustomers = customers.length
  const activeCustomers = customers.filter((c) => c.active).length
  const totalRevenue = customers.reduce((sum, customer) => sum + customer.totalSpent, 0)
  const totalOrders = customers.reduce((sum, customer) => sum + customer.totalOrders, 0)

  return (
    <div className="flex h-screen bg-background">
      <AdminSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <AdminHeader />
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-muted/50 p-6">
          <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold">Customers</h1>
                <p className="text-muted-foreground">Manage your customers</p>
              </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Total Customers</p>
                      <p className="text-2xl font-bold">{totalCustomers}</p>
                    </div>
                    <Users className="h-8 w-8 text-muted-foreground" />
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Active Customers</p>
                      <p className="text-2xl font-bold">{activeCustomers}</p>
                    </div>
                    <div className="h-3 w-3 bg-green-500 rounded-full" />
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Total Revenue</p>
                      <p className="text-2xl font-bold">${totalRevenue.toFixed(2)}</p>
                    </div>
                    <DollarSign className="h-8 w-8 text-muted-foreground" />
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Total Orders</p>
                      <p className="text-2xl font-bold">{totalOrders}</p>
                    </div>
                    <ShoppingCart className="h-8 w-8 text-muted-foreground" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Filters */}
            <Card>
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search customers..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-8"
                    />
                  </div>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-full md:w-48">
                      <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={roleFilter} onValueChange={setRoleFilter}>
                    <SelectTrigger className="w-full md:w-48">
                      <SelectValue placeholder="Filter by role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Roles</SelectItem>
                      <SelectItem value="user">User</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Customers Table */}
            <Card>
              <CardHeader>
                <CardTitle>Customers ({filteredCustomers.length}) {isLoading && <span className="text-xs text-muted-foreground">Loading...</span>}</CardTitle>
              </CardHeader>
              <CardContent>
                {error && <p className="text-red-600 text-sm mb-4">Failed to load customers</p>}
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Customer</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Orders</TableHead>
                      <TableHead>Total Spent</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Joined</TableHead>
                      <TableHead>Last Login</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredCustomers.map((customer) => (
                      <TableRow key={customer.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{customer.name}</div>
                            <div className="text-sm text-muted-foreground">{customer.email}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={customer.role === "admin" ? "default" : "secondary"}>
                            {customer.role.charAt(0).toUpperCase() + customer.role.slice(1)}
                          </Badge>
                        </TableCell>
                        <TableCell>{customer.totalOrders}</TableCell>
                        <TableCell>${customer.totalSpent.toFixed(2)}</TableCell>
                        <TableCell>
                          <Badge variant={customer.active ? "default" : "destructive"}>
                            {customer.active ? "Active" : "Inactive"}
                          </Badge>
                        </TableCell>
                        <TableCell>{new Date(customer.createdAt).toLocaleDateString()}</TableCell>
                        <TableCell>
                          {customer.lastLoginAt ? new Date(customer.lastLoginAt).toLocaleDateString() : "Never"}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Button variant="ghost" size="sm" onClick={() => openViewDialog(customer)}>
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleToggleStatus(customer.id)}
                              className={customer.active ? "text-red-600 hover:text-red-700" : "text-green-600 hover:text-green-700"}
                            >
                              {customer.active ? <UserX className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />}
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>

      {/* View Customer Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Customer Details</DialogTitle>
            <DialogDescription>Complete customer information</DialogDescription>
          </DialogHeader>
          {selectedCustomer && (
            <div className="space-y-6">
              {/* Basic Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-semibold mb-2">Personal Information</h4>
                  <div className="space-y-1 text-sm">
                    <p>
                      <strong>Name:</strong> {selectedCustomer.name}
                    </p>
                    <p>
                      <strong>Email:</strong> {selectedCustomer.email}
                    </p>
                    {selectedCustomer.phone && (
                      <p>
                        <strong>Phone:</strong> {selectedCustomer.phone}
                      </p>
                    )}
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Account Status</h4>
                  <div className="space-y-2">
                    <Badge variant={selectedCustomer.role === "admin" ? "default" : "secondary"}>
                      {selectedCustomer.role.charAt(0).toUpperCase() + selectedCustomer.role.slice(1)}
                    </Badge>
                    <Badge variant={selectedCustomer.active ? "default" : "destructive"}>
                      {selectedCustomer.active ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                </div>
              </div>

              {/* Address */}
              {(selectedCustomer.address || selectedCustomer.city || selectedCustomer.country) && (
                <div>
                  <h4 className="font-semibold mb-2">Address</h4>
                  <div className="text-sm text-muted-foreground">
                    {selectedCustomer.address && <p>{selectedCustomer.address}</p>}
                    {selectedCustomer.city && <p>{selectedCustomer.city}</p>}
                    {selectedCustomer.country && <p>{selectedCustomer.country}</p>}
                  </div>
                </div>
              )}

              {/* Order Statistics */}
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 border rounded"><p className="text-2xl font-bold">{selectedCustomer.totalOrders}</p><p className="text-sm text-muted-foreground">Total Orders</p></div>
                <div className="text-center p-4 border rounded"><p className="text-2xl font-bold">${selectedCustomer.totalSpent.toFixed(2)}</p><p className="text-sm text-muted-foreground">Total Spent</p></div>
                <div className="text-center p-4 border rounded"><p className="text-2xl font-bold">${selectedCustomer.totalOrders > 0 ? (selectedCustomer.totalSpent / selectedCustomer.totalOrders).toFixed(2) : "0.00"}</p><p className="text-sm text-muted-foreground">Avg Order Value</p></div>
              </div>

              {/* Account Dates */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-semibold mb-2">Member Since</h4>
                  <p className="text-sm">{new Date(selectedCustomer.createdAt).toLocaleDateString()}</p>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Last Login</h4>
                  <p className="text-sm">{selectedCustomer.lastLoginAt ? new Date(selectedCustomer.lastLoginAt).toLocaleDateString() : "Never logged in"}</p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
