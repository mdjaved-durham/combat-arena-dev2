import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { 
  Trophy, 
  Users, 
  Swords, 
  Activity, 
  TrendingUp, 
  Calendar,
  ArrowRight,
  Zap,
  Brain
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Radar, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  ResponsiveContainer,
  PolarRadiusAxis
} from 'recharts';

export default function Dashboard() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const userData = await base44.auth.me();
        setUser(userData);
      } catch (e) {
        base44.auth.redirectToLogin();
      }
    };
    loadUser();
  }, []);

  const { data: fighter } = useQuery({
    queryKey: ['my-fighter-profile'],
    queryFn: async () => {
      const profiles = await base44.entities.Fighter.filter({ user_email: user?.email });
      return profiles[0];
    },
    enabled: !!user,
  });

  const { data: upcomingCompetitions = [] } = useQuery({
    queryKey: ['upcoming-competitions'],
    queryFn: () => base44.entities.Competition.filter({ status: 'upcoming' }, 'start_date', 3),
  });

  const { data: activeChallenges = [] } = useQuery({
    queryKey: ['active-challenges'],
    queryFn: async () => {
      if (!user) return [];
      const challenges = await base44.entities.Challenge.list();
      return challenges.filter(c => 
        (c.challenger_email === user.email || c.opponent_email === user.email) && 
        c.status === 'pending'
      ).slice(0, 3);
    },
    enabled: !!user,
  });

  const chartData = [
    { subject: 'Striking', A: 120, fullMark: 150 },
    { subject: 'Grappling', A: 98, fullMark: 150 },
    { subject: 'Defense', A: 86, fullMark: 150 },
    { subject: 'Stamina', A: 99, fullMark: 150 },
    { subject: 'Speed', A: 85, fullMark: 150 },
    { subject: 'Power', A: 65, fullMark: 150 },
  ];

  if (!user) return null;

  return (
    <div className="min-h-screen bg-black py-8 px-4">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Welcome Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white">
              Welcome back, <span className="text-gold">{fighter?.nickname || user.full_name || 'Fighter'}</span>
            </h1>
            <p className="text-zinc-400">Here's what's happening in your corner today.</p>
          </div>
          <Link to={createPageUrl('AIPro')}>
            <Button className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 border-none text-white shadow-[0_0_15px_rgba(147,51,234,0.5)]">
              <Brain className="w-4 h-4 mr-2" />
              Launch AI PRO Analytics
            </Button>
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-zinc-400">Total Wins</CardTitle>
              <Trophy className="h-4 w-4 text-gold" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{fighter?.wins || 0}</div>
              <p className="text-xs text-zinc-500">Matches won</p>
            </CardContent>
          </Card>
          
          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-zinc-400">Fight IQ</CardTitle>
              <Brain className="h-4 w-4 text-purple-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">124</div>
              <p className="text-xs text-purple-400">+12% this month</p>
            </CardContent>
          </Card>

          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-zinc-400">Active Challenges</CardTitle>
              <Swords className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{activeChallenges.length}</div>
              <p className="text-xs text-zinc-500">Pending response</p>
            </CardContent>
          </Card>

          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-zinc-400">Rank</CardTitle>
              <Activity className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">#42</div>
              <p className="text-xs text-green-400">Top 5% of fighters</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Main Content Area */}
          <div className="md:col-span-2 space-y-8">
            
            {/* AI Highlights Section */}
            <div className="bg-zinc-900/50 rounded-2xl border border-zinc-800 p-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl -z-10" />
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Zap className="w-5 h-5 text-gold" />
                  AI Performance Insights
                </h2>
                <Badge className="bg-purple-500/20 text-purple-300 border-purple-500/30">PRO FEATURE</Badge>
              </div>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-zinc-900 p-4 rounded-xl border border-zinc-800 h-64 flex items-center justify-center relative">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
                      <PolarGrid stroke="#333" />
                      <PolarAngleAxis dataKey="subject" tick={{ fill: '#888', fontSize: 12 }} />
                      <Radar
                        name="My Stats"
                        dataKey="A"
                        stroke="#D4AF37"
                        strokeWidth={2}
                        fill="#D4AF37"
                        fillOpacity={0.3}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                  <div className="absolute bottom-2 right-2 text-[10px] text-zinc-600">
                    Generated by AI
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="bg-zinc-900 p-4 rounded-xl border border-zinc-800">
                    <h3 className="text-sm text-zinc-400 mb-2">Stamina Projection</h3>
                    <div className="h-2 bg-zinc-800 rounded-full overflow-hidden mb-2">
                      <div className="h-full bg-green-500 w-[85%]" />
                    </div>
                    <p className="text-xs text-white">Peaking for next match. Recommended: Intervals on Tuesday.</p>
                  </div>
                  <div className="bg-zinc-900 p-4 rounded-xl border border-zinc-800">
                    <h3 className="text-sm text-zinc-400 mb-2">Technique Score</h3>
                    <div className="h-2 bg-zinc-800 rounded-full overflow-hidden mb-2">
                      <div className="h-full bg-blue-500 w-[72%]" />
                    </div>
                    <p className="text-xs text-white">Focus on footwork. Left hook accuracy is up 4%.</p>
                  </div>
                </div>
              </div>
              
              <div className="mt-6 flex justify-end">
                <Link to={createPageUrl('AIPro')}>
                  <Button variant="link" className="text-gold hover:text-white p-0">
                    View Full Analysis <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
              </div>
            </div>

            {/* Recent Challenges */}
            <div>
              <h2 className="text-xl font-bold text-white mb-4">Recent Activity</h2>
              <div className="space-y-3">
                {activeChallenges.length > 0 ? (
                  activeChallenges.map(challenge => (
                    <div key={challenge.id} className="flex items-center justify-between p-4 bg-zinc-900 rounded-xl border border-zinc-800">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center">
                          <Swords className="w-5 h-5 text-zinc-500" />
                        </div>
                        <div>
                          <p className="font-medium text-white">Challenge from {challenge.challenger_email}</p>
                          <p className="text-xs text-zinc-500">{new Date(challenge.created_date).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <Link to={createPageUrl('Challenges')}>
                        <Button size="sm" variant="outline" className="border-zinc-700">View</Button>
                      </Link>
                    </div>
                  ))
                ) : (
                  <div className="text-center p-8 bg-zinc-900/50 rounded-xl border border-zinc-800 border-dashed">
                    <p className="text-zinc-500">No active challenges</p>
                    <Link to={createPageUrl('Fighters')}>
                      <Button variant="link" className="text-gold mt-2">Find an opponent</Button>
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Upcoming Competitions Widget */}
            <div className="bg-zinc-900 rounded-2xl border border-zinc-800 p-6">
              <h3 className="font-bold text-white mb-4 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-gold" />
                Upcoming Events
              </h3>
              <div className="space-y-4">
                {upcomingCompetitions.length > 0 ? (
                  upcomingCompetitions.map(comp => (
                    <Link key={comp.id} to={createPageUrl(`Competitions?id=${comp.id}`)}>
                      <div className="group cursor-pointer">
                        <div className="text-sm font-medium text-white group-hover:text-gold transition-colors">
                          {comp.name}
                        </div>
                        <div className="text-xs text-zinc-500 mt-1">
                          {new Date(comp.start_date).toLocaleDateString()}
                        </div>
                      </div>
                    </Link>
                  ))
                ) : (
                  <p className="text-sm text-zinc-500">No upcoming events</p>
                )}
              </div>
              <div className="mt-4 pt-4 border-t border-zinc-800">
                <Link to={createPageUrl('Competitions')}>
                  <Button variant="ghost" size="sm" className="w-full text-zinc-400 hover:text-white">
                    View Calendar
                  </Button>
                </Link>
              </div>
            </div>

            {/* Quick Links */}
            <div className="bg-zinc-900 rounded-2xl border border-zinc-800 p-6">
              <h3 className="font-bold text-white mb-4">Quick Links</h3>
              <div className="space-y-2">
                <Link to={createPageUrl('Profile')} className="block">
                  <Button variant="outline" className="w-full justify-start border-zinc-700 text-zinc-300 hover:text-white hover:bg-zinc-800">
                    <Users className="w-4 h-4 mr-2" /> Edit Profile
                  </Button>
                </Link>
                <Link to={createPageUrl('Fighters')} className="block">
                  <Button variant="outline" className="w-full justify-start border-zinc-700 text-zinc-300 hover:text-white hover:bg-zinc-800">
                    <Swords className="w-4 h-4 mr-2" /> Find Opponents
                  </Button>
                </Link>
                <Link to={createPageUrl('AIPro')} className="block">
                  <Button variant="outline" className="w-full justify-start border-zinc-700 text-zinc-300 hover:text-white hover:bg-zinc-800">
                    <TrendingUp className="w-4 h-4 mr-2" /> Stats & Analytics
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}