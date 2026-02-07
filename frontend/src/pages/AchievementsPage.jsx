import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { 
  Brain, ArrowLeft, Trophy, Footprints, Users, MessageCircle,
  Flame, Calendar, Star, Award, Zap, CircleCheck, Lock
} from 'lucide-react';
import { toast } from 'sonner';

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

const ICON_MAP = {
  footprints: Footprints,
  users: Users,
  brain: Brain,
  'message-circle': MessageCircle,
  flame: Flame,
  calendar: Calendar,
  star: Star,
  award: Award,
  zap: Zap,
  'circle-check': CircleCheck
};

const AchievementsPage = () => {
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAchievements();
  }, []);

  const fetchAchievements = async () => {
    try {
      const response = await axios.get(`${API_URL}/achievements`);
      setAchievements(response.data);
    } catch (error) {
      toast.error('Failed to load achievements');
    } finally {
      setLoading(false);
    }
  };

  const unlockedCount = achievements.filter(a => a.unlocked).length;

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
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
              <Brain className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="font-heading text-xl font-bold hidden sm:block">MindMeld AI</span>
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8">
        <Link to="/dashboard">
          <Button variant="ghost" className="mb-6" data-testid="back-btn">
            <ArrowLeft className="mr-2 w-4 h-4" />
            Back to Dashboard
          </Button>
        </Link>

        <div className="text-center mb-8">
          <div className="w-20 h-20 rounded-2xl bg-yellow-500/20 flex items-center justify-center mx-auto mb-4">
            <Trophy className="w-10 h-10 text-yellow-500" />
          </div>
          <h1 className="font-heading text-3xl font-bold mb-2">Achievements</h1>
          <p className="text-muted-foreground">
            {unlockedCount} of {achievements.length} unlocked
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {achievements.map((achievement, index) => {
            const IconComponent = ICON_MAP[achievement.icon] || Trophy;
            
            return (
              <Card 
                key={achievement.id}
                className={`border ${
                  achievement.unlocked 
                    ? 'border-yellow-500/50 bg-yellow-500/5' 
                    : 'border-border/50 opacity-60'
                } shadow-card transition-all duration-300`}
                data-testid={`achievement-${achievement.id}`}
              >
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                      achievement.unlocked 
                        ? 'bg-yellow-500/20' 
                        : 'bg-muted'
                    }`}>
                      {achievement.unlocked ? (
                        <IconComponent className="w-7 h-7 text-yellow-500" />
                      ) : (
                        <Lock className="w-7 h-7 text-muted-foreground" />
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-lg">{achievement.name}</h3>
                      <p className="text-sm text-muted-foreground">{achievement.description}</p>
                      {achievement.unlocked && (
                        <p className="text-xs text-yellow-600 mt-2 font-medium">Unlocked!</p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </main>
    </div>
  );
};

export default AchievementsPage;
