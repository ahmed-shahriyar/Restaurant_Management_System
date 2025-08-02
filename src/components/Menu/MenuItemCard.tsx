
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Edit, Trash2, ToggleLeft, ToggleRight } from "lucide-react"

interface MenuItemCardProps {
  item: {
    id: number
    name: string
    description: string
    price: number
    category: string
    image: string
    available: boolean
  }
  onEdit: () => void
  onDelete: () => void
  onToggleAvailability: () => void
}

const categoryLabels = {
  "main-dish": "Main Dish",
  "salad": "Salad",
  "dessert": "Dessert",
  "beverage": "Beverage",
  "appetizer": "Appetizer"
}

export function MenuItemCard({ item, onEdit, onDelete, onToggleAvailability }: MenuItemCardProps) {
  return (
    <Card className={`hover:shadow-lg transition-shadow ${!item.available ? 'opacity-75' : ''}`}>
      <div className="aspect-video relative overflow-hidden rounded-t-lg">
        <img
          src={item.image}
          alt={item.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute top-2 right-2 flex gap-1">
          <Badge variant={item.available ? "default" : "secondary"}>
            {item.available ? "Available" : "Unavailable"}
          </Badge>
          <Badge variant="outline">
            {categoryLabels[item.category] || item.category}
          </Badge>
        </div>
      </div>
      
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-semibold text-lg leading-tight">{item.name}</h3>
          <span className="text-lg font-bold text-blue-600">${item.price}</span>
        </div>
        
        <p className="text-slate-600 text-sm mb-4 line-clamp-2">{item.description}</p>
        
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={onEdit} className="flex-1">
            <Edit className="w-3 h-3 mr-1" />
            Edit
          </Button>
          
          <Button 
            size="sm" 
            variant="outline" 
            onClick={onToggleAvailability}
            className="flex-1"
          >
            {item.available ? (
              <>
                <ToggleRight className="w-3 h-3 mr-1" />
                Disable
              </>
            ) : (
              <>
                <ToggleLeft className="w-3 h-3 mr-1" />
                Enable
              </>
            )}
          </Button>
          
          <Button size="sm" variant="destructive" onClick={onDelete}>
            <Trash2 className="w-3 h-3" />
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
