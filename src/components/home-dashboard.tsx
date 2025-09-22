import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { useLanguage } from "./language-context";
import { 
  Sprout, 
  TrendingUp, 
  CloudRain, 
  Bell, 
  Calendar,
  Thermometer,
  DollarSign,
  MessageCircle,
  Wrench,
  Users,
  ChevronRight
} from "lucide-react";

const getTodayTasks = (t: (key: string) => string) => [
  { id: 1, task: t("home.waterTomato"), priority: "high", time: "7:00 AM" },
  { id: 2, task: t("home.checkWheat"), priority: "medium", time: "10:00 AM" },
  { id: 3, task: t("home.applyFertilizer"), priority: "low", time: "2:00 PM" }
];

const getQuickStats = (t: (key: string) => string) => [
  { 
    title: t("home.todaysWeather"), 
    value: "28°C", 
    subtitle: t("home.partlyCloudy"), 
    icon: Thermometer,
    color: "text-orange-600"
  },
  { 
    title: t("home.cropPrices"), 
    value: "₹2,850", 
    subtitle: t("home.wheatAvg"), 
    icon: DollarSign,
    color: "text-green-600"
  },
  { 
    title: t("home.rainfall"), 
    value: "15mm", 
    subtitle: t("home.expectedWed"), 
    icon: CloudRain,
    color: "text-blue-600"
  },
  { 
    title: t("home.farmHealth"), 
    value: "85%", 
    subtitle: t("home.goodCondition"), 
    icon: Sprout,
    color: "text-green-600"
  }
];

const getRecentAlerts = (t: (key: string) => string) => [
  {
    id: 1,
    type: "weather",
    message: t("home.heavyRain"),
    time: `2 ${t("time.hoursAgo")}`,
    priority: "high"
  },
  {
    id: 2,
    type: "price",
    message: t("home.wheatPrices"),
    time: `4 ${t("time.hoursAgo")}`,
    priority: "medium"
  },
  {
    id: 3,
    type: "crop",
    message: t("home.harvestConditions"),
    time: `6 ${t("time.hoursAgo")}`,
    priority: "low"
  }
];

interface HomeDashboardProps {
  onNavigate: (section: "home" | "weather" | "prices" | "ai" | "tools" | "community") => void;
}

export function HomeDashboard({ onNavigate }: HomeDashboardProps) {
  const { t } = useLanguage();
  
  const todayTasks = getTodayTasks(t);
  const quickStats = getQuickStats(t);
  const recentAlerts = getRecentAlerts(t);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-100 text-red-700 border-red-200";
      case "medium":
        return "bg-yellow-100 text-yellow-700 border-yellow-200";
      case "low":
        return "bg-green-100 text-green-700 border-green-200";
      default:
        return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  const getPriorityText = (priority: string) => {
    switch (priority) {
      case "high":
        return t("priority.high");
      case "medium":
        return t("priority.medium");
      case "low":
        return t("priority.low");
      default:
        return priority;
    }
  };

  return (
    <div className="space-y-6 p-4">
      {/* Welcome Section */}
      <Card className="bg-gradient-to-r from-green-50 via-yellow-50 to-orange-50 border-green-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sprout className="h-6 w-6 text-green-600" />
            {t("home.greeting")}
          </CardTitle>
          <p className="text-muted-foreground">{t("home.overview")}</p>
        </CardHeader>
      </Card>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-4">
        {quickStats.map((stat, index) => {
          const IconComponent = stat.icon;
          return (
            <Card key={index} className="hover:shadow-md transition-shadow">
              <CardContent className="pt-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.title}</p>
                    <p className="text-lg font-bold">{stat.value}</p>
                    <p className="text-xs text-muted-foreground">{stat.subtitle}</p>
                  </div>
                  <IconComponent className={`h-8 w-8 ${stat.color}`} />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Today's Tasks */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-blue-600" />
            {t("home.todaysTasks")}
          </CardTitle>
          <Badge variant="secondary">{todayTasks.length}</Badge>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {todayTasks.map((task) => (
              <div key={task.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                <div className="flex-1">
                  <p className="font-medium">{task.task}</p>
                  <p className="text-sm text-muted-foreground">{task.time}</p>
                </div>
                <Badge className={getPriorityColor(task.priority)}>
                  {getPriorityText(task.priority)}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Alerts */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-orange-600" />
            {t("home.recentAlerts")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recentAlerts.map((alert) => (
              <div key={alert.id} className="flex items-start gap-3 p-3 rounded-lg border border-gray-100">
                <div className="flex-1">
                  <p className="text-sm font-medium">{alert.message}</p>
                  <p className="text-xs text-muted-foreground">{alert.time}</p>
                </div>
                <Badge variant="outline" className={getPriorityColor(alert.priority)}>
                  {getPriorityText(alert.priority)}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>{t("home.quickActions")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3">
            <Button 
              variant="outline" 
              className="h-auto flex-col py-4 space-y-2"
              onClick={() => onNavigate("weather")}
            >
              <CloudRain className="h-6 w-6 text-blue-600" />
              <span>{t("nav.weather")}</span>
            </Button>
            
            <Button 
              variant="outline" 
              className="h-auto flex-col py-4 space-y-2"
              onClick={() => onNavigate("prices")}
            >
              <TrendingUp className="h-6 w-6 text-green-600" />
              <span>{t("nav.prices")}</span>
            </Button>
            
            <Button 
              variant="outline" 
              className="h-auto flex-col py-4 space-y-2"
              onClick={() => onNavigate("ai")}
            >
              <MessageCircle className="h-6 w-6 text-purple-600" />
              <span>{t("nav.ai")}</span>
            </Button>
            
            <Button 
              variant="outline" 
              className="h-auto flex-col py-4 space-y-2"
              onClick={() => onNavigate("tools")}
            >
              <Wrench className="h-6 w-6 text-orange-600" />
              <span>{t("nav.tools")}</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Tool Rental Quick Access */}
      <Card className="bg-white border-orange-200" onClick={() => onNavigate('tools')}>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-orange-100 rounded-lg">
                <Wrench className="h-6 w-6 text-orange-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">Equipment Rental</p>
                <p className="text-sm text-muted-foreground">3 nearby tools</p>
              </div>
            </div>
            <ChevronRight className="h-5 w-5 text-muted-foreground" />
          </div>
        </CardContent>
      </Card>

      {/* Community Quick Access */}
      <Card className="bg-white border-blue-200" onClick={() => onNavigate('community')}>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">{t('community.title')}</p>
                <p className="text-sm text-muted-foreground">5 new discussions</p>
              </div>
            </div>
            <ChevronRight className="h-5 w-5 text-muted-foreground" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}