import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Trophy, 
  Calendar, 
  MapPin, 
  Users, 
  Gift,
  Loader2,
  Check,
  ChevronRight
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from 'sonner';
import { motion } from 'framer-motion';

const fightTypeIcons = {
  boxing: '🥊',
  kickboxing: '🦵',
  jiu_jitsu: '🥋',
  mma: '⚔️'
};

const statusColors = {
  upcoming: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  registration_open: 'bg-green-500/20 text-green-400 border-green-500/30',
  in_progress: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  completed: 'bg-zinc-500/20 text-zinc-400 border-zinc-500/30'
};

export default function Competitions() {
  const [user, setUser] = useState(null);
  const queryClient = useQueryClient();
  const [viewedIds, setViewedIds] = useState(new Set());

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

  const { data: competitions = [], isLoading } = useQuery({
    queryKey: ['competitions'],
    queryFn: () => base44.entities.Competition.list('-start_date'),
  });

  useEffect(() => {
    if (competitions.length > 0) {
      const params = new URLSearchParams(window.location.search);
      const id = params.get('id');
      if (id && !viewedIds.has(id)) {
        const competition = competitions.find(c => c.id === id);
        if (competition) {
          // Increment views
          base44.entities.Competition.update(id, {
            views: (competition.views || 0) + 1
          });
          setViewedIds(prev => new Set(prev).add(id));
          
          // Scroll to element
          const element = document.getElementById(`comp-${id}`);
          if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'center' });
            // Add highlight effect temporarily
            element.classList.add('ring-2', 'ring-gold');
            setTimeout(() => element.classList.remove('ring-2', 'ring-gold'), 2000);
          }
        }
      }
    }
  }, [competitions, viewedIds]);

  const { data: fighters = [] } = useQuery({
    queryKey: ['fighters-lookup'],
    queryFn: () => base44.entities.Fighter.list(),
  });

  // Find my profile from the fighters list
  const myProfile = user ? fighters.find(f => f.user_email === user.email) : null;

  const joinMutation = useMutation({
    mutationFn: async (competition) => {
      const updatedParticipants = [...(competition.participants || []), user.email];
      return base44.entities.Competition.update(competition.id, {
        participants: updatedParticipants
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['competitions'] });
      toast.success('Successfully joined competition!');
    }
  });

  const leaveMutation = useMutation({
    mutationFn: async (competition) => {
      const updatedParticipants = (competition.participants || []).filter(p => p !== user.email);
      return base44.entities.Competition.update(competition.id, {
        participants: updatedParticipants
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['competitions'] });
      toast.success('Left competition');
    }
  });

  const isJoined = (competition) => {
    return user && competition.participants?.includes(user.email);
  };

  const canJoin = (competition) => {
    if (!user) return false;
    if (competition.status !== 'registration_open') return false;
    if (isJoined(competition)) return false;
    if (competition.max_participants && 
        (competition.participants?.length || 0) >= competition.max_participants) {
      return false;
    }
    return true;
  };

  const getFighter = (email) => fighters.find(f => f.user_email === email);

  const openCompetitions = competitions.filter(c => c.status === 'registration_open');
  const upcomingCompetitions = competitions.filter(c => c.status === 'upcoming');
  const ongoingCompetitions = competitions.filter(c => c.status === 'in_progress');
  const pastCompetitions = competitions.filter(c => c.status === 'completed');

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-gold" />
      </div>
    );
  }

  const CompetitionCard = ({ competition, featured = false }) => (
    <motion.div
      id={`comp-${competition.id}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-zinc-900 rounded-2xl border border-zinc-800 overflow-hidden hover:border-gold/30 transition-all ${
        featured ? 'md:col-span-2' : ''
      }`}
    >
      {/* Banner */}
      <div className={`relative ${featured ? 'h-64' : 'h-48'}`}>
        {competition.banner_image ? (
          <img 
            src={competition.banner_image} 
            alt={competition.name} 
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-gold/20 via-zinc-900 to-zinc-900 flex items-center justify-center">
            <Trophy className="w-16 h-16 text-gold/30" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
        
        {/* Status Badge */}
        <div className="absolute top-4 left-4">
          <Badge className={`${statusColors[competition.status]} border capitalize`}>
            {competition.status?.replace('_', ' ')}
          </Badge>
        </div>

        {/* Fight Type Badge */}
        <div className="absolute top-4 right-4">
          <Badge className="bg-black/60 text-white border-none">
            {fightTypeIcons[competition.fight_type]} {competition.fight_type?.replace('_', ' ')}
          </Badge>
        </div>

        {/* Title */}
        <div className="absolute bottom-4 left-4 right-4">
          <h3 className={`font-bold text-white ${featured ? 'text-2xl' : 'text-xl'}`}>
            {competition.name}
          </h3>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {competition.description && (
          <p className="text-zinc-400 text-sm mb-4 line-clamp-2">{competition.description}</p>
        )}

        <div className="flex flex-wrap gap-4 text-sm text-zinc-500 mb-4">
          <div className="flex items-center gap-1">
            <Calendar className="w-4 h-4" />
            <span>{new Date(competition.start_date).toLocaleDateString()}</span>
            {competition.end_date && (
              <span>- {new Date(competition.end_date).toLocaleDateString()}</span>
            )}
          </div>
          {competition.location && (
            <div className="flex items-center gap-1">
              <MapPin className="w-4 h-4" />
              <span>{competition.location}</span>
            </div>
          )}
          <div className="flex items-center gap-1">
            <Users className="w-4 h-4" />
            <span>
              {competition.participants?.length || 0}
              {competition.max_participants ? `/${competition.max_participants}` : ''} joined
            </span>
          </div>
        </div>

        {competition.prize && (
          <div className="flex items-center gap-2 mb-4 p-3 bg-gold/10 rounded-xl border border-gold/20">
            <Gift className="w-5 h-5 text-gold" />
            <span className="text-sm text-gold font-medium">{competition.prize}</span>
          </div>
        )}

        {competition.weight_class && competition.weight_class !== 'open' && (
          <Badge variant="outline" className="border-zinc-700 text-zinc-400 mb-4 capitalize">
            {competition.weight_class?.replace('_', ' ')}
          </Badge>
        )}

        {/* Participants Preview */}
        {competition.participants?.length > 0 && (
          <div className="flex items-center gap-2 mb-4">
            <div className="flex -space-x-2">
              {competition.participants.slice(0, 5).map((email, idx) => {
                const fighter = getFighter(email);
                return (
                  <div 
                    key={idx}
                    className="w-8 h-8 rounded-full bg-zinc-800 border-2 border-zinc-900 overflow-hidden"
                  >
                    {fighter?.profile_image ? (
                      <img src={fighter.profile_image} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-zinc-500">
                        {email[0].toUpperCase()}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            {competition.participants.length > 5 && (
              <span className="text-xs text-zinc-500">+{competition.participants.length - 5} more</span>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3">
          {isJoined(competition) ? (
            <>
              <Button 
                variant="outline" 
                className="flex-1 border-green-500/50 text-green-500"
                disabled
              >
                <Check className="w-4 h-4 mr-2" />
                Joined
              </Button>
              {competition.status === 'registration_open' && (
                <Button
                  variant="outline"
                  onClick={() => leaveMutation.mutate(competition)}
                  className="border-zinc-700 text-zinc-400 hover:text-red-500 hover:border-red-500/50"
                >
                  Leave
                </Button>
              )}
            </>
          ) : canJoin(competition) ? (
            <Button
              onClick={() => joinMutation.mutate(competition)}
              className="flex-1 btn-gold"
              disabled={joinMutation.isPending}
            >
              {joinMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <ChevronRight className="w-4 h-4 mr-2" />
              )}
              Join Competition
            </Button>
          ) : (
            <Button
              variant="outline"
              className="flex-1 border-zinc-700 text-zinc-500"
              disabled
            >
              {!user ? 'Sign in to join' : 
               competition.status === 'completed' ? 'Completed' :
               competition.status === 'in_progress' ? 'In Progress' :
               'Registration closed'}
            </Button>
          )}
        </div>

        {/* Winner */}
        {competition.status === 'completed' && competition.winner_email && (
          <div className="mt-4 pt-4 border-t border-zinc-800">
            <div className="flex items-center gap-3 p-3 bg-gold/10 rounded-xl">
              <Trophy className="w-6 h-6 text-gold" />
              <div>
                <p className="text-xs text-zinc-500">Winner</p>
                <p className="font-bold text-gold">
                  {getFighter(competition.winner_email)?.nickname || 'Unknown'}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-black py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl md:text-4xl font-bold mb-2">
          <span className="text-gold">Competitions</span>
        </h1>
        <p className="text-zinc-500 mb-8">Join tournaments and prove your skills</p>

        {/* Open Registration */}
        {openCompetitions.length > 0 && (
          <section className="mb-12">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <h2 className="text-xl font-bold">Open for Registration</h2>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              {openCompetitions.map((comp, idx) => (
                <CompetitionCard key={comp.id} competition={comp} featured={idx === 0} />
              ))}
            </div>
          </section>
        )}

        {/* Ongoing */}
        {ongoingCompetitions.length > 0 && (
          <section className="mb-12">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <span className="text-yellow-500">⚡</span> In Progress
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {ongoingCompetitions.map((comp) => (
                <CompetitionCard key={comp.id} competition={comp} />
              ))}
            </div>
          </section>
        )}

        {/* Upcoming */}
        {upcomingCompetitions.length > 0 && (
          <section className="mb-12">
            <h2 className="text-xl font-bold mb-6">Upcoming</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {upcomingCompetitions.map((comp) => (
                <CompetitionCard key={comp.id} competition={comp} />
              ))}
            </div>
          </section>
        )}

        {/* Past */}
        {pastCompetitions.length > 0 && (
          <section>
            <h2 className="text-xl font-bold mb-6 text-zinc-500">Past Competitions</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {pastCompetitions.map((comp) => (
                <CompetitionCard key={comp.id} competition={comp} />
              ))}
            </div>
          </section>
        )}

        {/* Empty State */}
        {competitions.length === 0 && (
          <div className="text-center py-20 bg-zinc-900/50 rounded-2xl border border-zinc-800">
            <Trophy className="w-16 h-16 text-zinc-700 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No competitions yet</h3>
            <p className="text-zinc-500">Check back soon for upcoming events!</p>
          </div>
        )}
      </div>
    </div>
  );
}