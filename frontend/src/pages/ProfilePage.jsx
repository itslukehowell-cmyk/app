import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Progress } from '../components/ui/progress';
import { 
  Brain, ArrowLeft, User, Mail, Calendar, Trophy,
  Users, MessageCircle, Zap, Award, Flame, BarChart3, LogOut
} from 'lucide-react';
import { toast } from 'sonner';

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

const ProfilePage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statsRes, historyRes] = await Promise.all([
        axios.get(`${API_URL}/progress/stats`),
        axios.get(`${API_URL}/progress/history`)
      ]);
      setStats(statsRes.data);
      setHistory(historyRes.data.sessions);
    } catch (error) {
      toast.error('Failed to load profile data');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    toast.success('Logged out successfully');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const totalScore = (stats?.social_score || 0) + (stats?.cognitive_score || 0) + (stats?.conversation_score || 0);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 glass border-b border-border/50">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
              <Brain className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="font-heading text-xl font-bold hidden sm:block">MindMeld AI</span>
          </Link>
          <Button variant="ghost" size="icon" onClick={handleLogout} data-testid="logout-btn">
            <LogOut className="w-5 h-5" />
          </Button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8">
        <Link to="/dashboard">
          <Button variant="ghost" className="mb-6" data-testid="back-btn">
            <ArrowLeft className="mr-2 w-4 h-4" />
            Back to Dashboard
          </Button>
        </Link>

        {/* Profile Header */}
        <div className="text-center mb-8">
          <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4 border-4 border-primary/20">
            <span className="text-4xl font-bold">{user?.name?.[0]?.toUpperCase()}</span>
          </div>
          <h1 className="font-heading text-3xl font-bold mb-2">{user?.name}</h1>
          <p className="text-muted-foreground flex items-center justify-center gap-2">
            <Mail className="w-4 h-4" />
            {user?.email}
          </p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card className="border border-border/50 shadow-card" data-testid="profile-level">
            <CardContent className="p-4 text-center">
              <Award className="w-8 h-8 mx-auto mb-2 text-primary" />
              <p className="text-2xl font-bold">{stats?.level || 1}</p>
              <p className="text-xs text-muted-foreground">Level</p>
            </CardContent>
          </Card>
          <Card className="border border-border/50 shadow-card" data-testid="profile-xp">
            <CardContent className="p-4 text-center">
              <Zap className="w-8 h-8 mx-auto mb-2 text-accent" />
              <p className="text-2xl font-bold">{stats?.xp || 0}</p>
              <p className="text-xs text-muted-foreground">Total XP</p>
            </CardContent>
          </Card>
          <Card className="border border-border/50 shadow-card" data-testid="profile-streak">
            <CardContent className="p-4 text-center">
              <Flame className="w-8 h-8 mx-auto mb-2 text-secondary" />
              <p className="text-2xl font-bold">{stats?.streak || 0}</p>
              <p className="text-xs text-muted-foreground">Day Streak</p>
            </CardContent>
          </Card>
          <Card className="border border-border/50 shadow-card" data-testid="profile-sessions">
            <CardContent className="p-4 text-center">
              <BarChart3 className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
              <p className="text-2xl font-bold">{stats?.total_sessions || 0}</p>
              <p className="text-xs text-muted-foreground">Sessions</p>
            </CardContent>
          </Card>
        </div>

        {/* Skill Scores */}
        <Card className="mb-8 border border-border/50 shadow-card" data-testid="skill-scores-card">
          <CardHeader>
            <CardTitle className="font-heading">Skill Scores</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-social" />
                  <span className="font-medium">Social Skills</span>
                </div>
                <span className="font-bold">{stats?.social_score || 0}</span>
              </div>
              <Progress value={Math.min(100, ((stats?.social_score || 0) / 10))} className="h-2" />
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Brain className="w-5 h-5 text-cognitive" />
                  <span className="font-medium">Cognitive</span>
                </div>
                <span className="font-bold">{stats?.cognitive_score || 0}</span>
              </div>
              <Progress value={Math.min(100, ((stats?.cognitive_score || 0) / 10))} className="h-2" />
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <MessageCircle className="w-5 h-5 text-conversation" />
                  <span className="font-medium">Conversation</span>
                </div>
                <span className="font-bold">{stats?.conversation_score || 0}</span>
              </div>
              <Progress value={Math.min(100, ((stats?.conversation_score || 0) / 10))} className="h-2" />
            </div>
          </CardContent>
        </Card>

        {/* Recent Sessions */}
        <Card className="border border-border/50 shadow-card" data-testid="recent-sessions-card">
          <CardHeader>
            <CardTitle className="font-heading">Recent Sessions</CardTitle>
          </CardHeader>
          <CardContent>
            {history.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">
                No sessions yet. Start training to see your history!
              </p>
            ) : (
              <div className="space-y-4">
                {history.slice(0, 10).map((session, index) => (
                  <div 
                    key={session.id} 
                    className="flex items-center justify-between p-4 rounded-xl bg-muted/50"
                    data-testid={`session-history-${index}`}
                  >
                    <div className="flex items-center gap-3">
                      {session.module_type === 'social' && <Users className="w-5 h-5 text-social" />}
                      {session.module_type === 'cognitive' && <Brain className="w-5 h-5 text-cognitive" />}
                      {session.module_type === 'conversation' && <MessageCircle className="w-5 h-5 text-conversation" />}
                      <div>
                        <p className="font-medium capitalize">{session.module_type}</p>
                        <p className="text-xs text-muted-foreground">{session.scenario}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">Difficulty {session.difficulty}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(session.started_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default ProfilePage;
