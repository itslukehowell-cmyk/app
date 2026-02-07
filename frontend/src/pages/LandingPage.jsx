import { Link } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Brain, Users, MessageCircle, Sparkles, Target, Trophy, Zap, ArrowRight } from 'lucide-react';

const LandingPage = () => {
  const features = [
    {
      icon: Users,
      title: "Social Skills",
      description: "Master social interactions through realistic AI-powered conversations and scenarios.",
      color: "text-social",
      bgColor: "bg-social/10"
    },
    {
      icon: Brain,
      title: "Cognitive Training",
      description: "Sharpen your mind with adaptive puzzles, logic challenges, and critical thinking exercises.",
      color: "text-cognitive",
      bgColor: "bg-cognitive/10"
    },
    {
      icon: MessageCircle,
      title: "Conversation Skills",
      description: "Practice interviews, presentations, and difficult conversations with AI coaching.",
      color: "text-conversation",
      bgColor: "bg-conversation/10"
    }
  ];

  const benefits = [
    { icon: Sparkles, text: "AI-Powered Adaptive Learning" },
    { icon: Target, text: "Personalized Difficulty Levels" },
    { icon: Trophy, text: "Achievements & Progress Tracking" },
    { icon: Zap, text: "Daily Challenges" }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 glass border-b border-border/50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
              <Brain className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="font-heading text-xl font-bold">MindMeld AI</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link to="/login">
              <Button variant="ghost" data-testid="nav-login-btn">Log In</Button>
            </Link>
            <Link to="/register">
              <Button className="rounded-full px-6" data-testid="nav-register-btn">Get Started</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-24 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-12 gap-8 items-center">
          <div className="col-span-12 lg:col-span-7 space-y-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/20 text-sm font-medium">
              <Sparkles className="w-4 h-4" />
              <span>Powered by GPT-5.2</span>
            </div>
            <h1 className="font-heading text-5xl sm:text-6xl lg:text-7xl font-bold leading-tight tracking-tight">
              Master Your <span className="text-primary">Mind</span> & <span className="text-secondary">Social</span> Skills
            </h1>
            <p className="text-lg text-muted-foreground max-w-xl">
              An adaptive AI coach that helps you develop social skills, cognitive abilities, 
              and conversation mastery through personalized training sessions.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/register">
                <Button size="lg" className="rounded-full px-8 py-6 text-lg font-bold shadow-lg hover:shadow-glow transition-shadow" data-testid="hero-get-started-btn">
                  Start Training Free
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <Link to="/login">
                <Button size="lg" variant="outline" className="rounded-full px-8 py-6 text-lg" data-testid="hero-login-btn">
                  I Have an Account
                </Button>
              </Link>
            </div>
            <div className="flex flex-wrap gap-6 pt-4">
              {benefits.map((benefit, index) => (
                <div key={index} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <benefit.icon className="w-4 h-4 text-primary" />
                  <span>{benefit.text}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="col-span-12 lg:col-span-5 relative">
            <div className="relative aspect-square">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-secondary/20 to-accent/20 rounded-3xl" />
              <img 
                src="https://images.unsplash.com/photo-1764336312138-14a5368a6cd3?crop=entropy&cs=srgb&fm=jpg&q=85&w=600" 
                alt="AI Mind Training"
                className="relative z-10 w-full h-full object-cover rounded-3xl mix-blend-luminosity opacity-90"
              />
              <div className="absolute -bottom-6 -left-6 z-20 p-6 rounded-2xl glass shadow-card animate-float">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-accent flex items-center justify-center">
                    <Trophy className="w-6 h-6 text-accent-foreground" />
                  </div>
                  <div>
                    <p className="font-bold">Level Up!</p>
                    <p className="text-sm text-muted-foreground">+150 XP earned</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 px-6 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-heading text-4xl sm:text-5xl font-bold mb-4">Three Pillars of Growth</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Our AI adapts to your skill level, providing personalized challenges that grow with you.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card 
                key={index} 
                className="group bg-card border border-border/50 rounded-2xl shadow-card hover:shadow-hover hover:-translate-y-1 transition-all duration-300"
                data-testid={`feature-card-${index}`}
              >
                <CardContent className="p-8">
                  <div className={`w-14 h-14 rounded-2xl ${feature.bgColor} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                    <feature.icon className={`w-7 h-7 ${feature.color}`} />
                  </div>
                  <h3 className="font-heading text-2xl font-bold mb-3">{feature.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-heading text-4xl sm:text-5xl font-bold mb-4">How It Works</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Simple steps to transform your cognitive and social abilities.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { step: "01", title: "Create Account", desc: "Sign up and set your goals" },
              { step: "02", title: "Choose Module", desc: "Pick social, cognitive, or conversation" },
              { step: "03", title: "Train with AI", desc: "Practice with adaptive scenarios" },
              { step: "04", title: "Track Progress", desc: "Earn XP and unlock achievements" }
            ].map((item, index) => (
              <div key={index} className="relative p-6 rounded-2xl bg-muted/50 border border-border/50">
                <span className="font-mono text-6xl font-bold text-primary/10">{item.step}</span>
                <h3 className="font-heading text-xl font-bold mt-2 mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6 bg-primary text-primary-foreground">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="font-heading text-4xl sm:text-5xl font-bold mb-6">Ready to Transform Your Skills?</h2>
          <p className="text-lg opacity-90 mb-8 max-w-2xl mx-auto">
            Join thousands of learners who are already improving their social and cognitive abilities with MindMeld AI.
          </p>
          <Link to="/register">
            <Button size="lg" variant="secondary" className="rounded-full px-8 py-6 text-lg font-bold" data-testid="cta-get-started-btn">
              Get Started for Free
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-border/50">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Brain className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-heading font-bold">MindMeld AI</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © 2024 MindMeld AI. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
