import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  PieChart, 
  Pie, 
  Cell
} from 'recharts';
import { 
  Trophy, 
  Users, 
  TrendingUp, 
  Eye, 
  MousePointerClick, 
  ArrowLeft,
  Calendar,
  Activity
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const COLORS = ['#D4AF37', '#333333', '#999999', '#FFFFFF', '#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

export default function CompetitionAnalytics() {
  const [user, setUser] = useState(null);
  const [timeRange, setTimeRange] = useState('all');

  useEffect(() => {
    const loadUser = async () => {
      try {
        const userData = await base44.auth.me();
        if (userData.role !== 'admin') {
          window.location.href = '/';
          return;
        }
        setUser(userData);
      } catch (e) {
        base44.auth.redirectToLogin();
      }
    };
    loadUser();
  }, []);

  const { data: competitions = [], isLoading } = useQuery({
    queryKey: ['admin-analytics-competitions'],
    queryFn: () => base44.entities.Competition.list('-start_date'),
    enabled: !!user,
  });

  const { data: fighters = [] } = useQuery({
    queryKey: ['admin-analytics-fighters'],
    queryFn: () => base44.entities.Fighter.list(),
    enabled: !!user,
  });

  if (isLoading || !user) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-gold" />
      </div>
    );
  }

  // Calculate Metrics
  const totalCompetitions = competitions.length;
  const totalParticipants = competitions.reduce((acc, curr) => acc + (curr.participants?.length || 0), 0);
  const totalViews = competitions.reduce((acc, curr) => acc + (curr.views || 0), 0);
  const avgParticipants = totalCompetitions > 0 ? (totalParticipants / totalCompetitions).toFixed(1) : 0;

  // Data for Charts
  const participantGrowthData = competitions
    .slice()
    .sort((a, b) => new Date(a.start_date) - new Date(b.start_date))
    .map(comp => ({
      name: comp.name.length > 15 ? comp.name.substring(0, 15) + '...' : comp.name,
      date: new Date(comp.start_date).toLocaleDateString(),
      participants: comp.participants?.length || 0
    }));

  const engagementData = competitions.map(comp => ({
    name: comp.name.length > 15 ? comp.name.substring(0, 15) + '...' : comp.name,
    views: comp.views || 0,
    signups: comp.participants?.length || 0,
    conversion: comp.views > 0 ? ((comp.participants?.length || 0) / comp.views * 100).toFixed(1) : 0
  }));

  // Fight Type Distribution
  const fightTypeCount = competitions.reduce((acc, curr) => {
    acc[curr.fight_type] = (acc[curr.fight_type] || 0) + 1;
    return acc;
  }, {});

  const pieData = Object.keys(fightTypeCount).map(type => ({
    name: type.replace('_', ' ').toUpperCase(),
    value: fightTypeCount[type]
  }));

  return (
    <div className="min-h-screen bg-black py-8 px-4 text-white">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Link to={createPageUrl('Admin')}>
                <Button variant="ghost" size="icon" className="text-zinc-400 hover:text-white">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <h1 className="text-3xl font-bold">Analytics Dashboard</h1>
            </div>
            <p className="text-zinc-500 ml-11">Competition performance and engagement insights</p>
          </div>
          
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-[180px] bg-zinc-900 border-zinc-800">
              <SelectValue placeholder="Time Range" />
            </SelectTrigger>
            <SelectContent className="bg-zinc-900 border-zinc-800 text-white">
              <SelectItem value="all">All Time</SelectItem>
              <SelectItem value="year">This Year</SelectItem>
              <SelectItem value="month">This Month</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Key Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-zinc-400">Total Competitions</CardTitle>
              <Trophy className="h-4 w-4 text-gold" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{totalCompetitions}</div>
              <p className="text-xs text-zinc-500">Lifetime events</p>
            </CardContent>
          </Card>

          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-zinc-400">Total Participants</CardTitle>
              <Users className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{totalParticipants}</div>
              <p className="text-xs text-zinc-500">Fighters joined</p>
            </CardContent>
          </Card>

          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-zinc-400">Avg. Participation</CardTitle>
              <Activity className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{avgParticipants}</div>
              <p className="text-xs text-zinc-500">Fighters per event</p>
            </CardContent>
          </Card>

          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-zinc-400">Total Views</CardTitle>
              <Eye className="h-4 w-4 text-purple-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{totalViews}</div>
              <p className="text-xs text-zinc-500">Competition page views</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts Section 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Participant Growth */}
          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader>
              <CardTitle className="text-white">Participant Growth Trend</CardTitle>
            </CardHeader>
            <CardContent className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={participantGrowthData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                  <XAxis dataKey="date" stroke="#666" />
                  <YAxis stroke="#666" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#111', borderColor: '#333', color: '#fff' }}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="participants" stroke="#D4AF37" strokeWidth={2} activeDot={{ r: 8 }} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Fight Type Distribution */}
          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader>
              <CardTitle className="text-white">Event Type Distribution</CardTitle>
            </CardHeader>
            <CardContent className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#111', borderColor: '#333' }} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Engagement & Conversion Chart */}
        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader>
            <CardTitle className="text-white">Engagement & Conversion</CardTitle>
            <p className="text-sm text-zinc-500">Views vs. Sign-ups per Competition</p>
          </CardHeader>
          <CardContent className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={engagementData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                <XAxis dataKey="name" stroke="#666" />
                <YAxis stroke="#666" />
                <Tooltip 
                  cursor={{ fill: '#222' }}
                  contentStyle={{ backgroundColor: '#111', borderColor: '#333', color: '#fff' }}
                />
                <Legend />
                <Bar dataKey="views" fill="#333333" name="Views" radius={[4, 4, 0, 0]} />
                <Bar dataKey="signups" fill="#D4AF37" name="Sign-ups" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}