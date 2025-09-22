import { useState, useRef, useEffect } from "react";
import { useLanguage } from "./language-context";
import { VoiceControls } from "./voice-controls";
import { useVoiceService } from "./voice-service";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Label } from "./ui/label";
import { Separator } from "./ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { ScrollArea } from "./ui/scroll-area";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./ui/dropdown-menu";
import { Alert, AlertDescription } from "./ui/alert";
import { 
  Search, 
  Send, 
  Plus, 
  Filter,
  MessageCircle,
  Users,
  Image as ImageIcon,
  Mic,
  MicOff,
  Play,
  Pause,
  Copy,
  Edit,
  Trash2,
  Flag,
  Block,
  MoreVertical,
  User,
  Clock,
  CheckCircle,
  AlertCircle,
  Camera,
  Video,
  UserPlus,
  Settings
} from "lucide-react";

interface User {
  id: string;
  name: string;
  avatar?: string;
  location: string;
  isOnline: boolean;
  lastSeen?: Date;
}

interface Message {
  id: string;
  userId: string;
  content: string;
  type: 'text' | 'image' | 'audio' | 'video';
  timestamp: Date;
  edited?: boolean;
  deleted?: boolean;
  replyTo?: string;
  reactions?: { emoji: string; users: string[] }[];
}

interface Discussion {
  id: string;
  title: string;
  topic: string;
  authorId: string;
  createdAt: Date;
  lastActivity: Date;
  messages: Message[];
  participants: string[];
  isGroup: boolean;
}

interface Chat {
  id: string;
  participants: string[];
  messages: Message[];
  lastActivity: Date;
  isGroup: boolean;
  groupName?: string;
  groupDescription?: string;
}

export function CommunityChat() {
  const { t } = useLanguage();
  const { speak, isSupported: voiceSupported } = useVoiceService();
  
  const [activeTab, setActiveTab] = useState("discussions");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTopic, setSelectedTopic] = useState("all");
  const [selectedDiscussion, setSelectedDiscussion] = useState<Discussion | null>(null);
  const [selectedChat, setSelectedChat] = useState<Chat | null>(null);
  const [newMessage, setNewMessage] = useState("");
  const [showNewDiscussion, setShowNewDiscussion] = useState(false);
  const [newDiscussionTitle, setNewDiscussionTitle] = useState("");
  const [newDiscussionTopic, setNewDiscussionTopic] = useState("");
  const [newDiscussionContent, setNewDiscussionContent] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Mock data for users
  const mockUsers: User[] = [
    {
      id: "1",
      name: "Rajesh Kumar",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop",
      location: "Punjab",
      isOnline: true
    },
    {
      id: "2", 
      name: "Priya Sharma",
      avatar: "https://images.unsplash.com/photo-1494790108755-2616b9b9b9d2?w=150&h=150&fit=crop",
      location: "Gujarat",
      isOnline: false,
      lastSeen: new Date(Date.now() - 3600000) // 1 hour ago
    },
    {
      id: "3",
      name: "Suresh Patel",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop", 
      location: "Maharashtra",
      isOnline: true
    },
    {
      id: "4",
      name: "Meera Singh",
      avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop",
      location: "Haryana",
      isOnline: false,
      lastSeen: new Date(Date.now() - 7200000) // 2 hours ago
    }
  ];

  // Mock discussions data
  const mockDiscussions: Discussion[] = [
    {
      id: "1",
      title: "Best organic fertilizers for wheat crop",
      topic: "cropManagement",
      authorId: "1",
      createdAt: new Date(Date.now() - 86400000),
      lastActivity: new Date(Date.now() - 3600000),
      participants: ["1", "2", "3"],
      isGroup: false,
      messages: [
        {
          id: "1",
          userId: "1",
          content: "I'm planning to switch to organic fertilizers for my wheat crop this season. What are the best options available?",
          type: "text",
          timestamp: new Date(Date.now() - 86400000)
        },
        {
          id: "2",
          userId: "2", 
          content: "I've been using vermicompost and saw great results! The soil health improved significantly.",
          type: "text",
          timestamp: new Date(Date.now() - 82800000)
        },
        {
          id: "3",
          userId: "3",
          content: "Neem cake and bone meal work well too. Mix them with compost for better nutrition.",
          type: "text",
          timestamp: new Date(Date.now() - 3600000)
        }
      ]
    },
    {
      id: "2",
      title: "Pest control for tomato crops",
      topic: "pestControl",
      authorId: "2",
      createdAt: new Date(Date.now() - 172800000),
      lastActivity: new Date(Date.now() - 1800000),
      participants: ["2", "4"],
      isGroup: false,
      messages: [
        {
          id: "4",
          userId: "2",
          content: "My tomato plants are getting affected by whiteflies. Any natural remedies?",
          type: "text",
          timestamp: new Date(Date.now() - 172800000)
        },
        {
          id: "5",
          userId: "4",
          content: "Try neem oil spray mixed with soap solution. Apply in early morning or evening.",
          type: "text",
          timestamp: new Date(Date.now() - 1800000)
        }
      ]
    }
  ];

  // Mock chats data
  const mockChats: Chat[] = [
    {
      id: "1",
      participants: ["1", "2"],
      lastActivity: new Date(Date.now() - 600000),
      isGroup: false,
      messages: [
        {
          id: "6",
          userId: "2",
          content: "Hi Rajesh! How's your harvest going?",
          type: "text", 
          timestamp: new Date(Date.now() - 1200000)
        },
        {
          id: "7",
          userId: "1",
          content: "Going well! The weather has been favorable. How about your tomato crop?",
          type: "text",
          timestamp: new Date(Date.now() - 600000)
        }
      ]
    }
  ];

  const topics = [
    "all", "cropManagement", "pestControl", "soilHealth", 
    "irrigation", "marketInfo", "technology", "generalChat"
  ];

  const getUserById = (userId: string) => {
    return mockUsers.find(user => user.id === userId);
  };

  const filteredDiscussions = mockDiscussions.filter(discussion => {
    const matchesSearch = discussion.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         discussion.messages[0]?.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTopic = selectedTopic === "all" || discussion.topic === selectedTopic;
    
    return matchesSearch && matchesTopic;
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [selectedDiscussion?.messages, selectedChat?.messages]);

  const handleSendMessage = () => {
    if (!newMessage.trim()) return;
    
    // Simulate sending message
    console.log("Sending message:", newMessage);
    setNewMessage("");
    
    if (voiceSupported) {
      speak(t('community.messageSent') || "Message sent successfully!");
    }
  };

  const handleStartDiscussion = () => {
    if (!newDiscussionTitle.trim() || !newDiscussionContent.trim()) return;
    
    // Simulate creating discussion
    console.log("Creating discussion:", {
      title: newDiscussionTitle,
      topic: newDiscussionTopic,
      content: newDiscussionContent
    });
    
    setShowNewDiscussion(false);
    setNewDiscussionTitle("");
    setNewDiscussionTopic("");
    setNewDiscussionContent("");
    
    if (voiceSupported) {
      speak(t('community.discussionCreated') || "Discussion created successfully!");
    }
  };

  const handleVoiceInput = (command: string) => {
    const lowerCommand = command.toLowerCase();
    
    if (lowerCommand.includes('send') || lowerCommand.includes('message')) {
      handleSendMessage();
    } else if (lowerCommand.includes('new') || lowerCommand.includes('create')) {
      setShowNewDiscussion(true);
    } else if (lowerCommand.includes('discussion')) {
      setActiveTab('discussions');
    } else if (lowerCommand.includes('chat')) {
      setActiveTab('chats');
    }
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
    
    if (diffInHours < 1) {
      const diffInMinutes = Math.floor(diffInHours * 60);
      return `${diffInMinutes}m ago`;
    } else if (diffInHours < 24) {
      return `${Math.floor(diffInHours)}h ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  const renderMessage = (message: Message, isOwnMessage: boolean) => {
    const user = getUserById(message.userId);
    
    if (message.deleted) {
      return (
        <div key={message.id} className="flex items-center justify-center py-2">
          <span className="text-sm text-muted-foreground italic">
            {t('community.messageDeleted')}
          </span>
        </div>
      );
    }

    return (
      <div
        key={message.id}
        className={`flex gap-3 mb-4 ${isOwnMessage ? 'flex-row-reverse' : ''}`}
      >
        {!isOwnMessage && (
          <Avatar className="w-8 h-8">
            <AvatarImage src={user?.avatar} />
            <AvatarFallback>{user?.name?.charAt(0)}</AvatarFallback>
          </Avatar>
        )}
        
        <div className={`flex-1 max-w-xs ${isOwnMessage ? 'text-right' : ''}`}>
          {!isOwnMessage && (
            <p className="text-xs text-muted-foreground mb-1">{user?.name}</p>
          )}
          
          <div
            className={`p-3 rounded-lg ${
              isOwnMessage
                ? 'bg-green-600 text-white ml-auto'
                : 'bg-white border'
            }`}
          >
            {message.type === 'text' && (
              <p className="text-sm">{message.content}</p>
            )}
            
            {message.type === 'image' && (
              <div className="space-y-2">
                <div className="w-full h-32 bg-gray-100 rounded flex items-center justify-center">
                  <ImageIcon className="h-8 w-8 text-gray-400" />
                </div>
                <p className="text-xs">{t('community.imageMessage')}</p>
              </div>
            )}
            
            {message.type === 'audio' && (
              <div className="flex items-center gap-2">
                <Button size="sm" variant="ghost">
                  <Play className="h-4 w-4" />
                </Button>
                <span className="text-xs">{t('community.audioMessage')}</span>
              </div>
            )}
          </div>
          
          <div className="flex items-center gap-2 mt-1">
            <span className="text-xs text-muted-foreground">
              {formatTime(message.timestamp)}
            </span>
            {message.edited && (
              <span className="text-xs text-muted-foreground italic">edited</span>
            )}
          </div>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
              <MoreVertical className="h-3 w-3" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>
              <Copy className="h-4 w-4 mr-2" />
              {t('community.copyMessage')}
            </DropdownMenuItem>
            {isOwnMessage && (
              <>
                <DropdownMenuItem>
                  <Edit className="h-4 w-4 mr-2" />
                  {t('community.editMessage')}
                </DropdownMenuItem>
                <DropdownMenuItem className="text-destructive">
                  <Trash2 className="h-4 w-4 mr-2" />
                  {t('community.deleteMessage')}
                </DropdownMenuItem>
              </>
            )}
            {!isOwnMessage && (
              <DropdownMenuItem className="text-destructive">
                <Flag className="h-4 w-4 mr-2" />
                {t('community.reportUser')}
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-orange-50 p-4">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-green-800">{t('community.title')}</h1>
            <p className="text-muted-foreground">{t('community.subtitle')}</p>
          </div>
          {voiceSupported && (
            <VoiceControls 
              onVoiceInput={handleVoiceInput}
              showListening={true}
              showSpeaking={false}
            />
          )}
        </div>

        {/* Search and Filters for Discussions */}
        {activeTab === "discussions" && (
          <div className="flex flex-col gap-3 mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={t('community.searchDiscussions')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <div className="flex gap-2">
              <Select value={selectedTopic} onValueChange={setSelectedTopic}>
                <SelectTrigger className="flex-1">
                  <SelectValue placeholder={t('community.filterByTopic')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('community.allTopics')}</SelectItem>
                  {topics.slice(1).map(topic => (
                    <SelectItem key={topic} value={topic}>
                      {t(`community.${topic}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <Button onClick={() => setShowNewDiscussion(true)}>
                <Plus className="h-4 w-4 mr-2" />
                {t('community.startNewThread')}
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="discussions">{t('community.discussions')}</TabsTrigger>
          <TabsTrigger value="chats">{t('community.myChats')}</TabsTrigger>
        </TabsList>

        {/* Discussions Tab */}
        <TabsContent value="discussions" className="space-y-4">
          {selectedDiscussion ? (
            <div className="space-y-4">
              {/* Discussion Header */}
              <Card>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-base">{selectedDiscussion.title}</CardTitle>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge variant="secondary">
                          {t(`community.${selectedDiscussion.topic}`)}
                        </Badge>
                        <span className="text-sm text-muted-foreground">
                          by {getUserById(selectedDiscussion.authorId)?.name}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {formatTime(selectedDiscussion.createdAt)}
                        </span>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedDiscussion(null)}
                    >
                      ←
                    </Button>
                  </div>
                </CardHeader>
              </Card>

              {/* Messages */}
              <Card>
                <CardContent className="p-4">
                  <ScrollArea className="h-96 pr-4">
                    {selectedDiscussion.messages.map((message) => 
                      renderMessage(message, message.userId === "1") // Assuming current user ID is "1"
                    )}
                    {typingUsers.length > 0 && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <div className="flex space-x-1">
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                        </div>
                        <span>{typingUsers.join(', ')} {t('community.typing')}</span>
                      </div>
                    )}
                    <div ref={messagesEndRef} />
                  </ScrollArea>
                </CardContent>
              </Card>

              {/* Message Input */}
              <Card>
                <CardContent className="p-4">
                  <div className="flex gap-2">
                    <Input
                      placeholder={t('community.typeMessage')}
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                      className="flex-1"
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setIsRecording(!isRecording)}
                      className={isRecording ? 'bg-red-100 text-red-600' : ''}
                    >
                      {isRecording ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                    </Button>
                    <Button variant="ghost" size="sm">
                      <ImageIcon className="h-4 w-4" />
                    </Button>
                    <Button onClick={handleSendMessage}>
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredDiscussions.length === 0 ? (
                <Card>
                  <CardContent className="p-6 text-center">
                    <MessageCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No discussions found matching your criteria.</p>
                  </CardContent>
                </Card>
              ) : (
                filteredDiscussions.map((discussion) => {
                  const author = getUserById(discussion.authorId);
                  const lastMessage = discussion.messages[discussion.messages.length - 1];
                  const lastMessageUser = getUserById(lastMessage?.userId);

                  return (
                    <Card
                      key={discussion.id}
                      className="cursor-pointer hover:shadow-md transition-shadow"
                      onClick={() => setSelectedDiscussion(discussion)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <Avatar className="w-10 h-10">
                            <AvatarImage src={author?.avatar} />
                            <AvatarFallback>{author?.name?.charAt(0)}</AvatarFallback>
                          </Avatar>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-medium truncate">{discussion.title}</h3>
                              <Badge variant="outline" className="text-xs">
                                {t(`community.${discussion.topic}`)}
                              </Badge>
                            </div>
                            
                            <p className="text-sm text-muted-foreground truncate mb-2">
                              {lastMessage?.content}
                            </p>
                            
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                <span>{author?.name}</span>
                                <span>•</span>
                                <span>{formatTime(discussion.lastActivity)}</span>
                              </div>
                              
                              <div className="flex items-center gap-1">
                                <Users className="h-3 w-3 text-muted-foreground" />
                                <span className="text-xs text-muted-foreground">
                                  {discussion.participants.length}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </div>
          )}
        </TabsContent>

        {/* Chats Tab */}
        <TabsContent value="chats" className="space-y-4">
          {selectedChat ? (
            <div className="space-y-4">
              {/* Chat Header */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedChat(null)}
                      >
                        ←
                      </Button>
                      <Avatar>
                        <AvatarImage src={getUserById(selectedChat.participants.find(p => p !== "1"))?.avatar} />
                        <AvatarFallback>
                          {getUserById(selectedChat.participants.find(p => p !== "1"))?.name?.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="font-medium">
                          {getUserById(selectedChat.participants.find(p => p !== "1"))?.name}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {getUserById(selectedChat.participants.find(p => p !== "1"))?.isOnline 
                            ? t('community.online')
                            : `${t('community.lastSeen')} ${formatTime(getUserById(selectedChat.participants.find(p => p !== "1"))?.lastSeen || new Date())}`
                          }
                        </p>
                      </div>
                    </div>
                  </div>
                </CardHeader>
              </Card>

              {/* Messages */}
              <Card>
                <CardContent className="p-4">
                  <ScrollArea className="h-96 pr-4">
                    {selectedChat.messages.length === 0 ? (
                      <div className="text-center py-8">
                        <MessageCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground">{t('community.noMessages')}</p>
                        <p className="text-sm text-muted-foreground">{t('community.startConversation')}</p>
                      </div>
                    ) : (
                      selectedChat.messages.map((message) => 
                        renderMessage(message, message.userId === "1")
                      )
                    )}
                    <div ref={messagesEndRef} />
                  </ScrollArea>
                </CardContent>
              </Card>

              {/* Message Input */}
              <Card>
                <CardContent className="p-4">
                  <div className="flex gap-2">
                    <Input
                      placeholder={t('community.typeMessage')}
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                      className="flex-1"
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setIsRecording(!isRecording)}
                      className={isRecording ? 'bg-red-100 text-red-600' : ''}
                    >
                      {isRecording ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                    </Button>
                    <Button variant="ghost" size="sm">
                      <ImageIcon className="h-4 w-4" />
                    </Button>
                    <Button onClick={handleSendMessage}>
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <div className="space-y-4">
              {mockChats.length === 0 ? (
                <Card>
                  <CardContent className="p-6 text-center">
                    <MessageCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No chats yet. Start a conversation!</p>
                  </CardContent>
                </Card>
              ) : (
                mockChats.map((chat) => {
                  const otherUser = getUserById(chat.participants.find(p => p !== "1") || "");
                  const lastMessage = chat.messages[chat.messages.length - 1];

                  return (
                    <Card
                      key={chat.id}
                      className="cursor-pointer hover:shadow-md transition-shadow"
                      onClick={() => setSelectedChat(chat)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="relative">
                            <Avatar>
                              <AvatarImage src={otherUser?.avatar} />
                              <AvatarFallback>{otherUser?.name?.charAt(0)}</AvatarFallback>
                            </Avatar>
                            {otherUser?.isOnline && (
                              <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                            )}
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-1">
                              <h3 className="font-medium truncate">{otherUser?.name}</h3>
                              <span className="text-xs text-muted-foreground">
                                {formatTime(chat.lastActivity)}
                              </span>
                            </div>
                            
                            <p className="text-sm text-muted-foreground truncate">
                              {lastMessage?.content || t('community.noMessages')}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* New Discussion Dialog */}
      <Dialog open={showNewDiscussion} onOpenChange={setShowNewDiscussion}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{t('community.startDiscussion')}</DialogTitle>
            <DialogDescription>
              Start a new discussion thread in the community
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label>{t('community.discussionTitle')}</Label>
              <Input
                value={newDiscussionTitle}
                onChange={(e) => setNewDiscussionTitle(e.target.value)}
                placeholder="Enter discussion title..."
              />
            </div>
            
            <div>
              <Label>{t('community.discussionTopic')}</Label>
              <Select value={newDiscussionTopic} onValueChange={setNewDiscussionTopic}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a topic" />
                </SelectTrigger>
                <SelectContent>
                  {topics.slice(1).map(topic => (
                    <SelectItem key={topic} value={topic}>
                      {t(`community.${topic}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label>{t('community.writeMessage')}</Label>
              <Textarea
                value={newDiscussionContent}
                onChange={(e) => setNewDiscussionContent(e.target.value)}
                placeholder={t('community.writeMessage')}
                rows={4}
              />
            </div>
            
            <div className="flex gap-2">
              <Button variant="ghost" size="sm">
                <ImageIcon className="h-4 w-4 mr-2" />
                {t('community.attachPhoto')}
              </Button>
              <Button variant="ghost" size="sm">
                <Mic className="h-4 w-4 mr-2" />
                {t('community.recordAudio')}
              </Button>
            </div>
            
            <Button onClick={handleStartDiscussion} className="w-full">
              {t('community.postDiscussion')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}