# MindMeld AI - Product Requirements Document

## Original Problem Statement
A adaptive OpenAI app that helps with social skills, cognitive thinking, and conversation skills on different difficulty levels. With hero pages and user account creation features. All features included with conversation simulations.

## User Personas
1. **Social Learners** - People with social anxiety looking to improve interaction skills
2. **Professionals** - Career-focused individuals wanting to enhance communication
3. **Students** - Young learners developing cognitive and social abilities
4. **Personal Growth Seekers** - Anyone seeking self-improvement

## Core Requirements (Static)
- AI-powered adaptive learning using GPT-5.2
- Three training modules: Social Skills, Cognitive Training, Conversation Practice
- Adaptive difficulty levels (1-5) based on user performance
- User authentication (JWT-based)
- Progress tracking with XP and levels
- Gamification (achievements, streaks, daily challenges)
- Conversation simulations with real-time AI feedback

## Architecture
- **Frontend**: React with Tailwind CSS + Shadcn UI
- **Backend**: FastAPI with async MongoDB
- **AI**: OpenAI GPT-5.2 via emergentintegrations library
- **Database**: MongoDB for users, sessions, achievements

## What's Been Implemented (Jan 2026)

### Backend API Endpoints
- `/api/auth/register` - User registration
- `/api/auth/login` - User authentication
- `/api/auth/me` - Get current user
- `/api/training/start` - Start training session
- `/api/training/chat` - AI conversation
- `/api/training/end/{id}` - End session
- `/api/training/scenarios/{type}` - Get scenarios
- `/api/progress/stats` - User statistics
- `/api/progress/history` - Session history
- `/api/challenges/daily` - Daily challenges
- `/api/achievements` - User achievements

### Frontend Pages
- Landing page with hero section
- Login/Register pages
- Dashboard with stats and modules
- Social Skills training module
- Cognitive Training module
- Conversation Practice module
- Achievements page
- Profile page

### Features
- 10 unique achievements to unlock
- 3 daily challenges generated per day
- 8 scenarios per training module
- XP-based leveling system
- Streak tracking
- Real-time chat with AI coach

## Prioritized Backlog

### P0 (Critical)
- [x] Core authentication
- [x] AI chat integration
- [x] Training modules
- [x] Progress tracking

### P1 (High)
- [ ] Password reset functionality
- [ ] Session history with chat logs
- [ ] Performance analytics dashboard
- [ ] Custom scenario creation

### P2 (Medium)
- [ ] Social sharing of achievements
- [ ] Leaderboards
- [ ] Voice input support
- [ ] Mobile app optimization

## Next Action Items
1. Add detailed performance analytics
2. Implement session replay/review feature
3. Add more achievement types
4. Consider adding multiplayer/group exercises
