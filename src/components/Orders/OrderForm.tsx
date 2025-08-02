
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Trash2, Plus } from "lucide-react"

// Mock data
const mockCustomers = [
  { id: 1, name: "John Doe", phone: "+1234567890" },
  { id: 2, name: "Jane Smith", phone: "+1234567891" },
  { id: 3, name: "Mike Brown", phone: "+1234567892" },
  { id: 4, name: "Sarah Wilson", phone: "+1234567893" }
]

const mockStaff = [
  { id: 1, name: "Alice Johnson", role: "Waiter" },
  { id: 2, name: "Bob Wilson", role: "Waiter" },
  { id: 3, name: "Carol Davis", role: "Cashier" },
  { id: 4, name: "David Brown", role: "Manager" }
]

const mockMenuItems = [
  { id: 1, name: "Burger", price: 12.99, category: "main-dish" },
  { id: 2, name: "Pizza Margherita", price: 18.99, category: "main-dish" },
  { id: 3, name: "Caesar Salad", price: 8.99, category: "salad" },
  { id: 4, name: "Pasta Carbonara", price: 15.99, category: "main-dish" },
  { id: 5, name: "Fries", price: 4.99, category: "side" },
  { id: 6, name: "Coke", price: 2.99, category: "beverage" },
  { id: 7, name: "Wine", price: 12.99, category: "beverage" },
  { id: 8, name: "Garlic Bread", price: 5.99, category: "appetizer" }
]

const tables = Array.from({ length: 20 }, (_, i) => `Table ${i + 1}`)

interface OrderFormProps {
  order?: any
  onSubmit: (orderData: any) => void
  onCancel: () => void
}

export function OrderForm({ order, onSubmit, onCancel }: OrderFormProps) {
  const [formData, setFormData] = useState({
    customer: null,
    staff: null,
    table: "",
    status: "pending",
    items: []
  })

  const [selectedMenuItem, setSelectedMenuItem] = useState("")
  const [quantity, setQuantity] = useState(1)

  useEffect(() => {
    if (order) {
      setFormData({
        customer: order.customer,
        staff: order.staff,
        table: order.table,
        status: order.status,
        items: order.items || []
      })
    }
  }, [order])

  const handleAddItem = () => {
    if (!selectedMenuItem) return

    const menuItem = mockMenuItems.find(item => item.id === parseInt(selectedMenuItem))
    if (!menuItem) return

    const existingItemIndex = formData.items.findIndex(item => item.name === menuItem.name)
    
    if (existingItemIndex >= 0) {
      const updatedItems = [...formData.items]
      updatedItems[existingItemIndex].quantity += quantity
      setFormData({ ...formData, items: updatedItems })
    } else {
      const newItem = {
        name: menuItem.name,
        price: menuItem.price,
        quantity: quantity
      }
      setFormData({ ...formData, items: [...formData.items, newItem] })
    }

    setSelectedMenuItem("")
    setQuantity(1)
  }

  const handleRemoveItem = (index) => {
    const updatedItems = formData.items.filter((_, i) => i !== index)
    setFormData({ ...formData, items: updatedItems })
  }

  const handleUpdateQuantity = (index, newQuantity) => {
    if (newQuantity < 1) return
    const updatedItems = [...formData.items]
    updatedItems[index].quantity = newQuantity
    setFormData({ ...formData, items: updatedItems })
  }

  const calculateTotal = () => {
    return formData.items.reduce((total, item) => total + (item.price * item.quantity), 0)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!formData.customer || !formData.staff || !formData.table || formData.items.length === 0) {
      alert("Please fill all required fields and add at least one item")
      return
    }

    const orderData = {
      ...formData,
      total: calculateTotal()
    }
    
    onSubmit(orderData)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Customer Selection */}
        <div className="space-y-2">
          <Label htmlFor="customer">Customer *</Label>
          <Select
            value={formData.customer?.name || ""}
            onValueChange={(value) => {
              const customer = mockCustomers.find(c => c.name === value)
              setFormData({ ...formData, customer })
            }}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select customer" />
            </SelectTrigger>
            <SelectContent>
              {mockCustomers.map((customer) => (
                <SelectItem key={customer.id} value={customer.name}>
                  <div>
                    <p className="font-medium">{customer.name}</p>
                    <p className="text-sm text-slate-500">{customer.phone}</p>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Staff Selection */}
        <div className="space-y-2">
          <Label htmlFor="staff">Assigned Staff *</Label>
          <Select
            value={formData.staff?.name || ""}
            onValueChange={(value) => {
              const staff = mockStaff.find(s => s.name === value)
              setFormData({ ...formData, staff })
            }}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select staff" />
            </SelectTrigger>
            <SelectContent>
              {mockStaff.map((staff) => (
                <SelectItem key={staff.id} value={staff.name}>
                  <div>
                    <p className="font-medium">{staff.name}</p>
                    <p className="text-sm text-slate-500">{staff.role}</p>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Table Selection */}
        <div className="space-y-2">
          <Label htmlFor="table">Table *</Label>
          <Select
            value={formData.table}
            onValueChange={(value) => setFormData({ ...formData, table: value })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select table" />
            </SelectTrigger>
            <SelectContent>
              {tables.map((table) => (
                <SelectItem key={table} value={table}>
                  {table}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Status Selection */}
        <div className="space-y-2">
          <Label htmlFor="status">Status</Label>
          <Select
            value={formData.status}
            onValueChange={(value) => setFormData({ ...formData, status: value })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="preparing">Preparing</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Add Menu Items */}
      <Card>
        <CardHeader>
          <CardTitle>Add Menu Items</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <div className="flex-1">
              <Label htmlFor="menuItem">Menu Item</Label>
              <Select value={selectedMenuItem} onValueChange={setSelectedMenuItem}>
                <SelectTrigger>
                  <SelectValue placeholder="Select menu item" />
                </SelectTrigger>
                <SelectContent>
                  {mockMenuItems.map((item) => (
                    <SelectItem key={item.id} value={item.id.toString()}>
                      <div className="flex justify-between items-center w-full">
                        <span>{item.name}</span>
                        <span className="text-slate-500">${item.price}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="w-24">
              <Label htmlFor="quantity">Quantity</Label>
              <Input
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(parseInt(e.target.value))}
              />
            </div>
            <div className="flex items-end">
              <Button type="button" onClick={handleAddItem}>
                <Plus className="w-4 h-4 mr-2" />
                Add
              </Button>
            </div>
          </div>

          {/* Order Items List */}
          {formData.items.length > 0 && (
            <div className="space-y-2">
              <Label>Order Items</Label>
              <div className="space-y-2">
                {formData.items.map((item, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <p className="font-medium">{item.name}</p>
                      <p className="text-sm text-slate-500">${item.price} each</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => handleUpdateQuantity(index, parseInt(e.target.value))}
                        className="w-16"
                      />
                      <span className="font-medium">${(item.price * item.quantity).toFixed(2)}</span>
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        onClick={() => handleRemoveItem(index)}
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex justify-between items-center pt-4 border-t">
                <span className="text-lg font-semibold">Total:</span>
                <span className="text-xl font-bold">${calculateTotal().toFixed(2)}</span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Form Actions */}
      <div className="flex gap-4 justify-end">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">
          {order ? 'Update Order' : 'Create Order'}
        </Button>
      </div>
    </form>
  )
}
