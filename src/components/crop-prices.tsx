import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Input } from "./ui/input";
import { useLanguage } from "./language-context";
import { VoiceControls } from "./voice-controls";
import { TrendingUp, TrendingDown, Search, Filter } from "lucide-react";
import { useState } from "react";

interface CropPrice {
  id: string;
  crop: string;
  variety: string;
  currentPrice: number;
  previousPrice: number;
  unit: string;
  region: string;
  market: string;
  lastUpdated: string;
  trend: "up" | "down" | "stable";
}

const cropPrices: CropPrice[] = [
  {
    id: "1",
    crop: "Wheat",
    variety: "Durum",
    currentPrice: 2850,
    previousPrice: 2750,
    unit: "₹/quintal",
    region: "Punjab",
    market: "Ludhiana",
    lastUpdated: "2 hours ago",
    trend: "up"
  },
  {
    id: "2",
    crop: "Rice",
    variety: "Basmati",
    currentPrice: 4200,
    previousPrice: 4300,
    unit: "₹/quintal",
    region: "Haryana",
    market: "Karnal",
    lastUpdated: "1 hour ago",
    trend: "down"
  },
  {
    id: "3",
    crop: "Maize",
    variety: "Yellow",
    currentPrice: 1950,
    previousPrice: 1950,
    unit: "₹/quintal",
    region: "Uttar Pradesh",
    market: "Meerut",
    lastUpdated: "3 hours ago",
    trend: "stable"
  },
  {
    id: "4",
    crop: "Cotton",
    variety: "Medium Staple",
    currentPrice: 5800,
    previousPrice: 5650,
    unit: "₹/quintal",
    region: "Gujarat",
    market: "Rajkot",
    lastUpdated: "30 min ago",
    trend: "up"
  },
  {
    id: "5",
    crop: "Sugarcane",
    variety: "Regular",
    currentPrice: 320,
    previousPrice: 315,
    unit: "₹/quintal",
    region: "Maharashtra",
    market: "Pune",
    lastUpdated: "4 hours ago",
    trend: "up"
  },
  {
    id: "6",
    crop: "Soybean",
    variety: "Yellow",
    currentPrice: 4100,
    previousPrice: 4250,
    unit: "₹/quintal",
    region: "Madhya Pradesh",
    market: "Indore",
    lastUpdated: "1 hour ago",
    trend: "down"
  }
];

export function CropPrices() {
  const { t } = useLanguage();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRegion, setSelectedRegion] = useState("all");
  const [selectedCrop, setSelectedCrop] = useState("all");

  const handleVoiceSearch = (text: string) => {
    setSearchTerm(text);
  };

  const filteredPrices = cropPrices.filter(price => {
    const matchesSearch = price.crop.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         price.variety.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRegion = selectedRegion === "all" || price.region === selectedRegion;
    const matchesCrop = selectedCrop === "all" || price.crop === selectedCrop;
    
    return matchesSearch && matchesRegion && matchesCrop;
  });

  const getTrendIcon = (trend: "up" | "down" | "stable") => {
    if (trend === "up") return <TrendingUp className="h-4 w-4 text-green-600" />;
    if (trend === "down") return <TrendingDown className="h-4 w-4 text-red-600" />;
    return <div className="h-4 w-4 rounded-full bg-gray-400" />;
  };

  const getTrendColor = (trend: "up" | "down" | "stable") => {
    if (trend === "up") return "text-green-600";
    if (trend === "down") return "text-red-600";
    return "text-gray-600";
  };

  const getTrendText = (trend: "up" | "down" | "stable", currentPrice: number, previousPrice: number) => {
    if (trend === "up") return `+${currentPrice - previousPrice}`;
    if (trend === "down") return `${currentPrice - previousPrice}`;
    return t("prices.noChange");
  };

  const regions = Array.from(new Set(cropPrices.map(p => p.region)));
  const crops = Array.from(new Set(cropPrices.map(p => p.crop)));

  return (
    <div className="space-y-6 p-4">
      {/* Header */}
      <Card className="bg-gradient-to-r from-green-50 to-yellow-50 border-green-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-6 w-6 text-green-600" />
            {t("prices.marketPrices")}
          </CardTitle>
          <p className="text-sm text-muted-foreground">{t("prices.livePrices")}</p>
        </CardHeader>
      </Card>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="space-y-4">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={t("prices.searchCrops")}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <VoiceControls 
                onVoiceInput={handleVoiceSearch}
                showListening={true}
                showSpeaking={false}
                size="md"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <Select value={selectedRegion} onValueChange={setSelectedRegion}>
                <SelectTrigger>
                  <SelectValue placeholder={t("prices.selectRegion")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("prices.allRegions")}</SelectItem>
                  {regions.map(region => (
                    <SelectItem key={region} value={region}>{region}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={selectedCrop} onValueChange={setSelectedCrop}>
                <SelectTrigger>
                  <SelectValue placeholder={t("prices.selectCrop")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("prices.allCrops")}</SelectItem>
                  {crops.map(crop => (
                    <SelectItem key={crop} value={crop}>{crop}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Price List */}
      <div className="space-y-3">
        {filteredPrices.map((price) => {
          const priceText = `${price.crop} ${price.variety}, ${price.market}, ${price.region}. Current price: ${price.currentPrice} rupees per quintal. ${getTrendText(price.trend, price.currentPrice, price.previousPrice)}. Last updated ${price.lastUpdated}.`;
          
          return (
            <Card key={price.id} className="hover:shadow-md transition-shadow">
              <CardContent className="pt-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold">{price.crop}</h3>
                      <Badge variant="outline" className="text-xs">{price.variety}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{price.market}, {price.region}</p>
                    <p className="text-xs text-muted-foreground">{price.lastUpdated}</p>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-lg font-bold">{price.currentPrice.toLocaleString()}</span>
                        <span className="text-sm text-muted-foreground">{price.unit}</span>
                        {getTrendIcon(price.trend)}
                      </div>
                      <div className={`text-sm ${getTrendColor(price.trend)}`}>
                        {getTrendText(price.trend, price.currentPrice, price.previousPrice)}
                      </div>
                    </div>
                    
                    <VoiceControls 
                      textToRead={priceText}
                      showListening={false}
                      showSpeaking={true}
                      size="sm"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {filteredPrices.length === 0 && (
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-muted-foreground">{t("prices.noResults")}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}