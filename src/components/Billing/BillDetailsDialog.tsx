
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { User, Users, Calendar, DollarSign, Receipt, Printer } from "lucide-react"

interface BillDetailsDialogProps {
  bill: any
  open: boolean
  onOpenChange: (open: boolean) => void
}

const statusColors = {
  paid: "bg-green-100 text-green-800",
  pending: "bg-yellow-100 text-yellow-800",
  cancelled: "bg-red-100 text-red-800"
}

export function BillDetailsDialog({ bill, open, onOpenChange }: BillDetailsDialogProps) {
  if (!bill) return null

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const handlePrint = () => {
    window.print()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>Invoice - {bill.billNumber}</span>
            <div className="flex items-center gap-2">
              <Badge className={statusColors[bill.status]}>
                {bill.status.charAt(0).toUpperCase() + bill.status.slice(1)}
              </Badge>
              <Button size="sm" variant="outline" onClick={handlePrint}>
                <Printer className="w-4 h-4 mr-2" />
                Print
              </Button>
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Restaurant Header */}
          <div className="text-center border-b pb-4">
            <h2 className="text-2xl font-bold">RestoPOS</h2>
            <p className="text-slate-600">Restaurant Management System</p>
            <p className="text-sm text-slate-500">123 Restaurant Street, Food City</p>
          </div>

          {/* Bill Info */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-slate-500" />
                <div>
                  <p className="text-sm text-slate-500">Customer</p>
                  <p className="font-medium">{bill.customer.name}</p>
                  <p className="text-sm text-slate-500">{bill.customer.phone}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-slate-500" />
                <div>
                  <p className="text-sm text-slate-500">Served By</p>
                  <p className="font-medium">{bill.staff.name}</p>
                  <p className="text-sm text-slate-500">{bill.staff.role}</p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Receipt className="w-4 h-4 text-slate-500" />
                <div>
                  <p className="text-sm text-slate-500">Order Number</p>
                  <p className="font-medium">{bill.orderNumber}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-slate-500" />
                <div>
                  <p className="text-sm text-slate-500">Date & Time</p>
                  <p className="font-medium">{formatDate(bill.createdAt)}</p>
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Bill Items */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Order Details</h3>
            <div className="space-y-2">
              <div className="flex justify-between text-sm font-medium text-slate-600 border-b pb-2">
                <span>Item</span>
                <span>Qty</span>
                <span>Price</span>
                <span>Total</span>
              </div>
              {bill.items.map((item, index) => (
                <div key={index} className="flex justify-between items-center py-2">
                  <div className="flex-1">
                    <p className="font-medium">{item.name}</p>
                  </div>
                  <div className="w-16 text-center">
                    <p>{item.quantity}</p>
                  </div>
                  <div className="w-20 text-right">
                    <p>${item.price.toFixed(2)}</p>
                  </div>
                  <div className="w-20 text-right">
                    <p className="font-medium">${(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                </div>
              ))}
            </div>

            <Separator />

            {/* Bill Summary */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span>Subtotal:</span>
                <span>${bill.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Tax (8%):</span>
                <span>${bill.tax.toFixed(2)}</span>
              </div>
              <Separator />
              <div className="flex justify-between items-center text-lg font-semibold">
                <span>Total:</span>
                <span className="flex items-center gap-1">
                  <DollarSign className="w-4 h-4" />
                  {bill.total.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm text-slate-600">
                <span>Payment Method:</span>
                <span className="capitalize">{bill.paymentMethod}</span>
              </div>
            </div>
          </div>

          <Separator />

          <div className="text-center text-sm text-slate-500">
            <p>Thank you for dining with us!</p>
            <p>Please visit us again soon.</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
