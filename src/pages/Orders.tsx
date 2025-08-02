import { useState, useEffect } from "react";
import axios from "axios";
import { PageHeader } from "@/components/Common/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Eye, Edit, Trash2, Users } from "lucide-react";
import { OrderForm } from "@/components/Orders/OrderForm";
import { OrderDetailsDialog } from "@/components/Orders/OrderDetailsDialog";
import { useToast } from "@/hooks/use-toast";

const statusColors = {
  pending: "bg-yellow-100 text-yellow-800",
  preparing: "bg-blue-100 text-blue-800",
  completed: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800"
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isOrderFormOpen, setIsOrderFormOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await axios.get("http://localhost:5000/orders");
      setOrders(res.data);
    } catch (err) {
      console.error("Failed to fetch orders", err);
    }
  };

  const handleCreateOrder = async (orderData) => {
    try {
      const newOrderId = orders.length ? Math.max(...orders.map(o => o.Order_ID || o.id)) + 1 : 1;
      const orderNumber = `ORD-${String(newOrderId).padStart(3, '0')}`;
      await axios.post("http://localhost:5000/orders", {
        Order_ID: newOrderId,
        Customer_ID: orderData.customer?.id || orderData.Customer_ID // adjust accordingly
      });

      const newOrder = {
        id: newOrderId,
        orderNumber,
        ...orderData,
        createdAt: new Date().toISOString()
      };
      setOrders([newOrder, ...orders]);
      setIsOrderFormOpen(false);
      toast({
        title: "Order Created",
        description: `Order ${orderNumber} has been created successfully.`,
      });
    } catch (err) {
      console.error("Failed to create order", err);
    }
  };

  const handleUpdateOrder = async (orderData) => {
    if (!editingOrder) return;
    try {
      await axios.put(`http://localhost:5000/orders/${editingOrder.Order_ID || editingOrder.id}`, {
        Customer_ID: orderData.customer?.id || orderData.Customer_ID
      });
      setOrders(orders.map(order =>
        (order.Order_ID || order.id) === (editingOrder.Order_ID || editingOrder.id) ? { ...order, ...orderData } : order
      ));
      setEditingOrder(null);
      setIsOrderFormOpen(false);
      toast({
        title: "Order Updated",
        description: "Order has been updated successfully."
      });
    } catch (err) {
      console.error("Failed to update order", err);
    }
  };

  const handleDeleteOrder = async (orderId) => {
    try {
      await axios.delete(`http://localhost:5000/orders/${orderId}`);
      setOrders(orders.filter(order => (order.Order_ID || order.id) !== orderId));
      toast({
        title: "Order Deleted",
        description: "Order has been deleted successfully."
      });
    } catch (err) {
      console.error("Failed to delete order", err);
    }
  };

  const handleViewDetails = (order) => {
    setSelectedOrder(order);
    setIsDetailsOpen(true);
  };

  const handleEditOrder = (order) => {
    setEditingOrder(order);
    setIsOrderFormOpen(true);
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Basic stats (might not work fully without full data)
  const totalRevenue = orders.filter(order => order.status === 'completed').reduce((sum, order) => sum + (order.total || 0), 0);
  const pendingOrders = orders.filter(order => order.status === 'pending').length;
  const preparingOrders = orders.filter(order => order.status === 'preparing').length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Order Management"
        description="Create, manage and track customer orders"
      />

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Total Orders</p>
                <p className="text-2xl font-bold">{orders.length}</p>
              </div>
              <Users className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Pending</p>
                <p className="text-2xl font-bold text-yellow-600">{pendingOrders}</p>
              </div>
              <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center">
                <div className="w-3 h-3 bg-yellow-600 rounded-full"></div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Preparing</p>
                <p className="text-2xl font-bold text-blue-600">{preparingOrders}</p>
              </div>
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Revenue</p>
                <p className="text-2xl font-bold text-green-600">${totalRevenue.toFixed(2)}</p>
              </div>
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                <div className="w-3 h-3 bg-green-600 rounded-full"></div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Orders Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle>All Orders</CardTitle>
          <Dialog open={isOrderFormOpen} onOpenChange={setIsOrderFormOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => setEditingOrder(null)}>
                <Plus className="w-4 h-4 mr-2" />
                New Order
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingOrder ? 'Edit Order' : 'Create New Order'}
                </DialogTitle>
              </DialogHeader>
              <OrderForm
                order={editingOrder}
                onSubmit={editingOrder ? handleUpdateOrder : handleCreateOrder}
                onCancel={() => {
                  setIsOrderFormOpen(false);
                  setEditingOrder(null);
                }}
              />
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order #</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Staff</TableHead>
                <TableHead>Table</TableHead>
                <TableHead>Items</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order.Order_ID || order.id}>
                  <TableCell className="font-medium">{order.orderNumber || `ORD-${String(order.Order_ID || order.id).padStart(3, '0')}`}</TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium">{order.customer?.name || "Unknown"}</p>
                      <p className="text-sm text-slate-500">{order.customer?.phone || ""}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium">{order.staff?.name || "Unknown"}</p>
                      <p className="text-sm text-slate-500">{order.staff?.role || ""}</p>
                    </div>
                  </TableCell>
                  <TableCell>{order.table || ""}</TableCell>
                  <TableCell>{order.items?.length || 0} items</TableCell>
                  <TableCell className="font-medium">${(order.total || 0).toFixed(2)}</TableCell>
                  <TableCell>
                    <Badge className={statusColors[order.status] || ""}>
                      {(order.status ? order.status.charAt(0).toUpperCase() + order.status.slice(1) : "Unknown")}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-slate-500">
                    {formatDate(order.createdAt)}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleViewDetails(order)}
                      >
                        <Eye className="w-3 h-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEditOrder(order)}
                      >
                        <Edit className="w-3 h-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDeleteOrder(order.Order_ID || order.id)}
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Order Details Dialog */}
      <OrderDetailsDialog
        order={selectedOrder}
        open={isDetailsOpen}
        onOpenChange={setIsDetailsOpen}
      />
    </div>
  );
}
