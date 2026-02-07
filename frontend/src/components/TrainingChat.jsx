import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent } from './ui/card';
import { ScrollArea } from './ui/scroll-area';
import { 
  Send, Loader2, ArrowLeft, Zap, TrendingUp, Brain, 
  Users, MessageCircle, Sparkles 
} from 'lucide-react';
import { toast } from 'sonner';

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

const MODULE_CONFIG = {
  social: {
    title: 'Social Skills Training',
    icon: Users,
    color: 'text-social',
    bgColor: 'bg-social',
    lightBg: 'bg-social/10',
    aiName: 'Social Coach',
    welcomeMessage: "Hi! I'm your social skills coach. Let's practice some social scenarios together. I'll guide you through realistic conversations and provide feedback to help you improve. What scenario would you like to start with?"
  },
  cognitive: {
    title: 'Cognitive Training',
    icon: Brain,
    color: 'text-cognitive',
    bgColor: 'bg-cognitive',
    lightBg: 'bg-cognitive/10',
    aiName: 'Mind Trainer',
    welcomeMessage: "Welcome to cognitive training! I'm here to challenge and strengthen your critical thinking skills. We'll work through puzzles, logic problems, and reasoning exercises. Ready to begin?"
  },
  conversation: {
    title: 'Conversation Practice',
    icon: MessageCircle,
    color: 'text-conversation',
    bgColor: 'bg-conversation',
    lightBg: 'bg-conversation/10',
    aiName: 'Communication Coach',
    welcomeMessage: "Hello! I'm your conversation coach. Together we'll practice various communication scenarios - from job interviews to difficult conversations. I'll provide real-time feedback on your responses. What would you like to practice today?"
  }
};

const TrainingChat = ({ moduleType, onBack }) => {
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [starting, setStarting] = useState(false);
  const [scenarios, setScenarios] = useState([]);
  const [selectedScenario, setSelectedScenario] = useState(null);
  const [totalXp, setTotalXp] = useState(0);
  const [totalScore, setTotalScore] = useState(0);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const config = MODULE_CONFIG[moduleType];
  const ModuleIcon = config.icon;

  useEffect(() => {
    fetchScenarios();
  }, [moduleType]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchScenarios = async () => {
    try {
      const response = await axios.get(`${API_URL}/training/scenarios/${moduleType}`);
      setScenarios(response.data.scenarios);
    } catch (error) {
      toast.error('Failed to load scenarios');
    }
  };

  const startSession = async (scenario = null) => {
    setStarting(true);
    try {
      const response = await axios.post(`${API_URL}/training/start`, {
        module_type: moduleType,
        scenario: scenario
      });
      setSession(response.data);
      setSelectedScenario(response.data.scenario);
      setMessages([{
        role: 'ai',
        content: config.welcomeMessage + `\n\n**Current Scenario:** ${response.data.scenario}\n**Difficulty Level:** ${response.data.difficulty}/5`,
        timestamp: new Date().toISOString()
      }]);
      inputRef.current?.focus();
    } catch (error) {
      toast.error('Failed to start session');
    } finally {
      setStarting(false);
    }
  };

  const sendMessage = async () => {
    if (!input.trim() || !session || loading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, {
      role: 'user',
      content: userMessage,
      timestamp: new Date().toISOString()
    }]);
    setLoading(true);

    try {
      const response = await axios.post(`${API_URL}/training/chat`, {
        session_id: session.id,
        message: userMessage
      });

      setMessages(prev => [...prev, {
        role: 'ai',
        content: response.data.response,
        timestamp: new Date().toISOString()
      }]);

      if (response.data.xp_gained > 0) {
        setTotalXp(prev => prev + response.data.xp_gained);
        setTotalScore(prev => prev + response.data.score_change);
      }

      if (response.data.achievement_unlocked) {
        toast.success(`Achievement Unlocked: ${response.data.achievement_unlocked}!`, {
          icon: '🏆'
        });
      }
    } catch (error) {
      toast.error('Failed to send message');
      setMessages(prev => prev.slice(0, -1));
    } finally {
      setLoading(false);
    }
  };

  const endSession = async () => {
    if (!session) return;
    
    try {
      await axios.post(`${API_URL}/training/end/${session.id}`);
      toast.success(`Session completed! You earned ${totalXp} XP`);
      if (onBack) {
        onBack();
      } else {
        navigate('/dashboard');
      }
    } catch (error) {
      toast.error('Failed to end session');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Scenario Selection View
  if (!session) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-4xl mx-auto">
          <Button 
            variant="ghost" 
            onClick={onBack || (() => navigate('/dashboard'))}
            className="mb-6"
            data-testid="back-btn"
          >
            <ArrowLeft className="mr-2 w-4 h-4" />
            Back to Dashboard
          </Button>

          <div className="text-center mb-8">
            <div className={`w-20 h-20 rounded-2xl ${config.lightBg} flex items-center justify-center mx-auto mb-4`}>
              <ModuleIcon className={`w-10 h-10 ${config.color}`} />
            </div>
            <h1 className="font-heading text-3xl font-bold mb-2">{config.title}</h1>
            <p className="text-muted-foreground">Choose a scenario to practice</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            {scenarios.map((scenario, index) => (
              <Card 
                key={index}
                className="cursor-pointer border border-border/50 hover:border-primary/50 hover:shadow-hover transition-all duration-300"
                onClick={() => startSession(scenario)}
                data-testid={`scenario-${index}`}
              >
                <CardContent className="p-6">
                  <p className="font-bold">{scenario}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center">
            <Button 
              size="lg" 
              onClick={() => startSession(null)}
              disabled={starting}
              className="rounded-full px-8"
              data-testid="random-scenario-btn"
            >
              {starting ? (
                <>
                  <Loader2 className="mr-2 w-4 h-4 animate-spin" />
                  Starting...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 w-4 h-4" />
                  Random Scenario
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Chat View
  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 glass border-b border-border/50 px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl ${config.lightBg} flex items-center justify-center`}>
              <ModuleIcon className={`w-5 h-5 ${config.color}`} />
            </div>
            <div>
              <h1 className="font-bold">{config.title}</h1>
              <p className="text-xs text-muted-foreground">{selectedScenario}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-accent/20">
              <Zap className="w-4 h-4" />
              <span className="text-sm font-bold">+{totalXp} XP</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10">
              <TrendingUp className="w-4 h-4" />
              <span className="text-sm font-bold">+{totalScore}</span>
            </div>
            <Button variant="outline" onClick={endSession} data-testid="end-session-btn">
              End Session
            </Button>
          </div>
        </div>
      </header>

      {/* Chat Area */}
      <div className="flex-1 flex">
        {/* AI Avatar Sidebar */}
        <div className="hidden lg:flex w-80 border-r border-border/50 p-6 flex-col items-center justify-center bg-muted/30">
          <div className={`w-24 h-24 rounded-full ${config.bgColor} flex items-center justify-center mb-4 animate-pulse-glow`}>
            <ModuleIcon className="w-12 h-12 text-white" />
          </div>
          <h2 className="font-heading text-xl font-bold mb-2">{config.aiName}</h2>
          <p className="text-sm text-muted-foreground text-center">
            Your AI-powered coach for {moduleType} training
          </p>
          <div className="mt-6 p-4 rounded-xl bg-background border border-border/50">
            <p className="text-sm font-medium mb-2">Session Info</p>
            <p className="text-xs text-muted-foreground">Difficulty: {session?.difficulty}/5</p>
            <p className="text-xs text-muted-foreground">Messages: {messages.length}</p>
          </div>
        </div>

        {/* Messages Area */}
        <div className="flex-1 flex flex-col">
          <ScrollArea className="flex-1 p-6">
            <div className="max-w-2xl mx-auto space-y-4">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in-up`}
                >
                  <div
                    className={`max-w-[80%] p-4 rounded-2xl ${
                      message.role === 'user'
                        ? 'bg-primary text-primary-foreground rounded-br-sm'
                        : 'glass border border-border/50 rounded-bl-sm'
                    }`}
                    data-testid={`message-${index}`}
                  >
                    <p className="whitespace-pre-wrap">{message.content}</p>
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="glass border border-border/50 p-4 rounded-2xl rounded-bl-sm">
                    <div className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span className="text-sm text-muted-foreground">Thinking...</span>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </ScrollArea>

          {/* Input Area */}
          <div className="border-t border-border/50 p-4 bg-background">
            <div className="max-w-2xl mx-auto flex gap-3">
              <Input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Type your message..."
                className="flex-1 h-12 rounded-full px-6"
                disabled={loading}
                data-testid="chat-input"
              />
              <Button 
                onClick={sendMessage}
                disabled={loading || !input.trim()}
                className="h-12 w-12 rounded-full"
                data-testid="send-btn"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Send className="w-5 h-5" />
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrainingChat;
