import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { ScrollArea } from "./ui/scroll-area";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { useLanguage } from "./language-context";
import { VoiceControls } from "./voice-controls";
import { MessageCircle, Send, Bot, User, Leaf } from "lucide-react";
import { useState, useEffect, useRef } from "react";

interface Message {
  id: string;
  content: string;
  sender: "user" | "ai";
  timestamp: Date;
}

const getQuickQuestions = (t: (key: string) => string) => [
  t("ai.plantTomatoes"),
  t("ai.yellowLeaves"),
  t("ai.wheatFertilizer"),
  t("ai.cornWater"),
  t("ai.harvestRice")
];

const getSampleMessages = (t: (key: string) => string): Message[] => [
  {
    id: "1",
    content: t("ai.welcome"),
    sender: "ai",
    timestamp: new Date(Date.now() - 300000)
  }
];

export function AIChat() {
  const { t, language } = useLanguage();
  const [messages, setMessages] = useState<Message[]>(getSampleMessages(t));
  const [inputMessage, setInputMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [currentResponse, setCurrentResponse] = useState("");
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const quickQuestions = getQuickQuestions(t);

  // Update welcome message when language changes
  useEffect(() => {
    setMessages(getSampleMessages(t));
  }, [language, t]);

  const handleSendMessage = async (messageText?: string) => {
    const text = messageText || inputMessage;
    if (!text.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content: text,
      sender: "user",
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage("");
    setIsTyping(true);

    // Simulate AI response
    setTimeout(() => {
      const aiResponse = generateAIResponse(text);
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: aiResponse,
        sender: "ai",
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, aiMessage]);
      setCurrentResponse(aiResponse);
      setIsTyping(false);
    }, 1500);
  };

  const handleVoiceInput = (text: string) => {
    setInputMessage(text);
    handleSendMessage(text);
  };

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollAreaRef.current) {
      const scrollElement = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollElement) {
        scrollElement.scrollTop = scrollElement.scrollHeight;
      }
    }
  }, [messages, isTyping]);

  const generateAIResponse = (userInput: string): string => {
    const input = userInput.toLowerCase();
    
    if (input.includes("plant") || input.includes("sow")) {
      return "For optimal planting, consider your local climate zone and soil conditions. Generally, plant after the last frost date in your area. I'd recommend soil testing first to ensure proper pH levels (6.0-7.0 for most crops). Would you like specific advice for a particular crop?";
    }
    
    if (input.includes("yellow") || input.includes("disease") || input.includes("leaves")) {
      return "Yellow leaves can indicate several issues: nitrogen deficiency (most common), overwatering, root problems, or disease. Check if yellowing starts from bottom leaves (nutrient deficiency) or appears in patches (disease). Ensure proper drainage and consider a balanced fertilizer. Can you describe the pattern of yellowing?";
    }
    
    if (input.includes("fertilizer") || input.includes("nutrients")) {
      return "Fertilizer choice depends on your crop and soil test results. For cereals like wheat, a balanced NPK fertilizer (10-10-10) works well. Apply nitrogen in split doses - 1/3 at planting, 1/3 at tillering, 1/3 at heading stage. Organic options include compost and well-rotted manure. What crop are you growing?";
    }
    
    if (input.includes("water") || input.includes("irrigation")) {
      return "Water requirements vary by crop and growth stage. Corn typically needs 1-1.5 inches per week during tasseling and grain filling. Check soil moisture at 6-inch depth - irrigate when top 2-3 inches are dry. Early morning watering reduces evaporation and disease risk. Consider drip irrigation for water efficiency.";
    }
    
    if (input.includes("harvest") || input.includes("when")) {
      return "Harvest timing is crucial for quality and yield. For grains, check moisture content (rice: 20-25%, wheat: 12-14%). Visual cues include grain color change and field drying. Use the 'thumbnail test' for corn - kernels should dent under pressure. Weather forecast is important - avoid harvesting before rain. What crop are you planning to harvest?";
    }
    
    return "That's a great question! Based on current farming best practices, I'd recommend consulting your local agricultural extension office for region-specific advice. They can provide guidance tailored to your soil conditions, climate, and local pests. Is there a specific aspect of farming you'd like me to focus on?";
  };

  const handleQuickQuestion = (question: string) => {
    setInputMessage(question);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-120px)] p-4">
      {/* Header */}
      <Card className="mb-4 bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2">
            <Bot className="h-6 w-6 text-green-600" />
            {t("ai.title")}
          </CardTitle>
          <p className="text-sm text-muted-foreground">{t("ai.subtitle")}</p>
        </CardHeader>
      </Card>

      {/* Quick Questions */}
      <Card className="mb-4">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">{t("ai.quickQuestions")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {quickQuestions.map((question, index) => (
              <Button
                key={index}
                variant="outline"
                size="sm"
                className="text-xs h-8"
                onClick={() => handleQuickQuestion(question)}
              >
                {question}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Chat Messages */}
      <Card className="flex-1 flex flex-col">
        <CardContent className="flex-1 p-0">
          <ScrollArea ref={scrollAreaRef} className="h-full p-4">
            <div className="space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex gap-3 ${message.sender === "user" ? "justify-end" : "justify-start"}`}
                >
                  {message.sender === "ai" && (
                    <Avatar className="h-8 w-8 bg-green-100">
                      <AvatarFallback>
                        <Leaf className="h-4 w-4 text-green-600" />
                      </AvatarFallback>
                    </Avatar>
                  )}
                  
                  <div
                    className={`max-w-[80%] rounded-lg p-3 ${
                      message.sender === "user"
                        ? "bg-green-600 text-white"
                        : "bg-gray-100 text-gray-900"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm flex-1">{message.content}</p>
                      {message.sender === "ai" && (
                        <VoiceControls 
                          textToRead={message.content}
                          showListening={false}
                          showSpeaking={true}
                          size="sm"
                        />
                      )}
                    </div>
                    <p className={`text-xs mt-1 ${
                      message.sender === "user" ? "text-green-100" : "text-gray-500"
                    }`}>
                      {message.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                  
                  {message.sender === "user" && (
                    <Avatar className="h-8 w-8 bg-blue-100">
                      <AvatarFallback>
                        <User className="h-4 w-4 text-blue-600" />
                      </AvatarFallback>
                    </Avatar>
                  )}
                </div>
              ))}
              
              {isTyping && (
                <div className="flex gap-3 justify-start">
                  <Avatar className="h-8 w-8 bg-green-100">
                    <AvatarFallback>
                      <Leaf className="h-4 w-4 text-green-600" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="bg-gray-100 rounded-lg p-3">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0.1s" }}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
        </CardContent>
        
        {/* Input Area */}
        <CardContent className="p-4 border-t">
          <div className="flex gap-2 items-end">
            <div className="flex-1">
              <Input
                placeholder={t("ai.placeholder")}
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                className="w-full"
              />
            </div>
            <VoiceControls 
              onVoiceInput={handleVoiceInput}
              showListening={true}
              showSpeaking={false}
              size="md"
            />
            <Button onClick={() => handleSendMessage()} size="sm" className="px-3">
              <Send className="h-4 w-4" />
            </Button>
          </div>
          <div className="text-xs text-muted-foreground mt-2 text-center">
            {t("voice.tapToSpeak")}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}