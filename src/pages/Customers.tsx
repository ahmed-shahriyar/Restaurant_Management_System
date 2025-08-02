import { useState, useEffect } from "react";
import axios from "axios";
import { PageHeader } from "@/components/Common/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Plus, Search, Edit, Phone, MapPin, UserCheck } from "lucide-react";

interface Customer {
  id: number;
  name: string;
  address: string;
  phone: string;
}

export default function Customers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [newCustomer, setNewCustomer] = useState({
    name: "",
    address: "",
    phone: "",
  });
const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
const [isEditOpen, setIsEditOpen] = useState(false);


  // Fetch customers from backend on mount
  const fetchCustomers = async () => {
    try {
      const res = await axios.get("http://localhost:5000/customers");
      // Map backend data keys to frontend keys if needed
      const mappedCustomers = res.data.map((c: any) => ({
        id: c.ID,
        name: c.Name,
        address: c.Address,
        phone: c.Phone,
      }));
      setCustomers(mappedCustomers);
    } catch (err) {
      console.error("Failed to fetch customers", err);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  // Filter based on search term
  const filteredCustomers = customers.filter(
    (customer) =>
      customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.phone.includes(searchTerm) ||
      customer.id.toString().includes(searchTerm)
  );

  // Add new customer to backend and update state
  const handleAddCustomer = async () => {
    if (newCustomer.name && newCustomer.address && newCustomer.phone) {
      try {
        // Generate new ID by max + 1
        const newId = customers.length
          ? Math.max(...customers.map((c) => c.id)) + 1
          : 1;

        // Send POST request to backend
        await axios.post("http://localhost:5000/customers", {
          ID: newId,
          Name: newCustomer.name,
          Address: newCustomer.address,
          Phone: newCustomer.phone,
        });

        // Update frontend state
        setCustomers([
          ...customers,
          {
            id: newId,
            name: newCustomer.name,
            address: newCustomer.address,
            phone: newCustomer.phone,
          },
        ]);
        setNewCustomer({ name: "", address: "", phone: "" });
      } catch (err) {
        console.error("Failed to add customer", err);
      }
    }
  };
  // Update Customer
  const handleUpdateCustomer = async () => {
  if (!editingCustomer) return;

  try {
    await axios.put(`http://localhost:5000/customers/${editingCustomer.id}`, {
      Name: editingCustomer.name,
      Address: editingCustomer.address,
      Phone: editingCustomer.phone,
    });

    // Update state locally
    setCustomers((prev) =>
      prev.map((c) => (c.id === editingCustomer.id ? editingCustomer : c))
    );

    // Close dialog
    setIsEditOpen(false);
    setEditingCustomer(null);
  } catch (err) {
    console.error("Failed to update customer", err);
  }
};


  return (
    <div className="space-y-6">
      <PageHeader
        title="Customer Management"
        description="Manage your restaurant customers and their contact information"
      >
        <Dialog>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700">
              <Plus className="w-4 h-4 mr-2" />
              Add Customer
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Register New Customer</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Customer Name</Label>
                <Input
                  id="name"
                  value={newCustomer.name}
                  onChange={(e) =>
                    setNewCustomer({ ...newCustomer, name: e.target.value })
                  }
                  placeholder="Enter customer name"
                />
              </div>
              <div>
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  value={newCustomer.address}
                  onChange={(e) =>
                    setNewCustomer({ ...newCustomer, address: e.target.value })
                  }
                  placeholder="Enter customer address"
                />
              </div>
              <div>
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  value={newCustomer.phone}
                  onChange={(e) =>
                    setNewCustomer({ ...newCustomer, phone: e.target.value })
                  }
                  placeholder="Enter phone number"
                />
              </div>
              <Button onClick={handleAddCustomer} className="w-full">
                Register Customer
              </Button>
            </div>
          </DialogContent>
        </Dialog>
        <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Edit Customer</DialogTitle>
    </DialogHeader>
    {editingCustomer && (
      <div className="space-y-4">
        <div>
          <Label htmlFor="edit-name">Customer Name</Label>
          <Input
            id="edit-name"
            value={editingCustomer.name}
            onChange={(e) =>
              setEditingCustomer({ ...editingCustomer, name: e.target.value })
            }
            placeholder="Enter customer name"
          />
        </div>
        <div>
          <Label htmlFor="edit-address">Address</Label>
          <Input
            id="edit-address"
            value={editingCustomer.address}
            onChange={(e) =>
              setEditingCustomer({ ...editingCustomer, address: e.target.value })
            }
            placeholder="Enter customer address"
          />
        </div>
        <div>
          <Label htmlFor="edit-phone">Phone Number</Label>
          <Input
            id="edit-phone"
            value={editingCustomer.phone}
            onChange={(e) =>
              setEditingCustomer({ ...editingCustomer, phone: e.target.value })
            }
            placeholder="Enter phone number"
          />
        </div>
        <Button onClick={() => handleUpdateCustomer()} className="w-full">
          Save Changes
        </Button>
      </div>
    )}
  </DialogContent>
</Dialog>

      </PageHeader>

      {/* Search */}
      <Card>
        <CardContent className="p-6">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search by name, phone, or ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Customer Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCustomers.map((customer) => (
          <Card
            key={customer.id}
            className="hover:shadow-lg transition-shadow duration-300"
          >
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-blue-600 rounded-full flex items-center justify-center">
                  <UserCheck className="w-6 h-6 text-white" />
                </div>
                <Button size="sm" variant="outline" className="h-8 w-8 p-0" onClick={() => {
    setEditingCustomer(customer);
    setIsEditOpen(true);
  }}>
                  <Edit className="w-3 h-3" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <CardTitle className="text-lg font-semibold text-slate-900">
                    {customer.name}
                  </CardTitle>
                  <p className="text-sm text-slate-600">ID: {customer.id}</p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Phone className="w-4 h-4" />
                    <span>{customer.phone}</span>
                  </div>
                  <div className="flex items-start gap-2 text-sm text-slate-600">
                    <MapPin className="w-4 h-4 mt-0.5" />
                    <span className="flex-1">{customer.address}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredCustomers.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <UserCheck className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-900 mb-2">
              No customers found
            </h3>
            <p className="text-slate-600">
              Try adjusting your search criteria or add a new customer.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
