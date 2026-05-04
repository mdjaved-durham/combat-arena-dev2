import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { 
  Swords, 
  Trophy, 
  Users, 
  ChevronRight,
  Flame,
  Target,
  Award,
  Bot,
  LineChart,
  Zap,
  Dumbbell,
  Activity,
  Brain,
  User
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { motion } from 'framer-motion';

export default function Home() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const userData = await base44.auth.me();
        setUser(userData);
      } catch (e) {
        setUser(null);
      }
    };
    loadUser();
  }, []);

  const { data: competitions = [] } = useQuery({
    queryKey: ['competitions-home'],
    queryFn: () => base44.entities.Competition.filter({ status: 'registration_open' }, '-created_date', 3),
  });

  const { data: fighters = [] } = useQuery({
    queryKey: ['fighters-home'],
    queryFn: () => base44.entities.Fighter.list('-wins', 6),
  });

  const fightStyles = [
    { 
      name: 'Boxing', 
      image: 'https://images.unsplash.com/photo-1529025147382-f2d265c8149c?w=800&q=80', 
      description: 'The sweet science of punches' 
    },
    { 
      name: 'Kickboxing', 
      image: 'https://images.unsplash.com/photo-1545015477-a190725df01b?w=800&q=80', 
      description: 'Strikes with hands and feet' 
    },
    { 
      name: 'Jiu-Jitsu', 
      image: 'https://images.unsplash.com/photo-1602827115160-a9e732f05533?w=800&q=80', 
      description: 'The gentle art of submission' 
    },
    { 
      name: 'MMA', 
      image: 'https://images.unsplash.com/photo-1683105164144-fdd8a29bd8c9?w=800&q=80', 
      description: 'Mixed martial arts combat' 
    },
  ];

  return (
    <div className="min-h-screen bg-black">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1509563268479-0f004cf3f58b?w=1920&q=80')] bg-cover bg-center opacity-60" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/70 to-black" />
        
        <div className="relative z-10 max-w-5xl mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-zinc-900/80 border border-zinc-800 mb-8">
              <Flame className="w-4 h-4 text-gold" />
              <span className="text-sm text-zinc-400">Choose your Battle</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tight mb-6">
              <span className="text-white">ENTER THE</span>
              <br />
              <span className="text-gold">FIGHT CLUB</span>
            </h1>
            
            <p className="text-lg md:text-xl text-zinc-400 max-w-2xl mx-auto mb-10">
              Challenge fighters, join competitions, and prove your worth in the ring. 
              Your journey to glory starts here.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {user ? (
                <>
                  <Link to={createPageUrl('Fighters')}>
                    <Button className="btn-gold px-8 py-6 text-lg">
                      Find Opponents
                      <ChevronRight className="w-5 h-5 ml-2" />
                    </Button>
                  </Link>
                  <Link to={createPageUrl('Competitions')}>
                    <Button variant="outline" className="border-gold text-gold hover:bg-gold hover:text-black px-8 py-6 text-lg">
                      Join Competition
                    </Button>
                  </Link>
                </>
              ) : (
                <Button 
                  className="btn-gold px-8 py-6 text-lg"
                  onClick={() => base44.auth.redirectToLogin()}
                >
                  Join the Club
                  <ChevronRight className="w-5 h-5 ml-2" />
                </Button>
              )}
            </div>
          </motion.div>
        </div>

        {/* Animated scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2">
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ repeat: Infinity, duration: 2 }}
          >
            {/* Boxing Glove Icon */}
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M17 6C17 3.79086 15.2091 2 13 2H11C8.79086 2 7 3.79086 7 6V13H17V6Z" fill="#FFD700" stroke="black" strokeWidth="1.5"/>
              <path d="M7 8C5.34315 8 4 9.34315 4 11V13C4 14.6569 5.34315 16 7 16V8Z" fill="#FFD700" stroke="black" strokeWidth="1.5"/>
              <rect x="7" y="13" width="10" height="6" rx="2" fill="#111111" stroke="#FFD700" strokeWidth="1.5"/>
              <path d="M12 13V6" stroke="black" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.2"/>
            </svg>
          </motion.div>
        </div>
      </section>

      {/* Fight Styles */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Choose Your <span className="text-gold">Discipline</span></h2>
            <p className="text-zinc-500">Multiple fighting styles, one destination</p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {fightStyles.map((style, index) => (
              <motion.div
                key={style.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="relative group cursor-pointer h-96"
              >
                <div className="absolute inset-0 bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden transition-all duration-500 group-hover:border-gold/50 group-hover:shadow-[0_0_30px_rgba(212,175,55,0.2)]">
                  {/* Background Image */}
                  <div className="absolute inset-0">
                    <img 
                      src={style.image} 
                      alt={style.name} 
                      className="w-full h-full object-cover opacity-50 group-hover:opacity-70 group-hover:scale-110 transition-all duration-700 grayscale group-hover:grayscale-0" 
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent" />
                  </div>
                  
                  {/* Content */}
                  <div className="absolute inset-0 p-6 flex flex-col justify-end text-center z-10">
                    <div className="transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                      <h3 className="text-3xl font-black text-white mb-2 group-hover:text-gold transition-colors uppercase italic tracking-wider drop-shadow-lg">
                        {style.name}
                      </h3>
                      <p className="text-sm text-zinc-200 group-hover:text-white transition-colors opacity-0 group-hover:opacity-100 duration-300 font-medium drop-shadow-md">
                        {style.description}
                      </p>
                    </div>
                  </div>
                  
                  {/* Gold accent line at bottom */}
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-gold transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 z-20" />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Features Section */}
      <section className="py-20 px-4 bg-zinc-900/30 border-y border-zinc-800">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-12">
            <div className="flex-1 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold/10 border border-gold/20 text-gold text-xs font-medium tracking-wider">
                <Bot className="w-3 h-3" />
                <span>CoreStrike AI <span className="opacity-70 text-[10px] ml-1">Pat. Pend.</span></span>
              </div>
              <h2 className="text-3xl md:text-5xl font-bold leading-tight">
                Master Your Craft with <br/>
                <span className="text-gold">Vector AI</span>
              </h2>
              <p className="text-lg text-zinc-400">
                Stop guessing. Start dominating. Our proprietary AI engine analyzes thousands of data points to give you the competitive edge.
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4">
                {[
                  { icon: LineChart, title: "Performance Analytics", desc: "Deep dive into your fight metrics and tendencies" },
                  { icon: Brain, title: "Smart Matchmaking", desc: "Find opponents that match your skill progression" },
                  { icon: Zap, title: "Predictive Strategy", desc: "Win probability and opponent weakness analysis" },
                  { icon: Dumbbell, title: "Adaptive Training", desc: "Customized regimens based on your goals" }
                ].map((feature, i) => (
                  <div key={i} className="flex gap-4">
                    <div className="w-12 h-12 rounded-xl bg-zinc-800 flex items-center justify-center shrink-0 border border-zinc-700">
                      <feature.icon className="w-6 h-6 text-gold" />
                    </div>
                    <div>
                      <h4 className="font-bold text-white mb-1">{feature.title}</h4>
                      <p className="text-sm text-zinc-500">{feature.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="flex-1 relative w-full">
              <div className="relative z-10 bg-gradient-to-br from-zinc-900 to-black border border-zinc-800 rounded-2xl p-6 shadow-2xl">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-bold text-white flex items-center gap-2">
                    <Activity className="w-5 h-5 text-gold" />
                    Fight IQ Analysis
                  </h3>
                  <span className="text-xs text-green-500 font-mono animate-pulse">LIVE TRACKING</span>
                </div>
                
                {/* Mock AI Visualization */}
                <div className="space-y-4 font-mono text-xs">
                  <div className="space-y-2">
                    <div className="flex justify-between text-zinc-400">
                      <span>Striking Accuracy</span>
                      <span className="text-white">87%</span>
                    </div>
                    <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }} 
                        whileInView={{ width: '87%' }} 
                        transition={{ duration: 1.5, ease: "easeOut" }}
                        className="h-full bg-gold" 
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-zinc-400">
                      <span>Grappling Efficiency</span>
                      <span className="text-white">92%</span>
                    </div>
                    <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }} 
                        whileInView={{ width: '92%' }} 
                        transition={{ duration: 1.5, delay: 0.2, ease: "easeOut" }}
                        className="h-full bg-gold" 
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-zinc-400">
                      <span>Stamina Management</span>
                      <span className="text-white">78%</span>
                    </div>
                    <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }} 
                        whileInView={{ width: '78%' }} 
                        transition={{ duration: 1.5, delay: 0.4, ease: "easeOut" }}
                        className="h-full bg-gold" 
                      />
                    </div>
                  </div>
                  
                  <div className="p-4 bg-gold/10 border border-gold/20 rounded-lg mt-6">
                    <p className="text-gold mb-1 font-bold">AI Recommendation:</p>
                    <p className="text-zinc-300">Focus on increasing cardio output in rounds 2-3. High probability of opponent fatigue.</p>
                  </div>
                </div>
              </div>
              
              {/* Decorative elements */}
              <div className="absolute -top-10 -right-10 w-64 h-64 bg-gold/10 rounded-full blur-3xl -z-10 opacity-50" />
              <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -z-10 opacity-50" />
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 px-4 bg-zinc-900/50">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-3 gap-8">
            <div className="text-center">
              <div className="text-3xl md:text-5xl font-black text-gold mb-2">{fighters.length || '0'}+</div>
              <div className="text-zinc-500 text-sm md:text-base">Registered Fighters</div>
            </div>
            <div className="text-center">
              <div className="text-3xl md:text-5xl font-black text-gold mb-2">{competitions.length || '0'}</div>
              <div className="text-zinc-500 text-sm md:text-base">Active Competitions</div>
            </div>
            <div className="text-center">
              <div className="text-3xl md:text-5xl font-black text-gold mb-2">4</div>
              <div className="text-zinc-500 text-sm md:text-base">Fight Disciplines</div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Competitions */}
      {competitions.length > 0 && (
        <section className="py-20 px-4">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-10">
              <div>
                <h2 className="text-3xl md:text-4xl font-bold mb-2">Upcoming <span className="text-gold">Competitions</span></h2>
                <p className="text-zinc-500">Join and prove your worth</p>
              </div>
              <Link to={createPageUrl('Competitions')}>
                <Button variant="ghost" className="text-gold hover:text-gold hover:bg-zinc-900">
                  View All <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {competitions.map((comp, index) => (
                <motion.div
                  key={comp.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-zinc-900 rounded-2xl overflow-hidden border border-zinc-800 hover:border-gold/50 transition-all duration-300"
                >
                  {comp.banner_image ? (
                    <img src={comp.banner_image} alt={comp.name} className="w-full h-48 object-cover" />
                  ) : (
                    <div className="w-full h-48 bg-gradient-to-br from-zinc-800 to-zinc-900 flex items-center justify-center">
                      <Trophy className="w-16 h-16 text-gold/30" />
                    </div>
                  )}
                  <div className="p-6">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="px-2 py-1 rounded-full bg-gold/20 text-gold text-xs font-medium uppercase">
                        {comp.fight_type?.replace('_', ' ')}
                      </span>
                      <span className="px-2 py-1 rounded-full bg-zinc-800 text-zinc-400 text-xs">
                        {comp.weight_class || 'Open'}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold mb-2">{comp.name}</h3>
                    <p className="text-zinc-500 text-sm mb-4 line-clamp-2">{comp.description}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-zinc-400">
                        {new Date(comp.start_date).toLocaleDateString()}
                      </span>
                      <Link to={createPageUrl(`Competitions?id=${comp.id}`)}>
                        <Button size="sm" className="btn-gold">
                          Join Now
                        </Button>
                      </Link>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Top Fighters */}
      {fighters.length > 0 && (
        <section className="py-20 px-4 bg-zinc-900/30">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-10">
              <div>
                <h2 className="text-3xl md:text-4xl font-bold mb-2">Top <span className="text-gold">Fighters</span></h2>
                <p className="text-zinc-500">The best in the club</p>
              </div>
              <Link to={createPageUrl('Fighters')}>
                <Button variant="ghost" className="text-gold hover:text-gold hover:bg-zinc-900">
                  View All <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {fighters.slice(0, 6).map((fighter, index) => (
                <motion.div
                  key={fighter.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Link to={createPageUrl(`FighterProfile?id=${fighter.id}`)}>
                    <div className="group relative bg-zinc-900 rounded-xl overflow-hidden border border-zinc-800 hover:border-gold/50 transition-all">
                      <div className="aspect-square">
                        {fighter.profile_image ? (
                          <img src={fighter.profile_image} alt={fighter.nickname} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-zinc-800 to-zinc-900 flex items-center justify-center">
                            <User className="w-12 h-12 text-zinc-700" />
                          </div>
                        )}
                      </div>
                      <div className="p-3">
                        <h4 className="font-bold text-sm truncate">{fighter.nickname}</h4>
                        <div className="flex items-center gap-1 text-xs text-zinc-500">
                          <span className="text-green-500">{fighter.wins || 0}W</span>
                          <span>-</span>
                          <span className="text-red-500">{fighter.losses || 0}L</span>
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="py-24 px-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-gold/10 to-transparent" />
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <Award className="w-16 h-16 text-gold mx-auto mb-6" />
          <h2 className="text-3xl md:text-5xl font-bold mb-6">
            Ready to <span className="text-gold">Fight</span>?
          </h2>
          <p className="text-lg text-zinc-400 mb-8 max-w-2xl mx-auto">
            Create your fighter profile, challenge opponents, and climb the ranks. 
            Your legacy awaits.
          </p>
          {user ? (
            <Link to={createPageUrl('Profile')}>
              <Button className="btn-gold px-8 py-6 text-lg">
                Join Now
                <ChevronRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
          ) : (
            <Button 
              className="btn-gold px-8 py-6 text-lg"
              onClick={() => base44.auth.redirectToLogin()}
            >
              Get Started Now
              <ChevronRight className="w-5 h-5 ml-2" />
            </Button>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-zinc-800">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded gold-gradient flex items-center justify-center">
              <Swords className="w-4 h-4 text-black" />
            </div>
            <span className="font-bold">FIGHT<span className="text-gold">CLUB</span></span>
          </div>
          <div className="text-sm text-zinc-500">
            © 2026 Hamdan, Inc. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}