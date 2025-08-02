import { useState, useEffect } from "react";
import axios from "axios";
import { PageHeader } from "@/components/Common/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Search, Eye } from "lucide-react";
import { BillDetailsDialog } from "@/components/Billing/BillDetailsDialog";
import { useToast } from "@/hooks/use-toast";

const statusColors = {
  paid: "bg-green-100 text-green-800",
  pending: "bg-yellow-100 text-yellow-800",
  cancelled: "bg-red-100 text-red-800",
};

export default function Billing() {
  const [bills, setBills] = useState([]);
  const [selectedBill, setSelectedBill] = useState(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();

  const fetchBills = async () => {
    try {
      const res = await axios.get("http://localhost:4000/api/bills");
      // Ensure the response is an array
      if (Array.isArray(res.data)) {
        setBills(res.data);
      } else {
        setBills([]);
        console.error("API response is not an array:", res.data);
      }
    } catch (error) {
      console.error("Error fetching bills:", error);
      setBills([]);
    }
  };

  useEffect(() => {
    fetchBills();
  }, []);

  const handleViewDetails = (bill) => {
    setSelectedBill(bill);
    setIsDetailsOpen(true);
  };

  const handleMarkAsPaid = async (billId) => {
    try {
      await axios.put(`http://localhost:4000/api/bills/${billId}`, { status: "paid" });
      await fetchBills();
      toast({ title: "Marked as Paid" });
    } catch (error) {
      console.error("Failed to mark as paid:", error);
      toast({ title: "Error", description: "Failed to mark bill as paid", variant: "destructive" });
    }
  };

  const filteredBills = Array.isArray(bills)
    ? bills.filter(
        (bill) =>
          bill.billNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
          bill.customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          bill.orderNumber.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : [];

  const totalRevenue = filteredBills
    .filter((bill) => bill.status === "paid")
    .reduce((sum, bill) => sum + parseFloat(bill.total), 0);

  const totalTax = filteredBills
    .filter((bill) => bill.status === "paid")
    .reduce((sum, bill) => sum + parseFloat(bill.tax), 0);

  const pendingBills = filteredBills.filter((bill) => bill.status === "pending").length;

  const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <div className="space-y-6">
      <PageHeader title="Billing Management" description="Manage all bills" />

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-slate-600">Total Bills</p>
            <p className="text-2xl font-bold">{filteredBills.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-slate-600">Revenue</p>
            <p className="text-2xl font-bold text-green-600">${totalRevenue.toFixed(2)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-slate-600">Tax</p>
            <p className="text-2xl font-bold text-purple-600">${totalTax.toFixed(2)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-slate-600">Pending Bills</p>
            <p className="text-2xl font-bold text-orange-600">{pendingBills}</p>
          </CardContent>
        </Card>
      </div>

      {/* Table */}
      <Card>
        <CardHeader className="flex justify-between">
          <CardTitle>All Bills</CardTitle>
          <Input
            placeholder="Search..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-64"
          />
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Bill #</TableHead>
                <TableHead>Order #</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Staff</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredBills.map((bill) => (
                <TableRow key={bill.Bill_ID}>
                  <TableCell>{bill.billNumber}</TableCell>
                  <TableCell>{bill.orderNumber}</TableCell>
                  <TableCell>{bill.customer.name}</TableCell>
                  <TableCell>{bill.staff.name}</TableCell>
                  <TableCell>${parseFloat(bill.total).toFixed(2)}</TableCell>
                  <TableCell>
                    <Badge className={statusColors[bill.status]}>{bill.status}</Badge>
                  </TableCell>
                  <TableCell>{formatDate(bill.CreatedAt)}</TableCell>
                  <TableCell className="flex gap-2">
                    <Button size="sm" onClick={() => handleViewDetails(bill)}>
                      <Eye className="w-4 h-4" />
                    </Button>
                    {bill.status === "pending" && (
                      <Button size="sm" onClick={() => handleMarkAsPaid(bill.Bill_ID)}>
                        Mark Paid
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Bill Details */}
      <BillDetailsDialog bill={selectedBill} open={isDetailsOpen} onOpenChange={setIsDetailsOpen} />
    </div>
  );
}
