import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { 
  User, 
  MapPin, 
  Dumbbell,
  Trophy,
  Swords,
  Image as ImageIcon,
  Video,
  ChevronLeft,
  Loader2
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ChallengeModal from '../components/challenges/ChallengeModal';
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";

const fightStyleIcons = {
  boxing: '🥊',
  kickboxing: '🦵',
  jiu_jitsu: '🥋',
  mma: '⚔️'
};

export default function FighterProfile() {
  const [user, setUser] = useState(null);
  const [myProfile, setMyProfile] = useState(null);
  const [challengeOpen, setChallengeOpen] = useState(false);
  const [lightboxImage, setLightboxImage] = useState(null);
  
  const urlParams = new URLSearchParams(window.location.search);
  const fighterId = urlParams.get('id');

  useEffect(() => {
    const loadUser = async () => {
      try {
        const userData = await base44.auth.me();
        setUser(userData);
        const profiles = await base44.entities.Fighter.filter({ user_email: userData.email });
        if (profiles.length > 0) setMyProfile(profiles[0]);
      } catch (e) {
        setUser(null);
      }
    };
    loadUser();
  }, []);

  const { data: fighter, isLoading } = useQuery({
    queryKey: ['fighter', fighterId],
    queryFn: async () => {
      const fighters = await base44.entities.Fighter.filter({ id: fighterId });
      return fighters[0];
    },
    enabled: !!fighterId,
  });

  const { data: challenges = [] } = useQuery({
    queryKey: ['fighter-challenges', fighter?.user_email],
    queryFn: async () => {
      if (!fighter) return [];
      const asChal = await base44.entities.Challenge.filter({ 
        challenger_email: fighter.user_email,
        status: 'completed'
      });
      const asOpp = await base44.entities.Challenge.filter({ 
        opponent_email: fighter.user_email,
        status: 'completed'
      });
      return [...asChal, ...asOpp];
    },
    enabled: !!fighter,
  });

  const winRate = fighter && (fighter.wins + fighter.losses > 0)
    ? Math.round((fighter.wins / (fighter.wins + fighter.losses)) * 100)
    : 0;

  const isOwnProfile = user && fighter && user.email === fighter.user_email;
  const canChallenge = user && myProfile && !isOwnProfile;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-gold" />
      </div>
    );
  }

  if (!fighter) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center">
        <User className="w-16 h-16 text-zinc-700 mb-4" />
        <h2 className="text-xl font-bold mb-2">Fighter not found</h2>
        <Link to={createPageUrl('Fighters')}>
          <Button variant="outline" className="mt-4 border-gold text-gold">
            <ChevronLeft className="w-4 h-4 mr-2" />
            Back to Fighters
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      {/* Hero Section */}
      <div className="relative">
        {/* Background */}
        <div className="absolute inset-0 h-80">
          {fighter.profile_image ? (
            <img 
              src={fighter.profile_image} 
              alt="" 
              className="w-full h-full object-cover blur-2xl opacity-30"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-gold/20 to-zinc-900" />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/50 to-black" />
        </div>

        {/* Content */}
        <div className="relative max-w-5xl mx-auto px-4 pt-8">
          {/* Back button */}
          <Link to={createPageUrl('Fighters')}>
            <Button variant="ghost" className="text-zinc-400 hover:text-white mb-6">
              <ChevronLeft className="w-4 h-4 mr-2" />
              All Fighters
            </Button>
          </Link>

          <div className="flex flex-col md:flex-row gap-8">
            {/* Profile Image */}
            <div className="w-48 h-48 md:w-64 md:h-64 rounded-2xl overflow-hidden bg-zinc-900 border-4 border-zinc-800 flex-shrink-0 mx-auto md:mx-0">
              {fighter.profile_image ? (
                <img 
                  src={fighter.profile_image} 
                  alt={fighter.nickname} 
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <User className="w-20 h-20 text-zinc-700" />
                </div>
              )}
            </div>

            {/* Info */}
            <div className="flex-1 text-center md:text-left">
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mb-3">
                {fighter.experience_level && (
                  <Badge className="bg-gold text-black font-medium capitalize">
                    {fighter.experience_level}
                  </Badge>
                )}
                {fighter.weight_class && (
                  <Badge variant="outline" className="border-zinc-700 text-zinc-300 capitalize">
                    {fighter.weight_class?.replace('_', ' ')}
                  </Badge>
                )}
              </div>

              <h1 className="text-4xl md:text-5xl font-black mb-2">{fighter.nickname}</h1>
              
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-zinc-400 mb-6">
                {fighter.location && (
                  <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    <span>{fighter.location}</span>
                  </div>
                )}
                {fighter.gym && (
                  <div className="flex items-center gap-1">
                    <Dumbbell className="w-4 h-4" />
                    <span>{fighter.gym}</span>
                  </div>
                )}
              </div>

              {/* Fighting Styles */}
              <div className="flex flex-wrap gap-2 justify-center md:justify-start mb-6">
                {fighter.fighting_styles?.map((style) => (
                  <span 
                    key={style}
                    className="px-3 py-1.5 rounded-lg bg-zinc-800 text-sm font-medium"
                  >
                    {fightStyleIcons[style]} {style.replace('_', ' ')}
                  </span>
                ))}
              </div>

              {/* Actions */}
              {canChallenge && (
                <Button 
                  onClick={() => setChallengeOpen(true)}
                  className="btn-gold px-8"
                >
                  <Swords className="w-4 h-4 mr-2" />
                  Challenge Fighter
                </Button>
              )}
              {isOwnProfile && (
                <Link to={createPageUrl('Profile')}>
                  <Button className="btn-gold px-8">
                    Edit Profile
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Stats & Content */}
      <div className="max-w-5xl mx-auto px-4 py-12">
        {/* Record Stats */}
        <div className="grid grid-cols-4 gap-4 mb-12">
          <div className="bg-zinc-900 rounded-2xl p-6 text-center border border-zinc-800">
            <div className="text-3xl md:text-4xl font-black text-green-500">{fighter.wins || 0}</div>
            <div className="text-sm text-zinc-500 mt-1">Wins</div>
          </div>
          <div className="bg-zinc-900 rounded-2xl p-6 text-center border border-zinc-800">
            <div className="text-3xl md:text-4xl font-black text-red-500">{fighter.losses || 0}</div>
            <div className="text-sm text-zinc-500 mt-1">Losses</div>
          </div>
          <div className="bg-zinc-900 rounded-2xl p-6 text-center border border-zinc-800">
            <div className="text-3xl md:text-4xl font-black text-zinc-400">{fighter.draws || 0}</div>
            <div className="text-sm text-zinc-500 mt-1">Draws</div>
          </div>
          <div className="bg-zinc-900 rounded-2xl p-6 text-center border border-zinc-800">
            <div className="text-3xl md:text-4xl font-black text-gold">{winRate}%</div>
            <div className="text-sm text-zinc-500 mt-1">Win Rate</div>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="about" className="space-y-6">
          <TabsList className="bg-zinc-900 border border-zinc-800">
            <TabsTrigger value="about" className="data-[state=active]:bg-gold data-[state=active]:text-black">
              About
            </TabsTrigger>
            <TabsTrigger value="gallery" className="data-[state=active]:bg-gold data-[state=active]:text-black">
              Gallery ({fighter.gallery_images?.length || 0})
            </TabsTrigger>
            <TabsTrigger value="videos" className="data-[state=active]:bg-gold data-[state=active]:text-black">
              Videos ({fighter.videos?.length || 0})
            </TabsTrigger>
            <TabsTrigger value="history" className="data-[state=active]:bg-gold data-[state=active]:text-black">
              Fight History
            </TabsTrigger>
          </TabsList>

          <TabsContent value="about">
            <div className="bg-zinc-900 rounded-2xl border border-zinc-800 p-6">
              {fighter.bio ? (
                <p className="text-zinc-300 whitespace-pre-wrap">{fighter.bio}</p>
              ) : (
                <p className="text-zinc-500 italic">No bio added yet.</p>
              )}
            </div>
          </TabsContent>

          <TabsContent value="gallery">
            {fighter.gallery_images?.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {fighter.gallery_images.map((url, index) => (
                  <div 
                    key={index}
                    className="aspect-square rounded-xl overflow-hidden cursor-pointer hover:opacity-80 transition-opacity"
                    onClick={() => setLightboxImage(url)}
                  >
                    <img src={url} alt="" className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-zinc-900/50 rounded-2xl border border-zinc-800">
                <ImageIcon className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
                <p className="text-zinc-500">No photos uploaded yet</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="videos">
            {fighter.videos?.length > 0 ? (
              <div className="grid md:grid-cols-2 gap-6">
                {fighter.videos.map((url, index) => (
                  <div key={index} className="rounded-xl overflow-hidden bg-zinc-900">
                    <video src={url} controls className="w-full aspect-video" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-zinc-900/50 rounded-2xl border border-zinc-800">
                <Video className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
                <p className="text-zinc-500">No videos uploaded yet</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="history">
            {challenges.length > 0 ? (
              <div className="space-y-4">
                {challenges.map((challenge) => {
                  const isWinner = challenge.winner_email === fighter.user_email;
                  return (
                    <div 
                      key={challenge.id}
                      className="bg-zinc-900 rounded-xl border border-zinc-800 p-4 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                          isWinner ? 'bg-green-500/20' : 'bg-red-500/20'
                        }`}>
                          {isWinner ? (
                            <Trophy className="w-6 h-6 text-green-500" />
                          ) : (
                            <span className="text-red-500 font-bold">L</span>
                          )}
                        </div>
                        <div>
                          <div className="font-medium">
                            {fightStyleIcons[challenge.fight_type]} {challenge.fight_type?.replace('_', ' ')}
                          </div>
                          <div className="text-sm text-zinc-500">
                            {new Date(challenge.updated_date).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      <Badge className={isWinner ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'}>
                        {isWinner ? 'Won' : 'Lost'} via {challenge.result}
                      </Badge>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12 bg-zinc-900/50 rounded-2xl border border-zinc-800">
                <Swords className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
                <p className="text-zinc-500">No completed fights yet</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Challenge Modal */}
      <ChallengeModal
        open={challengeOpen}
        onOpenChange={setChallengeOpen}
        opponent={fighter}
      />

      {/* Image Lightbox */}
      <Dialog open={!!lightboxImage} onOpenChange={(open) => !open && setLightboxImage(null)}>
        <DialogContent className="bg-transparent border-none max-w-4xl p-0">
          {lightboxImage && (
            <img src={lightboxImage} alt="" className="w-full h-auto rounded-lg" />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}