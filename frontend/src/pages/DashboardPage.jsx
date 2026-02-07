import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Progress } from '../components/ui/progress';
import { 
  Brain, Users, MessageCircle, Trophy, Flame, Zap, 
  ArrowRight, LogOut, Target, Award, BarChart3, Calendar
} from 'lucide-react';
import { toast } from 'sonner';

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

const DashboardPage = () => {
  const { user, logout, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [challenges, setChallenges] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statsRes, challengesRes] = await Promise.all([
        axios.get(`${API_URL}/progress/stats`),
        axios.get(`${API_URL}/challenges/daily`)
      ]);
      setStats(statsRes.data);
      setChallenges(challengesRes.data);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    toast.success('Logged out successfully');
  };

  const trainingModules = [
    {
      id: 'social',
      title: 'Social Skills',
      description: 'Practice social interactions and empathy',
      icon: Users,
      color: 'text-social',
      bgColor: 'bg-social/10',
      borderColor: 'border-social/30',
      path: '/training/social',
      score: stats?.social_score || 0
    },
    {
      id: 'cognitive',
      title: 'Cognitive Training',
      description: 'Sharpen your critical thinking',
      icon: Brain,
      color: 'text-cognitive',
      bgColor: 'bg-cognitive/10',
      borderColor: 'border-cognitive/30',
      path: '/training/cognitive',
      score: stats?.cognitive_score || 0
    },
    {
      id: 'conversation',
      title: 'Conversation Skills',
      description: 'Master the art of communication',
      icon: MessageCircle,
      color: 'text-conversation',
      bgColor: 'bg-conversation/10',
      borderColor: 'border-conversation/30',
      path: '/training/conversation',
      score: stats?.conversation_score || 0
    }
  ];

  const xpProgress = stats ? ((stats.xp % 500) / 500) * 100 : 0;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 glass border-b border-border/50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
              <Brain className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="font-heading text-xl font-bold hidden sm:block">MindMeld AI</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link to="/achievements">
              <Button variant="ghost" size="icon" data-testid="nav-achievements-btn">
                <Trophy className="w-5 h-5" />
              </Button>
            </Link>
            <Link to="/profile">
              <Button variant="ghost" size="icon" data-testid="nav-profile-btn">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="text-sm font-bold">{user?.name?.[0]?.toUpperCase()}</span>
                </div>
              </Button>
            </Link>
            <Button variant="ghost" size="icon" onClick={handleLogout} data-testid="nav-logout-btn">
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="font-heading text-3xl sm:text-4xl font-bold mb-2">
            Welcome back, {user?.name?.split(' ')[0]}!
          </h1>
          <p className="text-muted-foreground">Ready to level up your skills today?</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card className="border border-border/50 shadow-card" data-testid="stat-level">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <Award className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats?.level || 1}</p>
                <p className="text-xs text-muted-foreground">Level</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border border-border/50 shadow-card" data-testid="stat-xp">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-accent/20 flex items-center justify-center">
                <Zap className="w-6 h-6 text-accent-foreground" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats?.xp || 0}</p>
                <p className="text-xs text-muted-foreground">Total XP</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border border-border/50 shadow-card" data-testid="stat-streak">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-secondary/10 flex items-center justify-center">
                <Flame className="w-6 h-6 text-secondary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats?.streak || 0}</p>
                <p className="text-xs text-muted-foreground">Day Streak</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border border-border/50 shadow-card" data-testid="stat-sessions">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center">
                <BarChart3 className="w-6 h-6 text-muted-foreground" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats?.total_sessions || 0}</p>
                <p className="text-xs text-muted-foreground">Sessions</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* XP Progress */}
        <Card className="mb-8 border border-border/50 shadow-card" data-testid="xp-progress-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="font-bold">Level {stats?.level || 1}</p>
                <p className="text-sm text-muted-foreground">
                  {stats?.xp_to_next_level || 500} XP to next level
                </p>
              </div>
              <div className="text-right">
                <p className="font-bold text-primary">Level {(stats?.level || 0) + 1}</p>
              </div>
            </div>
            <Progress value={xpProgress} className="h-3" />
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Training Modules */}
          <div className="lg:col-span-2">
            <h2 className="font-heading text-2xl font-bold mb-4">Training Modules</h2>
            <div className="grid gap-4">
              {trainingModules.map((module) => (
                <Card 
                  key={module.id}
                  className={`group border ${module.borderColor} shadow-card hover:shadow-hover hover:-translate-y-1 transition-all duration-300 cursor-pointer`}
                  data-testid={`module-card-${module.id}`}
                >
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className={`w-14 h-14 rounded-2xl ${module.bgColor} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                          <module.icon className={`w-7 h-7 ${module.color}`} />
                        </div>
                        <div>
                          <h3 className="font-heading text-xl font-bold">{module.title}</h3>
                          <p className="text-sm text-muted-foreground">{module.description}</p>
                          <p className="text-sm font-medium mt-1">Score: {module.score}</p>
                        </div>
                      </div>
                      <Link to={module.path}>
                        <Button className="rounded-full" data-testid={`start-${module.id}-btn`}>
                          Start
                          <ArrowRight className="ml-2 w-4 h-4" />
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Daily Challenges */}
          <div>
            <h2 className="font-heading text-2xl font-bold mb-4 flex items-center gap-2">
              <Calendar className="w-6 h-6" />
              Daily Challenges
            </h2>
            <div className="space-y-4">
              {challenges.map((challenge, index) => (
                <Card 
                  key={challenge.id}
                  className={`border border-border/50 shadow-card ${challenge.completed ? 'opacity-60' : ''}`}
                  data-testid={`challenge-${index}`}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        challenge.completed ? 'bg-green-500/20' : 'bg-muted'
                      }`}>
                        {challenge.completed ? (
                          <Target className="w-5 h-5 text-green-500" />
                        ) : (
                          <Target className="w-5 h-5 text-muted-foreground" />
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="font-bold">{challenge.title}</p>
                        <p className="text-sm text-muted-foreground">{challenge.description}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <Zap className="w-4 h-4 text-accent" />
                          <span className="text-sm font-medium">+{challenge.xp_reward} XP</span>
                          {challenge.completed && (
                            <span className="text-xs text-green-500 font-medium ml-2">Completed!</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default DashboardPage;
