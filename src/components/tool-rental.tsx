import { useState, useEffect } from "react";
import { useLanguage } from "./language-context";
import { VoiceControls } from "./voice-controls";
import { useVoiceService } from "./voice-service";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Calendar } from "./ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { Switch } from "./ui/switch";
import { Label } from "./ui/label";
import { Separator } from "./ui/separator";
import { Alert, AlertDescription } from "./ui/alert";
import { 
  Search, 
  Filter, 
  MapPin, 
  Star, 
  Clock, 
  Calendar as CalendarIcon,
  Truck,
  User,
  Phone,
  CreditCard,
  CheckCircle,
  AlertCircle,
  Settings,
  Wrench,
  Fuel
} from "lucide-react";

// Simple date formatter function
const formatDate = (date: Date): string => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 
                  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const day = date.getDate();
  const month = months[date.getMonth()];
  const year = date.getFullYear();
  return `${month} ${day.toString().padStart(2, '0')}, ${year}`;
};

interface Tool {
  id: string;
  name: string;
  category: string;
  description: string;
  owner: string;
  location: string;
  distance: number;
  pricePerDay: number;
  pricePerHour?: number;
  rating: number;
  reviews: number;
  status: 'available' | 'rented' | 'maintenance' | 'reserved';
  image: string;
  specifications: Record<string, string>;
  contactPhone: string;
  availableDates: Date[];
}

interface Booking {
  id: string;
  toolId: string;
  toolName: string;
  startDate: Date;
  endDate: Date;
  totalCost: number;
  status: 'upcoming' | 'active' | 'completed' | 'cancelled';
  pickupMethod: 'pickup' | 'delivery';
  paymentMethod: 'cash' | 'digital';
  ownerContact: string;
}

export function ToolRental() {
  const { t } = useLanguage();
  const { speak, isSupported: voiceSupported } = useVoiceService();
  
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedLocation, setSelectedLocation] = useState("all");
  const [selectedTool, setSelectedTool] = useState<Tool | null>(null);
  const [showBookingDialog, setShowBookingDialog] = useState(false);
  const [startDate, setStartDate] = useState<Date | undefined>(new Date());
  const [endDate, setEndDate] = useState<Date | undefined>(new Date());
  const [deliveryRequested, setDeliveryRequested] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'digital'>('cash');
  const [activeTab, setActiveTab] = useState("browse");

  // Mock data for tools
  const mockTools: Tool[] = [
    {
      id: "1",
      name: "Mahindra 475 DI Tractor",
      category: "tractors",
      description: "42 HP tractor ideal for medium-scale farming operations",
      owner: "Rajesh Kumar",
      location: "Rajkot, Gujarat",
      distance: 2.5,
      pricePerDay: 1500,
      pricePerHour: 200,
      rating: 4.8,
      reviews: 24,
      status: "available",
      image: "https://images.unsplash.com/photo-1685474442734-bb453f03060d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx0cmFjdG9yJTIwZmFybWluZyUyMGVxdWlwbWVudHxlbnwxfHx8fDE3NTg0ODM5MTZ8MA&ixlib=rb-4.1.0&q=80&w=1080",
      specifications: { "Power": "42 HP", "Engine": "Diesel", "Transmission": "8 Forward + 2 Reverse" },
      contactPhone: "+91 98765 43210",
      availableDates: []
    },
    {
      id: "2", 
      name: "John Deere Combine Harvester",
      category: "harvesters",
      description: "Advanced combine harvester for wheat, rice, and corn",
      owner: "Suresh Patel",
      location: "Anand, Gujarat",
      distance: 8.2,
      pricePerDay: 3500,
      rating: 4.9,
      reviews: 18,
      status: "available",
      image: "https://images.unsplash.com/photo-1689150396762-65ed008390cf?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoYXJ2ZXN0ZXIlMjBmYXJtJTIwbWFjaGluZXJ5fGVufDF8fHx8MTc1ODU1OTQ5MXww&ixlib=rb-4.1.0&q=80&w=1080",
      specifications: { "Capacity": "5 tons/hour", "Cutting Width": "12 feet", "Grain Tank": "4500L" },
      contactPhone: "+91 99888 77665",
      availableDates: []
    },
    {
      id: "3",
      name: "Tata Ace Gold Water Tanker",
      category: "pumps",
      description: "Mobile water tanker for irrigation and field watering",
      owner: "Mohan Singh",
      location: "Gandhinagar, Gujarat",
      distance: 5.7,
      pricePerDay: 800,
      pricePerHour: 120,
      rating: 4.6,
      reviews: 31,
      status: "available",
      image: "https://images.unsplash.com/photo-1758522965616-2bcea53f0eba?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhZ3JpY3VsdHVyYWwlMjBzcHJheWVyJTIwZXF1aXBtZW50fGVufDF8fHx8MTc1ODU1OTQ5NHww&ixlib=rb-4.1.0&q=80&w=1080",
      specifications: { "Capacity": "1000L", "Pump Rate": "100L/min", "Range": "50m" },
      contactPhone: "+91 97654 32108",
      availableDates: []
    },
    {
      id: "4",
      name: "Rotavator 7 feet",
      category: "cultivators", 
      description: "Heavy-duty rotavator for soil preparation",
      owner: "Vikram Chauhan",
      location: "Junagadh, Gujarat",
      distance: 12.1,
      pricePerDay: 600,
      rating: 4.7,
      reviews: 15,
      status: "rented",
      image: "https://images.unsplash.com/photo-1685474442734-bb453f03060d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx0cmFjdG9yJTIwZmFybWluZyUyMGVxdWlwbWVudHxlbnwxfHx8fDE3NTg0ODM5MTZ8MA&ixlib=rb-4.1.0&q=80&w=1080",
      specifications: { "Working Width": "7 feet", "Depth": "8 inches", "PTO RPM": "540" },
      contactPhone: "+91 96543 21087",
      availableDates: []
    }
  ];

  // Mock bookings data
  const mockBookings: Booking[] = [
    {
      id: "B001",
      toolId: "1",
      toolName: "Mahindra 475 DI Tractor",
      startDate: new Date(Date.now() + 86400000), // Tomorrow
      endDate: new Date(Date.now() + 259200000), // 3 days from now
      totalCost: 4500,
      status: "upcoming",
      pickupMethod: "pickup",
      paymentMethod: "digital",
      ownerContact: "+91 98765 43210"
    }
  ];

  const categories = [
    "all", "tractors", "harvesters", "plows", "seeders", 
    "sprayers", "cultivators", "generators", "pumps", "other"
  ];

  const locations = [
    "all", "Rajkot", "Anand", "Gandhinagar", "Junagadh", "Bhavnagar"
  ];

  const filteredTools = mockTools.filter(tool => {
    const matchesSearch = tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         tool.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "all" || tool.category === selectedCategory;
    const matchesLocation = selectedLocation === "all" || 
                           tool.location.toLowerCase().includes(selectedLocation.toLowerCase());
    
    return matchesSearch && matchesCategory && matchesLocation;
  });

  const getStatusColor = (status: Tool['status']) => {
    switch (status) {
      case 'available': return 'bg-green-100 text-green-800';
      case 'rented': return 'bg-red-100 text-red-800';
      case 'maintenance': return 'bg-yellow-100 text-yellow-800';
      case 'reserved': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const calculateTotalCost = () => {
    if (!selectedTool || !startDate || !endDate) return 0;
    
    const days = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    const toolCost = days * selectedTool.pricePerDay;
    const deliveryCost = deliveryRequested ? 200 : 0;
    
    return toolCost + deliveryCost;
  };

  const handleBooking = () => {
    if (!selectedTool || !startDate || !endDate) return;
    
    // Simulate booking creation
    console.log("Booking created:", {
      toolId: selectedTool.id,
      startDate,
      endDate,
      totalCost: calculateTotalCost(),
      pickupMethod: deliveryRequested ? "delivery" : "pickup",
      paymentMethod
    });
    
    setShowBookingDialog(false);
    setSelectedTool(null);
    
    // Speak confirmation
    if (voiceSupported) {
      speak(t('tools.bookingConfirmed') || "Booking confirmed successfully!");
    }
  };

  const handleVoiceInput = (command: string) => {
    const lowerCommand = command.toLowerCase();
    
    if (lowerCommand.includes('search') || lowerCommand.includes('find')) {
      const toolType = lowerCommand.includes('tractor') ? 'tractors' :
                      lowerCommand.includes('harvester') ? 'harvesters' :
                      lowerCommand.includes('pump') ? 'pumps' : 'all';
      setSelectedCategory(toolType);
    } else if (lowerCommand.includes('book') || lowerCommand.includes('rent')) {
      if (filteredTools.length > 0) {
        setSelectedTool(filteredTools[0]);
        setShowBookingDialog(true);
      }
    }
  };

  return (
    <div className="min-h-screen bg-orange-50 p-4">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-green-800">{t('tools.title')}</h1>
            <p className="text-muted-foreground">{t('tools.subtitle')}</p>
          </div>
          {voiceSupported && (
            <VoiceControls 
              onVoiceInput={handleVoiceInput}
              showListening={true}
              showSpeaking={false}
            />
          )}
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col gap-3 mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={t('tools.searchTools')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <div className="flex gap-2">
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="flex-1">
                <SelectValue placeholder={t('tools.filterByType')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('tools.allTypes')}</SelectItem>
                {categories.slice(1).map(category => (
                  <SelectItem key={category} value={category}>
                    {t(`tools.categories.${category}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Select value={selectedLocation} onValueChange={setSelectedLocation}>
              <SelectTrigger className="flex-1">
                <SelectValue placeholder={t('tools.filterByLocation')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('tools.allLocations')}</SelectItem>
                {locations.slice(1).map(location => (
                  <SelectItem key={location} value={location}>
                    {location}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="browse">{t('tools.browseTools')}</TabsTrigger>
          <TabsTrigger value="bookings">{t('tools.myBookings')}</TabsTrigger>
        </TabsList>

        {/* Browse Tools Tab */}
        <TabsContent value="browse" className="space-y-4">
          {filteredTools.length === 0 ? (
            <Card>
              <CardContent className="p-6 text-center">
                <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">{t('tools.noResults')}</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {filteredTools.map((tool) => (
                <Card key={tool.id} className="overflow-hidden">
                  <div className="flex">
                    <div className="w-24 h-24 flex-shrink-0">
                      <ImageWithFallback
                        src={tool.image}
                        alt={tool.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    
                    <div className="flex-1 p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-medium text-green-800">{tool.name}</h3>
                          <p className="text-sm text-muted-foreground mb-2">{tool.description}</p>
                          
                          <div className="flex items-center gap-4 text-sm text-muted-foreground mb-2">
                            <div className="flex items-center gap-1">
                              <User className="h-3 w-3" />
                              {tool.owner}
                            </div>
                            <div className="flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {tool.distance}km {t('tools.distance')}
                            </div>
                            <div className="flex items-center gap-1">
                              <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                              {tool.rating} ({tool.reviews})
                            </div>
                          </div>
                          
                          <div className="flex items-center justify-between">
                            <div>
                              <span className="font-medium text-green-600">₹{tool.pricePerDay}</span>
                              <span className="text-sm text-muted-foreground"> {t('tools.perDay')}</span>
                              {tool.pricePerHour && (
                                <span className="text-sm text-muted-foreground ml-2">
                                  | ₹{tool.pricePerHour} {t('tools.perHour')}
                                </span>
                              )}
                            </div>
                            
                            <Badge className={getStatusColor(tool.status)}>
                              {t(`tools.status.${tool.status}`)}
                            </Badge>
                          </div>
                        </div>
                        
                        <div className="ml-4 flex flex-col gap-2">
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button variant="outline" size="sm">
                                <Settings className="h-4 w-4 mr-1" />
                                Details
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-md">
                              <DialogHeader>
                                <DialogTitle>{tool.name}</DialogTitle>
                                <DialogDescription>{tool.description}</DialogDescription>
                              </DialogHeader>
                              
                              <div className="space-y-4">
                                <div>
                                  <h4 className="font-medium mb-2">{t('tools.specifications')}</h4>
                                  <div className="space-y-1">
                                    {Object.entries(tool.specifications).map(([key, value]) => (
                                      <div key={key} className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">{key}:</span>
                                        <span>{value}</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                                
                                <Separator />
                                
                                <div className="flex items-center gap-2">
                                  <Phone className="h-4 w-4" />
                                  <span className="text-sm">{tool.contactPhone}</span>
                                </div>
                              </div>
                            </DialogContent>
                          </Dialog>
                          
                          {tool.status === 'available' && (
                            <Button 
                              size="sm"
                              onClick={() => {
                                setSelectedTool(tool);
                                setShowBookingDialog(true);
                              }}
                            >
                              {t('tools.bookNow')}
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* My Bookings Tab */}
        <TabsContent value="bookings" className="space-y-4">
          {mockBookings.length === 0 ? (
            <Card>
              <CardContent className="p-6 text-center">
                <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">{t('tools.noBookings')}</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {mockBookings.map((booking) => (
                <Card key={booking.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base">{booking.toolName}</CardTitle>
                      <Badge className={
                        booking.status === 'active' ? 'bg-green-100 text-green-800' :
                        booking.status === 'upcoming' ? 'bg-blue-100 text-blue-800' :
                        booking.status === 'completed' ? 'bg-gray-100 text-gray-800' :
                        'bg-red-100 text-red-800'
                      }>
                        {booking.status}
                      </Badge>
                    </div>
                    <CardDescription>
                      {t('tools.bookingId')}: {booking.id}
                    </CardDescription>
                  </CardHeader>
                  
                  <CardContent className="space-y-3">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">{t('tools.startDate')}:</span>
                        <p>{formatDate(booking.startDate)}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">{t('tools.endDate')}:</span>
                        <p>{formatDate(booking.endDate)}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">{t('tools.totalCost')}:</span>
                        <p className="font-medium">₹{booking.totalCost}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">{t('tools.pickupOption')}:</span>
                        <p>{booking.pickupMethod === 'delivery' ? t('tools.delivery') : t('tools.pickup')}</p>
                      </div>
                    </div>
                    
                    <div className="flex gap-2 pt-2">
                      <Button variant="outline" size="sm">
                        <Phone className="h-4 w-4 mr-1" />
                        {t('tools.contactOwner')}
                      </Button>
                      
                      {booking.status === 'active' && (
                        <Button variant="outline" size="sm">
                          {t('tools.extendRental')}
                        </Button>
                      )}
                      
                      {booking.status === 'completed' && (
                        <Button variant="outline" size="sm">
                          <Star className="h-4 w-4 mr-1" />
                          {t('tools.rateExperience')}
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Booking Dialog */}
      <Dialog open={showBookingDialog} onOpenChange={setShowBookingDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{t('tools.bookNow')}</DialogTitle>
            <DialogDescription>
              {selectedTool?.name}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            {/* Date Selection */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>{t('tools.startDate')}</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-start">
                      <CalendarIcon className="h-4 w-4 mr-2" />
                      {startDate ? formatDate(startDate).split(',')[0] : 'Select'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={startDate}
                      onSelect={setStartDate}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
              
              <div>
                <Label>{t('tools.endDate')}</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-start">
                      <CalendarIcon className="h-4 w-4 mr-2" />
                      {endDate ? formatDate(endDate).split(',')[0] : 'Select'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={endDate}
                      onSelect={setEndDate}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
            
            {/* Pickup/Delivery Option */}
            <div className="flex items-center justify-between">
              <Label htmlFor="delivery">{t('tools.delivery')}</Label>
              <Switch
                id="delivery"
                checked={deliveryRequested}
                onCheckedChange={setDeliveryRequested}
              />
            </div>
            
            {deliveryRequested && (
              <Alert>
                <Truck className="h-4 w-4" />
                <AlertDescription>
                  {t('tools.deliveryFee')}: ₹200
                </AlertDescription>
              </Alert>
            )}
            
            {/* Payment Method */}
            <div>
              <Label>{t('tools.paymentMethod')}</Label>
              <Select value={paymentMethod} onValueChange={(value: 'cash' | 'digital') => setPaymentMethod(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cash">{t('tools.cash')}</SelectItem>
                  <SelectItem value="digital">{t('tools.digital')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            {/* Total Cost */}
            <div className="bg-green-50 p-3 rounded-lg">
              <div className="flex justify-between items-center">
                <span className="font-medium">{t('tools.totalCost')}:</span>
                <span className="font-bold text-green-600">₹{calculateTotalCost()}</span>
              </div>
            </div>
            
            {/* Confirm Button */}
            <Button onClick={handleBooking} className="w-full">
              <CheckCircle className="h-4 w-4 mr-2" />
              {t('tools.confirmBooking')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}