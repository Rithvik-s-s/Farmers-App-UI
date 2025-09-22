import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { useLanguage } from "./language-context";
import { VoiceControls } from "./voice-controls";
import { Cloud, CloudRain, Sun, Wind, Droplets, Thermometer } from "lucide-react";

interface WeatherDay {
  day: string;
  date: string;
  icon: typeof Sun;
  temp: {
    high: number;
    low: number;
  };
  condition: string;
  rainfall: number;
}

const currentWeather = {
  temperature: 28,
  condition: "Partly Cloudy",
  humidity: 65,
  windSpeed: 12,
  rainfall: 0,
  location: "Your Farm Location"
};

const getWeeklyForecast = (t: (key: string) => string): WeatherDay[] => [
  {
    day: t("weather.today"),
    date: "Sep 14",
    icon: Sun,
    temp: { high: 28, low: 18 },
    condition: t("weather.sunny"),
    rainfall: 0
  },
  {
    day: t("weather.tomorrow"),
    date: "Sep 15",
    icon: CloudRain,
    temp: { high: 25, low: 16 },
    condition: t("weather.lightRain"),
    rainfall: 5
  },
  {
    day: t("weather.monday"),
    date: "Sep 16",
    icon: Cloud,
    temp: { high: 24, low: 15 },
    condition: t("weather.cloudy"),
    rainfall: 2
  },
  {
    day: t("weather.tuesday"),
    date: "Sep 17",
    icon: Sun,
    temp: { high: 27, low: 17 },
    condition: t("weather.sunny"),
    rainfall: 0
  },
  {
    day: t("weather.wednesday"),
    date: "Sep 18",
    icon: CloudRain,
    temp: { high: 23, low: 14 },
    condition: t("weather.heavyRain"),
    rainfall: 15
  },
  {
    day: t("weather.thursday"),
    date: "Sep 19",
    icon: Sun,
    temp: { high: 26, low: 16 },
    condition: t("weather.sunny"),
    rainfall: 0
  },
  {
    day: t("weather.friday"),
    date: "Sep 20",
    icon: Cloud,
    temp: { high: 25, low: 15 },
    condition: t("weather.partlyCloudy"),
    rainfall: 1
  }
];

export function WeatherDashboard() {
  const { t } = useLanguage();
  const weeklyForecast = getWeeklyForecast(t);
  
  // Create readable weather summary for voice
  const currentWeatherSummary = `${t("weather.currentWeather")}: ${currentWeather.temperature} degrees celsius, ${currentWeather.condition}. ${t("weather.humidity")} ${currentWeather.humidity} percent. ${t("weather.wind")} ${currentWeather.windSpeed} kilometers per hour.`;
  
  const alertsSummary = `${t("weather.farmingAlerts")}: ${t("weather.heavyRainAlert")} ${t("weather.harvestAlert")}`;
  
  return (
    <div className="space-y-6 p-4">
      {/* Current Weather */}
      <Card className="bg-gradient-to-br from-green-50 to-blue-50 border-green-200">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Sun className="h-6 w-6 text-yellow-500" />
                {t("weather.currentWeather")}
              </CardTitle>
              <p className="text-sm text-muted-foreground">{t("weather.yourFarm")}</p>
            </div>
            <VoiceControls 
              textToRead={currentWeatherSummary}
              showListening={false}
              showSpeaking={true}
              size="sm"
            />
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600">{currentWeather.temperature}°C</div>
              <p className="text-sm text-muted-foreground">{currentWeather.condition}</p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <Droplets className="h-4 w-4 text-blue-500" />
                <span>{t("weather.humidity")}: {currentWeather.humidity}%</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Wind className="h-4 w-4 text-gray-500" />
                <span>{t("weather.wind")}: {currentWeather.windSpeed} km/h</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <CloudRain className="h-4 w-4 text-blue-600" />
                <span>{t("weather.rainfall")}: {currentWeather.rainfall} mm</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 7-Day Forecast */}
      <Card>
        <CardHeader>
          <CardTitle>{t("weather.forecast")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {weeklyForecast.map((day, index) => {
              const IconComponent = day.icon;
              return (
                <div key={index} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                  <div className="flex items-center gap-3">
                    <IconComponent className="h-5 w-5 text-yellow-500" />
                    <div>
                      <p className="font-medium">{day.day}</p>
                      <p className="text-sm text-muted-foreground">{day.date}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{day.temp.high}°</span>
                      <span className="text-muted-foreground">{day.temp.low}°</span>
                      {day.rainfall > 0 && (
                        <Badge variant="secondary" className="text-xs bg-blue-100 text-blue-700">
                          {day.rainfall}mm
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">{day.condition}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Farming Alerts */}
      <Card className="border-amber-200 bg-amber-50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-amber-700">
              <Thermometer className="h-5 w-5" />
              {t("weather.farmingAlerts")}
            </CardTitle>
            <VoiceControls 
              textToRead={alertsSummary}
              showListening={false}
              showSpeaking={true}
              size="sm"
            />
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex items-start gap-2">
              <CloudRain className="h-4 w-4 text-blue-600 mt-0.5" />
              <p className="text-sm">{t("weather.heavyRainAlert")}</p>
            </div>
            <div className="flex items-start gap-2">
              <Sun className="h-4 w-4 text-yellow-500 mt-0.5" />
              <p className="text-sm">{t("weather.harvestAlert")}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}