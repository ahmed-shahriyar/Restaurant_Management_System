import { useEffect, useState } from "react"
import axios from "axios"
import { PageHeader } from "@/components/Common/PageHeader"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Search, Edit, Trash2, Users } from "lucide-react"

interface Staff {
  emp_id: number
  emp_name: string
  category: string
  salary: number
}

export default function Staff() {
  const [staff, setStaff] = useState<Staff[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [newStaff, setNewStaff] = useState({ emp_name: "", category: "", salary: "" })

  const categories = ["waiter", "chef", "cashier", "manager"]

  useEffect(() => {
    fetchStaff()
  }, [])

  const fetchStaff = async () => {
    try {
      const res = await axios.get("http://localhost:5000/staff")
      setStaff(res.data)
    } catch (err) {
        if (axios.isAxiosError(err)) {
    console.error("Axios error:", err.message)
    console.error("Response:", err.response?.data)
  } else {
    console.error("Unknown error:", err)
  }
    }
    
  }

  const handleAddStaff = async () => {
    if (newStaff.emp_name && newStaff.category && newStaff.salary) {
      try {
        const newMember = {
          emp_id: Date.now(), // assuming backend allows manual ID; remove if auto-increment
          emp_name: newStaff.emp_name,
          category: newStaff.category,
          salary: parseFloat(newStaff.salary),
        }
        await axios.post("http://localhost:5000/staff", newMember)
        fetchStaff()
        setNewStaff({ emp_name: "", category: "", salary: "" })
      } catch (err) {
        console.error("Failed to add staff", err)
      }
    }
  }

  const handleDelete = async (id: number) => {
    try {
      await axios.delete(`http://localhost:5000/staff/${id}`)
      fetchStaff()
    } catch (err) {
      console.error("Failed to delete staff", err)
    }
  }

  const getCategoryColor = (category: string) => {
    const colors = {
      waiter: "bg-blue-100 text-blue-800",
      chef: "bg-green-100 text-green-800", 
      cashier: "bg-purple-100 text-purple-800",
      manager: "bg-orange-100 text-orange-800"
    }
    return colors[category as keyof typeof colors] || "bg-gray-100 text-gray-800"
  }

  const filteredStaff = staff.filter(member => {
    const matchesSearch = member.emp_name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === "all" || member.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Staff Management" 
        description="Manage your restaurant staff and their information"
      >
        <Dialog>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
              <Plus className="w-4 h-4 mr-2" />
              Add Staff
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Staff Member</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  value={newStaff.emp_name}
                  onChange={(e) => setNewStaff({...newStaff, emp_name: e.target.value})}
                  placeholder="Enter staff name"
                />
              </div>
              <div>
                <Label htmlFor="category">Category</Label>
                <Select value={newStaff.category} onValueChange={(value) => setNewStaff({...newStaff, category: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map(cat => (
                      <SelectItem key={cat} value={cat}>{cat.charAt(0).toUpperCase() + cat.slice(1)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="salary">Salary</Label>
                <Input
                  id="salary"
                  type="number"
                  value={newStaff.salary}
                  onChange={(e) => setNewStaff({...newStaff, salary: e.target.value})}
                  placeholder="Enter salary"
                />
              </div>
              <Button onClick={handleAddStaff} className="w-full">
                Add Staff Member
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </PageHeader>

      {/* Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search staff..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map(cat => (
                  <SelectItem key={cat} value={cat}>{cat.charAt(0).toUpperCase() + cat.slice(1)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Staff Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredStaff.map((member) => (
          <Card key={member.emp_id} className="hover:shadow-lg transition-shadow duration-300">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" className="h-8 w-8 p-0">
                    <Edit className="w-3 h-3" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
                    onClick={() => handleDelete(member.emp_id)}
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <CardTitle className="text-lg font-semibold text-slate-900">
                    {member.emp_name}
                  </CardTitle>
                  <p className="text-sm text-slate-600">ID: {member.emp_id}</p>
                </div>
                <div className="flex items-center justify-between">
                  <Badge className={getCategoryColor(member.category)}>
                    {member.category.charAt(0).toUpperCase() + member.category.slice(1)}
                  </Badge>
                  <p className="font-semibold text-slate-900">
                    ${member.salary.toLocaleString()}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredStaff.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <Users className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-900 mb-2">No staff found</h3>
            <p className="text-slate-600">Try adjusting your search or filter criteria.</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
