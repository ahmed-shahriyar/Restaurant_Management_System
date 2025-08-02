
import { useState } from "react"
import { PageHeader } from "@/components/Common/PageHeader"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plus, Search, Edit, Trash2, UtensilsCrossed } from "lucide-react"
import { MenuItemForm } from "@/components/Menu/MenuItemForm"
import { MenuItemCard } from "@/components/Menu/MenuItemCard"

// Mock data for menu items
const mockMenuItems = [
  {
    id: 1,
    name: "Margherita Pizza",
    description: "Fresh tomatoes, mozzarella, basil",
    price: 18.99,
    category: "main-dish",
    image: "https://images.unsplash.com/photo-1618160702438-9b02ab6515c9?w=400&h=300&fit=crop",
    available: true
  },
  {
    id: 2,
    name: "Caesar Salad",
    description: "Crisp romaine, parmesan, croutons",
    price: 12.99,
    category: "salad",
    image: "https://images.unsplash.com/photo-1721322800607-8c38375eef04?w=400&h=300&fit=crop",
    available: true
  },
  {
    id: 3,
    name: "Chocolate Cake",
    description: "Rich chocolate cake with ganache",
    price: 8.99,
    category: "dessert",
    image: "https://images.unsplash.com/photo-1465146344425-f00d5f5c8f07?w=400&h=300&fit=crop",
    available: false
  },
  {
    id: 4,
    name: "Fresh Orange Juice",
    description: "Freshly squeezed orange juice",
    price: 4.99,
    category: "beverage",
    image: "https://images.unsplash.com/photo-1500673922987-e212871fec22?w=400&h=300&fit=crop",
    available: true
  }
]

const categories = [
  { id: "all", name: "All Items", count: mockMenuItems.length },
  { id: "main-dish", name: "Main Dishes", count: 1 },
  { id: "salad", name: "Salads", count: 1 },
  { id: "dessert", name: "Desserts", count: 1 },
  { id: "beverage", name: "Beverages", count: 1 }
]

export default function Menu() {
  const [menuItems, setMenuItems] = useState(mockMenuItems)
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [searchTerm, setSearchTerm] = useState("")
  const [showForm, setShowForm] = useState(false)
  const [editingItem, setEditingItem] = useState(null)

  const filteredItems = menuItems.filter(item => {
    const matchesCategory = selectedCategory === "all" || item.category === selectedCategory
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesCategory && matchesSearch
  })

  const handleAddItem = (itemData) => {
    const newItem = {
      id: Date.now(),
      ...itemData,
      image: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=400&h=300&fit=crop"
    }
    setMenuItems([...menuItems, newItem])
    setShowForm(false)
  }

  const handleEditItem = (itemData) => {
    setMenuItems(menuItems.map(item => 
      item.id === editingItem.id ? { ...item, ...itemData } : item
    ))
    setEditingItem(null)
    setShowForm(false)
  }

  const handleDeleteItem = (id) => {
    setMenuItems(menuItems.filter(item => item.id !== id))
  }

  const handleToggleAvailability = (id) => {
    setMenuItems(menuItems.map(item =>
      item.id === id ? { ...item, available: !item.available } : item
    ))
  }

  const openEditForm = (item) => {
    setEditingItem(item)
    setShowForm(true)
  }

  const closeForm = () => {
    setShowForm(false)
    setEditingItem(null)
  }

  return (
    <div>
      <PageHeader
        title="Menu Management"
        description="Manage your restaurant's menu items, categories, and pricing"
      >
        <Button onClick={() => setShowForm(true)} className="bg-blue-600 hover:bg-blue-700">
          <Plus className="w-4 h-4 mr-2" />
          Add Menu Item
        </Button>
      </PageHeader>

      {showForm && (
        <MenuItemForm
          item={editingItem}
          onSubmit={editingItem ? handleEditItem : handleAddItem}
          onCancel={closeForm}
        />
      )}

      <div className="space-y-6">
        {/* Search Bar */}
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
          <Input
            placeholder="Search menu items..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
          <TabsList className="grid grid-cols-2 lg:grid-cols-5 w-full lg:w-auto">
            {categories.map((category) => (
              <TabsTrigger key={category.id} value={category.id} className="flex items-center gap-2">
                <span>{category.name}</span>
                <Badge variant="secondary" className="text-xs">
                  {category.count}
                </Badge>
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value={selectedCategory} className="mt-6">
            {filteredItems.length === 0 ? (
              <Card className="p-12 text-center">
                <UtensilsCrossed className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-slate-600 mb-2">No menu items found</h3>
                <p className="text-slate-500">
                  {searchTerm ? "Try adjusting your search terms" : "Add your first menu item to get started"}
                </p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredItems.map((item) => (
                  <MenuItemCard
                    key={item.id}
                    item={item}
                    onEdit={() => openEditForm(item)}
                    onDelete={() => handleDeleteItem(item.id)}
                    onToggleAvailability={() => handleToggleAvailability(item.id)}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
