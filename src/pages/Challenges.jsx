import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Swords, 
  Check, 
  X, 
  Clock, 
  MapPin, 
  Calendar,
  MessageSquare,
  Loader2,
  Trophy,
  User
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

const fightTypeIcons = {
  boxing: '🥊',
  kickboxing: '🦵',
  jiu_jitsu: '🥋',
  mma: '⚔️'
};

const statusColors = {
  pending: 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30',
  accepted: 'bg-green-500/20 text-green-500 border-green-500/30',
  declined: 'bg-red-500/20 text-red-500 border-red-500/30',
  completed: 'bg-blue-500/20 text-blue-500 border-blue-500/30'
};

export default function Challenges() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [resultModal, setResultModal] = useState(null);
  const [selectedWinner, setSelectedWinner] = useState('');
  const [selectedResult, setSelectedResult] = useState('');
  const queryClient = useQueryClient();

  useEffect(() => {
    const loadUser = async () => {
      try {
        const userData = await base44.auth.me();
        setUser(userData);
      } catch (e) {
        base44.auth.redirectToLogin();
      } finally {
        setIsLoading(false);
      }
    };
    loadUser();
  }, []);

  const { data: challenges = [], isLoading: loadingChallenges } = useQuery({
    queryKey: ['challenges', user?.email],
    queryFn: async () => {
      if (!user) return [];
      const sent = await base44.entities.Challenge.filter({ challenger_email: user.email });
      const received = await base44.entities.Challenge.filter({ opponent_email: user.email });
      return [...sent, ...received].sort((a, b) => 
        new Date(b.created_date) - new Date(a.created_date)
      );
    },
    enabled: !!user,
  });

  const { data: fighters = [] } = useQuery({
    queryKey: ['fighters-lookup'],
    queryFn: () => base44.entities.Fighter.list(),
  });

  const getFighter = (email) => fighters.find(f => f.user_email === email);

  const updateChallenge = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Challenge.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['challenges'] });
      toast.success('Challenge updated');
    }
  });

  const handleAccept = (challenge) => {
    updateChallenge.mutate({ id: challenge.id, data: { status: 'accepted' } });
  };

  const handleDecline = (challenge) => {
    updateChallenge.mutate({ id: challenge.id, data: { status: 'declined' } });
  };

  const handleRecordResult = async () => {
    if (!selectedWinner || !selectedResult) {
      toast.error('Please select winner and result');
      return;
    }

    await updateChallenge.mutateAsync({
      id: resultModal.id,
      data: {
        status: 'completed',
        winner_email: selectedWinner,
        result: selectedResult
      }
    });

    // Update fighter records
    const winner = getFighter(selectedWinner);
    const loser = getFighter(
      selectedWinner === resultModal.challenger_email 
        ? resultModal.opponent_email 
        : resultModal.challenger_email
    );

    if (winner) {
      await base44.entities.Fighter.update(winner.id, {
        wins: (winner.wins || 0) + 1
      });
    }
    if (loser) {
      await base44.entities.Fighter.update(loser.id, {
        losses: (loser.losses || 0) + 1
      });
    }

    setResultModal(null);
    setSelectedWinner('');
    setSelectedResult('');
    toast.success('Result recorded!');
  };

  const receivedChallenges = challenges.filter(c => c.opponent_email === user?.email && c.status === 'pending');
  const sentChallenges = challenges.filter(c => c.challenger_email === user?.email);
  const acceptedChallenges = challenges.filter(c => c.status === 'accepted');
  const completedChallenges = challenges.filter(c => c.status === 'completed');

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-gold" />
      </div>
    );
  }

  const ChallengeCard = ({ challenge, type }) => {
    const isReceived = type === 'received';
    const opponent = getFighter(isReceived ? challenge.challenger_email : challenge.opponent_email);
    
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-zinc-900 rounded-2xl border border-zinc-800 overflow-hidden"
      >
        <div className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-zinc-800 overflow-hidden">
                {opponent?.profile_image ? (
                  <img src={opponent.profile_image} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <User className="w-6 h-6 text-zinc-600" />
                  </div>
                )}
              </div>
              <div>
                <h3 className="font-bold text-lg">{opponent?.nickname || 'Unknown Fighter'}</h3>
                <div className="flex items-center gap-2 text-sm text-zinc-500">
                  <span>{fightTypeIcons[challenge.fight_type]}</span>
                  <span className="capitalize">{challenge.fight_type?.replace('_', ' ')}</span>
                </div>
              </div>
            </div>
            <Badge className={`${statusColors[challenge.status]} border capitalize`}>
              {challenge.status}
            </Badge>
          </div>

          {challenge.message && (
            <div className="mb-4 p-3 bg-zinc-800/50 rounded-xl">
              <div className="flex items-start gap-2">
                <MessageSquare className="w-4 h-4 text-zinc-500 mt-0.5" />
                <p className="text-sm text-zinc-400">{challenge.message}</p>
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-4 text-sm text-zinc-500">
            {challenge.proposed_date && (
              <div className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                <span>{new Date(challenge.proposed_date).toLocaleDateString()}</span>
              </div>
            )}
            {challenge.location && (
              <div className="flex items-center gap-1">
                <MapPin className="w-4 h-4" />
                <span>{challenge.location}</span>
              </div>
            )}
          </div>

          {/* Actions */}
          {challenge.status === 'pending' && isReceived && (
            <div className="flex gap-3 mt-4 pt-4 border-t border-zinc-800">
              <Button
                onClick={() => handleDecline(challenge)}
                variant="outline"
                className="flex-1 border-red-500/50 text-red-500 hover:bg-red-500/10"
              >
                <X className="w-4 h-4 mr-2" />
                Decline
              </Button>
              <Button
                onClick={() => handleAccept(challenge)}
                className="flex-1 btn-gold"
              >
                <Check className="w-4 h-4 mr-2" />
                Accept
              </Button>
            </div>
          )}

          {challenge.status === 'accepted' && (
            <div className="mt-4 pt-4 border-t border-zinc-800">
              <Button
                onClick={() => setResultModal(challenge)}
                className="w-full btn-gold"
              >
                <Trophy className="w-4 h-4 mr-2" />
                Record Fight Result
              </Button>
            </div>
          )}

          {challenge.status === 'completed' && (
            <div className="mt-4 pt-4 border-t border-zinc-800">
              <div className="flex items-center justify-center gap-2 p-3 bg-zinc-800/50 rounded-xl">
                <Trophy className="w-5 h-5 text-gold" />
                <span className="text-sm">
                  Winner: <span className="font-bold text-gold">
                    {getFighter(challenge.winner_email)?.nickname || 'Unknown'}
                  </span>
                  <span className="text-zinc-500 ml-2">via {challenge.result}</span>
                </span>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen bg-black py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl md:text-4xl font-bold mb-2">
          My <span className="text-gold">Challenges</span>
        </h1>
        <p className="text-zinc-500 mb-8">Manage your fight challenges</p>

        {receivedChallenges.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse" />
              <h2 className="font-semibold text-lg">Pending Challenges ({receivedChallenges.length})</h2>
            </div>
            <div className="grid gap-4">
              {receivedChallenges.map((challenge) => (
                <ChallengeCard key={challenge.id} challenge={challenge} type="received" />
              ))}
            </div>
          </div>
        )}

        <Tabs defaultValue="sent" className="space-y-6">
          <TabsList className="bg-zinc-900 border border-zinc-800">
            <TabsTrigger value="sent" className="data-[state=active]:bg-gold data-[state=active]:text-black">
              Sent ({sentChallenges.length})
            </TabsTrigger>
            <TabsTrigger value="accepted" className="data-[state=active]:bg-gold data-[state=active]:text-black">
              Accepted ({acceptedChallenges.length})
            </TabsTrigger>
            <TabsTrigger value="history" className="data-[state=active]:bg-gold data-[state=active]:text-black">
              History ({completedChallenges.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="sent">
            {loadingChallenges ? (
              <div className="flex justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-gold" />
              </div>
            ) : sentChallenges.length > 0 ? (
              <div className="grid gap-4">
                {sentChallenges.map((challenge) => (
                  <ChallengeCard key={challenge.id} challenge={challenge} type="sent" />
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-zinc-900/50 rounded-2xl border border-zinc-800">
                <Swords className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
                <h3 className="font-semibold mb-2">No challenges sent</h3>
                <p className="text-zinc-500 text-sm">Find a fighter and send your first challenge!</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="accepted">
            {acceptedChallenges.length > 0 ? (
              <div className="grid gap-4">
                {acceptedChallenges.map((challenge) => (
                  <ChallengeCard key={challenge.id} challenge={challenge} type="accepted" />
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-zinc-900/50 rounded-2xl border border-zinc-800">
                <Clock className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
                <h3 className="font-semibold mb-2">No accepted challenges</h3>
                <p className="text-zinc-500 text-sm">Accepted challenges will appear here</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="history">
            {completedChallenges.length > 0 ? (
              <div className="grid gap-4">
                {completedChallenges.map((challenge) => (
                  <ChallengeCard key={challenge.id} challenge={challenge} type="completed" />
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-zinc-900/50 rounded-2xl border border-zinc-800">
                <Trophy className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
                <h3 className="font-semibold mb-2">No fight history</h3>
                <p className="text-zinc-500 text-sm">Completed fights will show here</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Record Result Modal */}
      <Dialog open={!!resultModal} onOpenChange={(open) => !open && setResultModal(null)}>
        <DialogContent className="bg-zinc-900 border-zinc-800 text-white">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-gold" />
              Record Fight Result
            </DialogTitle>
          </DialogHeader>
          
          {resultModal && (
            <div className="space-y-6 mt-4">
              <div>
                <label className="text-sm text-zinc-400 mb-2 block">Winner</label>
                <Select value={selectedWinner} onValueChange={setSelectedWinner}>
                  <SelectTrigger className="bg-zinc-800 border-zinc-700 text-white">
                    <SelectValue placeholder="Select winner" />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-800 border-zinc-700">
                    <SelectItem value={resultModal.challenger_email}>
                      {getFighter(resultModal.challenger_email)?.nickname || 'Challenger'}
                    </SelectItem>
                    <SelectItem value={resultModal.opponent_email}>
                      {getFighter(resultModal.opponent_email)?.nickname || 'Opponent'}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm text-zinc-400 mb-2 block">Result Type</label>
                <Select value={selectedResult} onValueChange={setSelectedResult}>
                  <SelectTrigger className="bg-zinc-800 border-zinc-700 text-white">
                    <SelectValue placeholder="How did they win?" />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-800 border-zinc-700">
                    <SelectItem value="ko">KO (Knockout)</SelectItem>
                    <SelectItem value="tko">TKO (Technical Knockout)</SelectItem>
                    <SelectItem value="submission">Submission</SelectItem>
                    <SelectItem value="decision">Decision</SelectItem>
                    <SelectItem value="draw">Draw</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button onClick={handleRecordResult} className="w-full btn-gold">
                Confirm Result
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}