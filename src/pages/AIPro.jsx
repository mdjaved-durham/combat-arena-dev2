import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  BarChart,
  Bar
} from 'recharts';
import { 
  Brain, 
  Zap, 
  Target, 
  Activity, 
  ChevronLeft,
  Download,
  Share2,
  Lock
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

const MOCK_PERFORMANCE_DATA = [
  { month: 'Jan', winRate: 45, strikes: 120, stamina: 70 },
  { month: 'Feb', winRate: 52, strikes: 135, stamina: 75 },
  { month: 'Mar', winRate: 48, strikes: 140, stamina: 72 },
  { month: 'Apr', winRate: 61, strikes: 155, stamina: 80 },
  { month: 'May', winRate: 58, strikes: 150, stamina: 82 },
  { month: 'Jun', winRate: 67, strikes: 170, stamina: 85 },
  { month: 'Jul', winRate: 72, strikes: 180, stamina: 88 },
];

const MOCK_RADAR_DATA = [
  { subject: 'Striking', A: 120, fullMark: 150 },
  { subject: 'Grappling', A: 98, fullMark: 150 },
  { subject: 'Stamina', A: 86, fullMark: 150 },
  { subject: 'Speed', A: 99, fullMark: 150 },
  { subject: 'Defense', A: 85, fullMark: 150 },
  { subject: 'Power', A: 65, fullMark: 150 },
];

const MOCK_STRIKE_DATA = [
  { name: 'Jab', count: 450 },
  { name: 'Cross', count: 320 },
  { name: 'Hook', count: 210 },
  { name: 'Uppercut', count: 150 },
  { name: 'Kicks', count: 180 },
];

export default function AIPro() {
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

  if (!user) return null;

  return (
    <div className="min-h-screen bg-black text-white pb-20">
      {/* Header */}
      <div className="bg-zinc-900 border-b border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex items-center gap-4">
              <Link to={createPageUrl('Dashboard')}>
                <Button variant="ghost" size="icon" className="text-zinc-400 hover:text-white">
                  <ChevronLeft className="w-6 h-6" />
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold flex items-center gap-2">
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-500">AI PRO Analytics</span>
                  <span className="px-2 py-0.5 rounded text-[10px] bg-purple-500/20 text-purple-300 border border-purple-500/30 uppercase tracking-wider font-bold">Beta</span>
                </h1>
                <p className="text-zinc-400 text-sm">Advanced combat metrics and predictions</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="border-zinc-700 text-zinc-400">
                <Download className="w-4 h-4 mr-2" /> Export Report
              </Button>
              <Button variant="outline" size="sm" className="border-zinc-700 text-zinc-400">
                <Share2 className="w-4 h-4 mr-2" /> Share
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {/* Top Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-zinc-400">Win Probability</p>
                <Brain className="w-4 h-4 text-purple-500" />
              </div>
              <div className="text-3xl font-bold text-white">68%</div>
              <p className="text-xs text-green-400 flex items-center gap-1">
                <Activity className="w-3 h-3" /> +4.2% vs last match
              </p>
            </CardContent>
          </Card>
          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-zinc-400">Reaction Time</p>
                <Zap className="w-4 h-4 text-yellow-500" />
              </div>
              <div className="text-3xl font-bold text-white">0.24s</div>
              <p className="text-xs text-green-400">-0.02s improvement</p>
            </CardContent>
          </Card>
          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-zinc-400">Strike Accuracy</p>
                <Target className="w-4 h-4 text-red-500" />
              </div>
              <div className="text-3xl font-bold text-white">58%</div>
              <p className="text-xs text-zinc-500">Top 15% of welterweights</p>
            </CardContent>
          </Card>
          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-zinc-400">Cardio Index</p>
                <Activity className="w-4 h-4 text-blue-500" />
              </div>
              <div className="text-3xl font-bold text-white">92</div>
              <p className="text-xs text-green-400">Peak condition</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="performance" className="space-y-6">
          <TabsList className="bg-zinc-900 border border-zinc-800">
            <TabsTrigger value="performance">Performance History</TabsTrigger>
            <TabsTrigger value="skills">Skill Breakdown</TabsTrigger>
            <TabsTrigger value="predictions" className="flex items-center gap-2">
              Match Predictions <Lock className="w-3 h-3" />
            </TabsTrigger>
          </TabsList>

          <TabsContent value="performance" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="bg-zinc-900 border-zinc-800">
                <CardHeader>
                  <CardTitle className="text-white">Win Rate Progression</CardTitle>
                  <CardDescription>6-month trend analysis</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={MOCK_PERFORMANCE_DATA}>
                        <defs>
                          <linearGradient id="colorWin" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#D4AF37" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                        <XAxis dataKey="month" stroke="#666" />
                        <YAxis stroke="#666" />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a' }}
                          itemStyle={{ color: '#fff' }}
                        />
                        <Area type="monotone" dataKey="winRate" stroke="#D4AF37" fillOpacity={1} fill="url(#colorWin)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-zinc-900 border-zinc-800">
                <CardHeader>
                  <CardTitle className="text-white">Strikes vs Stamina</CardTitle>
                  <CardDescription>Volume correlation metrics</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={MOCK_PERFORMANCE_DATA}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                        <XAxis dataKey="month" stroke="#666" />
                        <YAxis yAxisId="left" stroke="#666" />
                        <YAxis yAxisId="right" orientation="right" stroke="#666" />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a' }}
                          itemStyle={{ color: '#fff' }}
                        />
                        <Line yAxisId="left" type="monotone" dataKey="strikes" stroke="#3b82f6" strokeWidth={2} />
                        <Line yAxisId="right" type="monotone" dataKey="stamina" stroke="#22c55e" strokeWidth={2} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="skills" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="bg-zinc-900 border-zinc-800">
                <CardHeader>
                  <CardTitle className="text-white">Attribute Web</CardTitle>
                  <CardDescription>Relative strength assessment</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px] w-full flex justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart cx="50%" cy="50%" outerRadius="80%" data={MOCK_RADAR_DATA}>
                        <PolarGrid stroke="#333" />
                        <PolarAngleAxis dataKey="subject" tick={{ fill: '#9ca3af' }} />
                        <PolarRadiusAxis angle={30} domain={[0, 150]} tick={false} axisLine={false} />
                        <Radar
                          name="My Stats"
                          dataKey="A"
                          stroke="#8b5cf6"
                          fill="#8b5cf6"
                          fillOpacity={0.5}
                        />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-zinc-900 border-zinc-800">
                <CardHeader>
                  <CardTitle className="text-white">Strike Distribution</CardTitle>
                  <CardDescription>Technique frequency analysis</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={MOCK_STRIKE_DATA} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" stroke="#333" horizontal={false} />
                        <XAxis type="number" stroke="#666" />
                        <YAxis dataKey="name" type="category" stroke="#9ca3af" width={80} />
                        <Tooltip 
                          cursor={{fill: 'rgba(255, 255, 255, 0.05)'}}
                          contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a' }}
                          itemStyle={{ color: '#fff' }}
                        />
                        <Bar dataKey="count" fill="#D4AF37" radius={[0, 4, 4, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
          
          <TabsContent value="predictions">
            <div className="p-12 text-center bg-zinc-900/50 border border-zinc-800 border-dashed rounded-2xl">
              <Lock className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">Premium Feature</h3>
              <p className="text-zinc-500 max-w-md mx-auto mb-6">
                Match prediction engine and opponent analysis is available for PRO tier subscribers only.
              </p>
              <Button className="bg-gradient-to-r from-purple-600 to-blue-600 text-white border-none">
                Upgrade to PRO
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}