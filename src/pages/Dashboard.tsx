import { useState, useEffect } from "react";
import { PageHeader } from "@/components/Common/PageHeader";
import { StatsCard } from "@/components/Dashboard/StatsCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, UserCheck, UtensilsCrossed, ShoppingCart, Receipt, TrendingUp } from "lucide-react";

export default function Dashboard() {
  const [totalStaff, setTotalStaff] = useState(0);
  const [activeCustomers, setActiveCustomers] = useState(0);
  const [menuItems, setMenuItems] = useState(0);
  const [todaysOrders, setTodaysOrders] = useState(0);
  const [recentOrders, setRecentOrders] = useState([]);
  const [topItems, setTopItems] = useState([]);

  useEffect(() => {
    // Fetch Total Staff
    fetch("/api/stats/total-staff")
      .then((res) => res.json())
      .then((data) => setTotalStaff(data.totalStaff))
      .catch(() => setTotalStaff(0));

    // Fetch Active Customers
    fetch("/api/stats/active-customers")
      .then((res) => res.json())
      .then((data) => setActiveCustomers(data.activeCustomers))
      .catch(() => setActiveCustomers(0));

    // Fetch Menu Items count
    fetch("/api/stats/menu-items")
      .then((res) => res.json())
      .then((data) => setMenuItems(data.menuItems))
      .catch(() => setMenuItems(0));

    // Fetch Today's Orders count
    fetch("/api/stats/todays-orders")
      .then((res) => res.json())
      .then((data) => setTodaysOrders(data.todaysOrders))
      .catch(() => setTodaysOrders(0));

    // Fetch Recent Orders
    fetch("/api/orders/recent")
      .then((res) => res.json())
      .then((data) => setRecentOrders(data))
      .catch(() => setRecentOrders([]));

    // Fetch Top Selling Items
    fetch("/api/items/top-selling")
      .then((res) => res.json())
      .then((data) => setTopItems(data))
      .catch(() => setTopItems([]));
  }, []);

  return (
    <div className="space-y-8">
      <PageHeader title="Dashboard" description="Welcome to your restaurant management system" />

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total Staff"
          value={totalStaff}
          change="+2 this month"
          icon={Users}
          trend="up"
          className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200"
        />
        <StatsCard
          title="Active Customers"
          value={activeCustomers}
          change="+12% from last month"
          icon={UserCheck}
          trend="up"
          className="bg-gradient-to-br from-green-50 to-green-100 border-green-200"
        />
        <StatsCard
          title="Menu Items"
          value={menuItems}
          change="5 new items"
          icon={UtensilsCrossed}
          trend="up"
          className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200"
        />
        <StatsCard
          title="Today's Orders"
          value={todaysOrders}
          change="+8% from yesterday"
          icon={ShoppingCart}
          trend="up"
          className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200"
        />
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Receipt className="w-5 h-5" />
              Recent Orders
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentOrders.length === 0 && <p>No recent orders found.</p>}
              {recentOrders.map((order) => (
                <div
                  key={order.Order_ID}
                  className="flex items-center justify-between p-3 bg-slate-50 rounded-lg"
                >
                  <div>
                    <p className="font-medium text-slate-900">{`#${order.Order_ID}`}</p>
                    <p className="text-sm text-slate-600">{order.customerName}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-slate-900">${parseFloat(order.amount).toFixed(2)}</p>
                    <span
                      className={`text-xs px-2 py-1 rounded-full ${
                        order.Status === "Completed"
                          ? "bg-green-100 text-green-800"
                          : order.Status === "Preparing"
                          ? "bg-yellow-100 text-yellow-800"
                          : order.Status === "Served"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {order.Status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Top Selling Items Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Top Selling Items
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topItems.length === 0 && <p>No data available.</p>}
              {topItems.map((item, index) => (
                <div
                  key={item.name}
                  className="flex items-center gap-4 p-3 bg-slate-50 rounded-lg"
                >
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-slate-900">{item.name}</p>
                    <p className="text-sm text-slate-600">{item.orders} orders</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-slate-900">{item.revenue}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
