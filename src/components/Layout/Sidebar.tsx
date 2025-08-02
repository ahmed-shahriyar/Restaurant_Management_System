
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar"
import { 
  Home, 
  Users, 
  UserCheck, 
  UtensilsCrossed, 
  ShoppingCart, 
  Receipt, 
  BarChart3,
  Settings
} from "lucide-react"
import { useLocation, Link } from "react-router-dom"

const menuItems = [
  {
    title: "Dashboard",
    url: "/",
    icon: Home,
  },
  {
    title: "Staff Management",
    url: "/staff",
    icon: Users,
  },
  {
    title: "Customer Management", 
    url: "/customers",
    icon: UserCheck,
  },
  {
    title: "Menu Management",
    url: "/menu",
    icon: UtensilsCrossed,
  },
  {
    title: "Order Management",
    url: "/orders",
    icon: ShoppingCart,
  },
  {
    title: "Billing",
    url: "/billing",
    icon: Receipt,
  },
  {
    title: "Reports",
    url: "/reports", 
    icon: BarChart3,
  }
]

export function AppSidebar() {
  const location = useLocation()

  return (
    <Sidebar className="border-r bg-gradient-to-b from-slate-50 to-slate-100">
      <SidebarHeader className="border-b bg-white/50 backdrop-blur-sm">
        <div className="flex items-center gap-2 px-4 py-2">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
            <UtensilsCrossed className="w-4 h-4 text-white" />
          </div>
          <div>
            <h2 className="font-bold text-lg text-slate-800">RestoPOS</h2>
            <p className="text-xs text-slate-500">Restaurant Management</p>
          </div>
        </div>
      </SidebarHeader>
      
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-slate-600 font-medium">
            Main Menu
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton 
                    asChild 
                    className={`hover:bg-blue-50 hover:text-blue-700 transition-colors ${
                      location.pathname === item.url ? 'bg-blue-100 text-blue-700 border-r-2 border-blue-600' : ''
                    }`}
                  >
                    <Link to={item.url} className="flex items-center gap-3">
                      <item.icon className="w-4 h-4" />
                      <span className="font-medium">{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      
      <SidebarFooter className="border-t bg-white/50 backdrop-blur-sm">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton className="hover:bg-slate-100">
              <Settings className="w-4 h-4" />
              <span>Settings</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
