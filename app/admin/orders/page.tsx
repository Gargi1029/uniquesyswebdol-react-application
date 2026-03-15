"use client"

import { useCallback, useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { 
  Download, 
  Plus, 
  Edit2, 
  Trash2, 
  MoreHorizontal,
  ChevronLeft,
  ChevronRight,
  Package,
  TrendingUp,
  CheckCircle,
  RotateCcw
} from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface Order {
  id: string
  order_id: string
  customer_name: string
  customer_email: string
  customer_phone: string
  customer_company: string
  part_number: string
  description: string
  quantity: string
  message?: string
  status: string
  payment_status?: string
  total_amount?: number
  created_at: string
  updated_at: string
}

const statusColors: Record<string, string> = {
  pending: "bg-orange-100 text-orange-700 hover:bg-orange-100",
  processing: "bg-blue-100 text-blue-700 hover:bg-blue-100",
  ongoing: "bg-blue-100 text-blue-700 hover:bg-blue-100",
  ready: "bg-purple-100 text-purple-700 hover:bg-purple-100",
  shipped: "bg-green-100 text-green-700 hover:bg-green-100",
  completed: "bg-green-100 text-green-700 hover:bg-green-100",
  delivered: "bg-green-100 text-green-700 hover:bg-green-100",
  refunded: "bg-red-100 text-red-700 hover:bg-red-100",
  cancelled: "bg-red-100 text-red-700 hover:bg-red-100"
}

const paymentStatusColors: Record<string, string> = {
  paid: "bg-green-100 text-green-700 hover:bg-green-100",
  unpaid: "bg-orange-100 text-orange-700 hover:bg-orange-100",
  pending: "bg-yellow-100 text-yellow-700 hover:bg-yellow-100"
}

type FilterTab = "all" | "incomplete" | "overdue" | "ongoing" | "finished"

export default function OrderManagementPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filterTab, setFilterTab] = useState<FilterTab>("all")
  const [selectedOrders, setSelectedOrders] = useState<Set<string>>(new Set())
  const [currentPage, setCurrentPage] = useState(1)
  const [editingOrder, setEditingOrder] = useState<Order | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const ordersPerPage = 10

  // Statistics
  const [stats, setStats] = useState({
    totalThisMonth: 0,
    pending: 0,
    shipped: 0,
    refunded: 0
  })

  const calculateStats = useCallback((ordersData: Order[]) => {
    const now = new Date()
    const currentMonth = now.getMonth()
    const currentYear = now.getFullYear()

    const thisMonthOrders = ordersData.filter(order => {
      const orderDate = new Date(order.created_at)
      return orderDate.getMonth() === currentMonth && orderDate.getFullYear() === currentYear
    })

    setStats({
      totalThisMonth: thisMonthOrders.length,
      pending: ordersData.filter(o => o.status === 'pending').length,
      shipped: ordersData.filter(o => o.status === 'shipped' || o.status === 'completed').length,
      refunded: ordersData.filter(o => o.status === 'refunded').length
    })
  }, [])

  const loadOrders = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const url = "/api/orders/test-supabase?action=list&limit=200"
      const response = await fetch(url)
      const data = await response.json()

      if (data.success) {
        const ordersData = data.data || []
        setOrders(ordersData)
        calculateStats(ordersData)
      } else {
        setError(data.error || "Failed to load orders")
      }
    } catch (err: any) {
      setError(err.message || "Failed to load orders")
    } finally {
      setLoading(false)
    }
  }, [calculateStats])

  useEffect(() => {
    loadOrders()
  }, [filterTab, loadOrders])

  const getFilteredOrders = () => {
    let filtered = orders

    // Apply tab filter
    switch (filterTab) {
      case "incomplete":
        filtered = filtered.filter(o => o.status === 'pending' || o.status === 'processing')
        break
      case "overdue":
        filtered = filtered.filter(o => {
          const orderDate = new Date(o.created_at)
          const daysDiff = (Date.now() - orderDate.getTime()) / (1000 * 60 * 60 * 24)
          return daysDiff > 7 && (o.status === 'pending' || o.status === 'processing')
        })
        break
      case "ongoing":
        filtered = filtered.filter(o => o.status === 'processing' || o.status === 'ready')
        break
      case "finished":
        filtered = filtered.filter(o => o.status === 'completed' || o.status === 'shipped' || o.status === 'delivered')
        break
    }

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(o =>
        o.order_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        o.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        o.customer_email.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    return filtered
  }

  const filteredOrders = getFilteredOrders()
  const totalPages = Math.ceil(filteredOrders.length / ordersPerPage)
  const startIndex = (currentPage - 1) * ordersPerPage
  const paginatedOrders = filteredOrders.slice(startIndex, startIndex + ordersPerPage)

  const toggleSelectAll = () => {
    if (selectedOrders.size === paginatedOrders.length) {
      setSelectedOrders(new Set())
    } else {
      setSelectedOrders(new Set(paginatedOrders.map(o => o.id)))
    }
  }

  const toggleSelectOrder = (orderId: string) => {
    const newSelected = new Set(selectedOrders)
    if (newSelected.has(orderId)) {
      newSelected.delete(orderId)
    } else {
      newSelected.add(orderId)
    }
    setSelectedOrders(newSelected)
  }

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      const response = await fetch("/api/orders/test-supabase", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId,
          status: newStatus,
          message: `Status updated to ${newStatus}`
        })
      })

      const data = await response.json()
      
      if (data.success) {
        loadOrders()
        setEditingOrder(null)
      } else {
        setError(data.error || "Failed to update order")
      }
    } catch (err: any) {
      setError(err.message || "Failed to update order")
    }
  }

  const deleteOrder = async (orderId: string) => {
    if (!confirm("Are you sure you want to delete this order?")) return

    try {
      const response = await fetch("/api/orders/test-supabase", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId })
      })

      const data = await response.json()

      if (data.success) {
        await loadOrders()
      } else {
        setError(data.error || "Failed to delete order")
      }
    } catch (err: any) {
      setError(err.message || "Failed to delete order")
    }
  }

  const exportOrders = () => {
    const csvContent = [
      ["Order Number", "Customer Name", "Email", "Company", "Phone", "Status", "Payment Status", "Total Amount", "Date"],
      ...filteredOrders.map(o => [
        o.order_id,
        o.customer_name,
        o.customer_email,
        o.customer_company,
        o.customer_phone,
        o.status,
        o.payment_status || 'unpaid',
        o.total_amount?.toString() || '0',
        new Date(o.created_at).toLocaleDateString()
      ])
    ].map(row => row.join(",")).join("\n")

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `orders-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
  }

  const bulkUpdateStatus = async (newStatus: string) => {
    if (selectedOrders.size === 0) {
      alert("Please select orders to update")
      return
    }

    if (!confirm(`Update ${selectedOrders.size} order(s) to ${newStatus}?`)) return

    try {
      const promises = Array.from(selectedOrders).map(orderId => {
        const order = orders.find(o => o.id === orderId)
        if (!order) return Promise.resolve()
        
        return fetch("/api/orders/test-supabase", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId: order.order_id,
            status: newStatus
          })
        })
      })

      await Promise.all(promises)
      setSelectedOrders(new Set())
      loadOrders()
    } catch (err: any) {
      setError(err.message || "Failed to update orders")
    }
  }

  return (
    <div className="space-y-6 bg-white min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between bg-white p-6 rounded-lg">
        <h1 className="text-2xl font-semibold text-gray-900">All Orders</h1>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            {selectedOrders.size > 0 && (
              <>
                <Button variant="outline" size="sm" onClick={() => alert('Bulk update status')}>
                  <Download className="w-4 h-4 mr-2" />
                  Bulk Update Status
                </Button>
              </>
            )}
            <Button variant="outline" size="sm" onClick={exportOrders}>
              <Download className="w-4 h-4 mr-2" />
              Export Orders
            </Button>
            <Button size="sm" className="bg-black hover:bg-gray-800 text-white">
              <Plus className="w-4 h-4 mr-2" />
              Add Orders
            </Button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-white shadow-sm border border-gray-200">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500 mb-1">• Total Orders This Month</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalThisMonth}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white shadow-sm border border-gray-200">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500 mb-1">• Pending Orders</p>
                <p className="text-2xl font-bold text-gray-900">{stats.pending}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white shadow-sm border border-gray-200">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500 mb-1">• Shipped Orders</p>
                <p className="text-2xl font-bold text-gray-900">{stats.shipped}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white shadow-sm border border-gray-200">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500 mb-1">• Refunded Orders</p>
                <p className="text-2xl font-bold text-gray-900">{stats.refunded}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Card */}
      <Card className="bg-white border border-gray-200 shadow-none">
        <CardHeader className="border-b border-gray-200">
          {/* Filter Tabs */}
          <div className="flex items-center gap-0 -mb-6">
            {[
              { key: "all", label: "All" },
              { key: "incomplete", label: "Incomplete" },
              { key: "overdue", label: "Overdue" },
              { key: "ongoing", label: "Ongoing" },
              { key: "finished", label: "Finished" }
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => {
                  setFilterTab(tab.key as FilterTab)
                  setCurrentPage(1)
                }}
                className={`px-4 py-3 text-sm font-medium transition-colors border-b-2 ${
                  filterTab === tab.key
                    ? "border-black text-gray-900"
                    : "border-transparent text-gray-500 hover:text-gray-900"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </CardHeader>

        <CardContent className="bg-white">
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
              <p className="text-gray-600 mt-4">Loading orders...</p>
            </div>
          ) : error ? (
            <div className="text-center py-12 text-red-600">
              <p>{error}</p>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="text-center py-12 text-gray-600">
              <Package className="h-16 w-16 mx-auto mb-4 opacity-50" />
              <p>No orders found</p>
            </div>
          ) : (
            <>
              {/* Table Header with Sorting */}
              <div className="overflow-x-auto rounded-md border border-border">
                <Table>
                  <TableHeader>
                    <TableRow className="border-b border-border bg-muted/40 hover:bg-muted/40">
                      <TableHead className="w-12 px-6 py-3 text-[0.75rem] font-semibold uppercase tracking-wide text-muted-foreground">
                        <Checkbox
                          checked={selectedOrders.size === paginatedOrders.length && paginatedOrders.length > 0}
                          onCheckedChange={toggleSelectAll}
                        />
                      </TableHead>
                      <TableHead className="px-6 py-3 text-[0.75rem] font-semibold uppercase tracking-wide text-muted-foreground">Order Number ↕</TableHead>
                      <TableHead className="px-6 py-3 text-[0.75rem] font-semibold uppercase tracking-wide text-muted-foreground">Customer Name ↕</TableHead>
                      <TableHead className="px-6 py-3 text-[0.75rem] font-semibold uppercase tracking-wide text-muted-foreground">Order Date ↕</TableHead>
                      <TableHead className="px-6 py-3 text-[0.75rem] font-semibold uppercase tracking-wide text-muted-foreground">Status ↕</TableHead>
                      <TableHead className="px-6 py-3 text-[0.75rem] font-semibold uppercase tracking-wide text-muted-foreground">Total Amount ↕</TableHead>
                      <TableHead className="px-6 py-3 text-[0.75rem] font-semibold uppercase tracking-wide text-muted-foreground">Payment Status ↕</TableHead>
                      <TableHead className="px-6 py-3 text-right text-[0.75rem] font-semibold uppercase tracking-wide text-muted-foreground">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedOrders.map((order) => (
                      <TableRow key={order.id} className="border-b border-border/60 odd:bg-muted/20 hover:bg-accent/40">
                        <TableCell className="px-6 py-4">
                          <Checkbox
                            checked={selectedOrders.has(order.id)}
                            onCheckedChange={() => toggleSelectOrder(order.id)}
                          />
                        </TableCell>
                        <TableCell className="px-6 py-4 font-mono text-sm font-medium text-gray-900">
                          {order.order_id}
                        </TableCell>
                        <TableCell className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                              <span className="text-xs font-medium text-gray-600">
                                {order.customer_name.charAt(0).toUpperCase()}
                              </span>
                            </div>
                            <span className="font-medium text-gray-900">{order.customer_name}</span>
                          </div>
                        </TableCell>
                        <TableCell className="px-6 py-4 text-sm text-gray-600">
                          {new Date(order.created_at).toLocaleDateString('en-US', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric'
                          })}
                        </TableCell>
                        <TableCell className="px-6 py-4">
                          <Badge className={`${statusColors[order.status] || statusColors.pending} rounded-full px-2.5 py-0.5 text-xs font-medium`}>
                            {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                          </Badge>
                        </TableCell>
                        <TableCell className="px-6 py-4 font-medium text-gray-900">
                          ${order.total_amount?.toFixed(2) || '0.00'}
                        </TableCell>
                        <TableCell className="px-6 py-4">
                          <Badge className={`${paymentStatusColors[order.payment_status || 'unpaid']} rounded-full px-2.5 py-0.5 text-xs font-medium`}>
                            {(order.payment_status || 'unpaid').charAt(0).toUpperCase() + (order.payment_status || 'unpaid').slice(1)}
                          </Badge>
                        </TableCell>
                        <TableCell className="px-6 py-4">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => setEditingOrder(order)}
                              className="h-8 w-8 rounded-full text-gray-600 hover:text-gray-900"
                              aria-label={`Edit ${order.order_id}`}
                            >
                              <Edit2 className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => deleteOrder(order.order_id)}
                              className="h-8 w-8 rounded-full text-gray-600 hover:text-red-600 hover:bg-red-50"
                              aria-label={`Delete ${order.order_id}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full text-gray-600 hover:text-gray-900" aria-label="More actions">
                                  <MoreHorizontal className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="bg-white">
                                <DropdownMenuItem>View Details</DropdownMenuItem>
                                <DropdownMenuItem>Send Email</DropdownMenuItem>
                                <DropdownMenuItem>Duplicate</DropdownMenuItem>
                                <DropdownMenuItem className="text-red-600">
                                  Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200 bg-white">
                  <div className="text-sm text-gray-600">
                    Showing {startIndex + 1}-{Math.min(startIndex + ordersPerPage, filteredOrders.length)} of {filteredOrders.length} entries
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                      className="bg-white border-gray-300 text-gray-700"
                    >
                      <ChevronLeft className="w-4 h-4 mr-1" />
                      Previous
                    </Button>
                    
                    <div className="flex items-center gap-1">
                      {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                        let pageNum
                        if (totalPages <= 5) {
                          pageNum = i + 1
                        } else if (currentPage <= 3) {
                          pageNum = i + 1
                        } else if (currentPage >= totalPages - 2) {
                          pageNum = totalPages - 4 + i
                        } else {
                          pageNum = currentPage - 2 + i
                        }
                        
                        return (
                          <Button
                            key={pageNum}
                            variant={currentPage === pageNum ? "default" : "outline"}
                            size="sm"
                            className={currentPage === pageNum ? "bg-blue-600 hover:bg-blue-700 text-white border-blue-600" : "bg-white border-gray-300 text-gray-700"}
                            onClick={() => setCurrentPage(pageNum)}
                          >
                            {pageNum}
                          </Button>
                        )
                      })}
                      {totalPages > 5 && currentPage < totalPages - 2 && (
                        <>
                          <span className="px-2 text-gray-500">...</span>
                          <Button
                            variant="outline"
                            size="sm"
                            className="bg-white border-gray-300 text-gray-700"
                            onClick={() => setCurrentPage(totalPages)}
                          >
                            {totalPages}
                          </Button>
                        </>
                      )}
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                      className="bg-white border-gray-300 text-gray-700"
                    >
                      Next
                      <ChevronRight className="w-4 h-4 ml-1" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Edit Order Dialog */}
      <Dialog open={editingOrder !== null} onOpenChange={(open) => !open && setEditingOrder(null)}>
        <DialogContent className="max-w-2xl bg-white">
          <DialogHeader>
            <DialogTitle className="text-gray-900">Edit Order</DialogTitle>
            <DialogDescription className="text-gray-600">{editingOrder?.order_id}</DialogDescription>
          </DialogHeader>
          {editingOrder && (
            <div className="space-y-6 bg-white">
              <Card className="border border-border shadow-none">
                <CardHeader className="pb-4">
                  <CardTitle className="text-base">Customer Details</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm text-gray-600">Customer Name</Label>
                    <p className="font-medium mt-1 text-gray-900">{editingOrder.customer_name}</p>
                  </div>
                  <div>
                    <Label className="text-sm text-gray-600">Company</Label>
                    <p className="font-medium mt-1 text-gray-900">{editingOrder.customer_company}</p>
                  </div>
                  <div>
                    <Label className="text-sm text-gray-600">Email</Label>
                    <p className="font-medium mt-1 text-gray-900">{editingOrder.customer_email}</p>
                  </div>
                  <div>
                    <Label className="text-sm text-gray-600">Phone</Label>
                    <p className="font-medium mt-1 text-gray-900">{editingOrder.customer_phone}</p>
                  </div>
                  <div>
                    <Label className="text-sm text-gray-600">Part Number</Label>
                    <p className="font-medium mt-1 text-gray-900">{editingOrder.part_number}</p>
                  </div>
                  <div>
                    <Label className="text-sm text-gray-600">Quantity</Label>
                    <p className="font-medium mt-1 text-gray-900">{editingOrder.quantity}</p>
                  </div>
                </CardContent>
              </Card>

              {editingOrder.message && (
                <Card className="border border-border shadow-none">
                  <CardHeader className="pb-4">
                    <CardTitle className="text-base">Customer Message</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm p-3 bg-muted/30 rounded text-gray-900">{editingOrder.message}</p>
                  </CardContent>
                </Card>
              )}

              <Card className="border border-border shadow-none">
                <CardHeader className="pb-4">
                  <CardTitle className="text-base">Status</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label className="mb-2 block text-sm text-gray-700">Order Status</Label>
                    <Select
                      value={editingOrder.status}
                      onValueChange={(value) => updateOrderStatus(editingOrder.order_id, value)}
                    >
                      <SelectTrigger className="bg-white border-gray-300 h-9 text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-white">
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="processing">Processing</SelectItem>
                        <SelectItem value="ready">Ready</SelectItem>
                        <SelectItem value="shipped">Shipped</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                        <SelectItem value="refunded">Refunded</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label className="mb-2 block text-sm text-gray-700">Payment Status</Label>
                    <Select defaultValue={editingOrder.payment_status || 'unpaid'}>
                      <SelectTrigger className="bg-white border-gray-300 h-9 text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-white">
                        <SelectItem value="paid">Paid</SelectItem>
                        <SelectItem value="unpaid">Unpaid</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
          <DialogFooter className="bg-white">
            <Button variant="outline" onClick={() => setEditingOrder(null)} className="bg-white border-gray-300">
              Cancel
            </Button>
            <Button onClick={() => setEditingOrder(null)} className="bg-black text-white hover:bg-gray-800">
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
