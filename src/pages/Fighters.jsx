import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { 
  Search, 
  Filter, 
  X,
  Users,
  Loader2,
  UserPlus
} from 'lucide-react';
import { toast } from 'sonner';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import FighterCard from '../components/fighters/FighterCard';
import ChallengeModal from '../components/challenges/ChallengeModal';

export default function Fighters() {
  const [user, setUser] = useState(null);
  const [myProfile, setMyProfile] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    fighting_style: 'all',
    weight_class: 'all',
    experience_level: 'all'
  });

  const matchMyLevel = () => {
    if (myProfile) {
      setFilters({
        ...filters,
        weight_class: myProfile.weight_class || 'all',
        experience_level: myProfile.experience_level || 'all'
      });
      toast.success("Filters updated to match your profile");
    } else {
      toast.error("Please create a fighter profile first");
    }
  };
  const [challengeTarget, setChallengeTarget] = useState(null);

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

  const { data: fighters = [], isLoading } = useQuery({
    queryKey: ['fighters'],
    queryFn: () => base44.entities.Fighter.list('-wins', 100),
  });

  const filteredFighters = fighters.filter((fighter) => {
    // Exclude own profile
    if (user && fighter.user_email === user.email) return false;
    
    // Search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      if (!fighter.nickname?.toLowerCase().includes(query) &&
          !fighter.location?.toLowerCase().includes(query) &&
          !fighter.gym?.toLowerCase().includes(query)) {
        return false;
      }
    }
    
    // Filters
    if (filters.fighting_style !== 'all' && 
        !fighter.fighting_styles?.includes(filters.fighting_style)) {
      return false;
    }
    if (filters.weight_class !== 'all' && fighter.weight_class !== filters.weight_class) {
      return false;
    }
    if (filters.experience_level !== 'all' && fighter.experience_level !== filters.experience_level) {
      return false;
    }
    
    return true;
  });

  const clearFilters = () => {
    setFilters({
      fighting_style: 'all',
      weight_class: 'all',
      experience_level: 'all'
    });
    setSearchQuery('');
  };

  const hasActiveFilters = filters.fighting_style !== 'all' || 
                           filters.weight_class !== 'all' || 
                           filters.experience_level !== 'all' ||
                           searchQuery;

  return (
    <div className="min-h-screen bg-black py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            Find <span className="text-gold">Fighters</span>
          </h1>
          <p className="text-zinc-500">Browse and challenge fighters in the club</p>
        </div>

        {/* Search & Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
            <Input
              placeholder="Search by name, location, or gym..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-zinc-900 border-zinc-800 text-white focus:border-gold"
            />
          </div>
          
          {/* Desktop Filters */}
          <div className="hidden md:flex gap-3">
            <Select
              value={filters.fighting_style}
              onValueChange={(value) => setFilters({ ...filters, fighting_style: value })}
            >
              <SelectTrigger className="w-40 bg-zinc-900 border-zinc-800 text-white">
                <SelectValue placeholder="Fight Style" />
              </SelectTrigger>
              <SelectContent className="bg-zinc-900 border-zinc-800">
                <SelectItem value="all">All Styles</SelectItem>
                <SelectItem value="boxing">Boxing</SelectItem>
                <SelectItem value="kickboxing">Kickboxing</SelectItem>
                <SelectItem value="jiu_jitsu">Jiu-Jitsu</SelectItem>
                <SelectItem value="mma">MMA</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={filters.weight_class}
              onValueChange={(value) => setFilters({ ...filters, weight_class: value })}
            >
              <SelectTrigger className="w-44 bg-zinc-900 border-zinc-800 text-white">
                <SelectValue placeholder="Weight Class" />
              </SelectTrigger>
              <SelectContent className="bg-zinc-900 border-zinc-800">
                <SelectItem value="all">All Weights</SelectItem>
                <SelectItem value="flyweight">Flyweight</SelectItem>
                <SelectItem value="bantamweight">Bantamweight</SelectItem>
                <SelectItem value="featherweight">Featherweight</SelectItem>
                <SelectItem value="lightweight">Lightweight</SelectItem>
                <SelectItem value="welterweight">Welterweight</SelectItem>
                <SelectItem value="middleweight">Middleweight</SelectItem>
                <SelectItem value="light_heavyweight">Light Heavyweight</SelectItem>
                <SelectItem value="heavyweight">Heavyweight</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={filters.experience_level}
              onValueChange={(value) => setFilters({ ...filters, experience_level: value })}
            >
              <SelectTrigger className="w-40 bg-zinc-900 border-zinc-800 text-white">
                <SelectValue placeholder="Experience" />
              </SelectTrigger>
              <SelectContent className="bg-zinc-900 border-zinc-800">
                <SelectItem value="all">All Levels</SelectItem>
                <SelectItem value="beginner">Beginner</SelectItem>
                <SelectItem value="intermediate">Intermediate</SelectItem>
                <SelectItem value="advanced">Advanced</SelectItem>
                <SelectItem value="professional">Professional</SelectItem>
              </SelectContent>
            </Select>

            {hasActiveFilters && (
              <Button
                variant="ghost"
                onClick={clearFilters}
                className="text-zinc-400 hover:text-white"
              >
                <X className="w-4 h-4 mr-1" />
                Clear
              </Button>
            )}
            
            {user && (
              <Button 
                variant="outline" 
                className="border-gold text-gold hover:bg-gold hover:text-black ml-2"
                onClick={matchMyLevel}
              >
                <UserPlus className="w-4 h-4 mr-2" />
                Match My Level
              </Button>
            )}
          </div>

          {/* Mobile Filters */}
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" className="md:hidden border-zinc-800 text-zinc-300">
                <Filter className="w-4 h-4 mr-2" />
                Filters
                {hasActiveFilters && (
                  <span className="ml-2 w-2 h-2 rounded-full bg-gold" />
                )}
              </Button>
            </SheetTrigger>
            <SheetContent className="bg-zinc-900 border-zinc-800">
              <SheetHeader>
                <SheetTitle className="text-white">Filter Fighters</SheetTitle>
              </SheetHeader>
              <div className="space-y-6 mt-6">
                <div>
                  <label className="text-sm text-zinc-400 mb-2 block">Fight Style</label>
                  <Select
                    value={filters.fighting_style}
                    onValueChange={(value) => setFilters({ ...filters, fighting_style: value })}
                  >
                    <SelectTrigger className="w-full bg-zinc-800 border-zinc-700 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-zinc-800 border-zinc-700">
                      <SelectItem value="all">All Styles</SelectItem>
                      <SelectItem value="boxing">Boxing</SelectItem>
                      <SelectItem value="kickboxing">Kickboxing</SelectItem>
                      <SelectItem value="jiu_jitsu">Jiu-Jitsu</SelectItem>
                      <SelectItem value="mma">MMA</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm text-zinc-400 mb-2 block">Weight Class</label>
                  <Select
                    value={filters.weight_class}
                    onValueChange={(value) => setFilters({ ...filters, weight_class: value })}
                  >
                    <SelectTrigger className="w-full bg-zinc-800 border-zinc-700 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-zinc-800 border-zinc-700">
                      <SelectItem value="all">All Weights</SelectItem>
                      <SelectItem value="flyweight">Flyweight</SelectItem>
                      <SelectItem value="bantamweight">Bantamweight</SelectItem>
                      <SelectItem value="featherweight">Featherweight</SelectItem>
                      <SelectItem value="lightweight">Lightweight</SelectItem>
                      <SelectItem value="welterweight">Welterweight</SelectItem>
                      <SelectItem value="middleweight">Middleweight</SelectItem>
                      <SelectItem value="light_heavyweight">Light Heavyweight</SelectItem>
                      <SelectItem value="heavyweight">Heavyweight</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm text-zinc-400 mb-2 block">Experience Level</label>
                  <Select
                    value={filters.experience_level}
                    onValueChange={(value) => setFilters({ ...filters, experience_level: value })}
                  >
                    <SelectTrigger className="w-full bg-zinc-800 border-zinc-700 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-zinc-800 border-zinc-700">
                      <SelectItem value="all">All Levels</SelectItem>
                      <SelectItem value="beginner">Beginner</SelectItem>
                      <SelectItem value="intermediate">Intermediate</SelectItem>
                      <SelectItem value="advanced">Advanced</SelectItem>
                      <SelectItem value="professional">Professional</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {hasActiveFilters && (
                  <Button
                    variant="outline"
                    onClick={clearFilters}
                    className="w-full border-zinc-700 text-zinc-300"
                  >
                    Clear All Filters
                  </Button>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>

        {/* Results count */}
        <div className="flex items-center gap-2 mb-6 text-sm text-zinc-500">
          <Users className="w-4 h-4" />
          <span>{filteredFighters.length} fighters found</span>
        </div>

        {/* Fighter Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-gold" />
          </div>
        ) : filteredFighters.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredFighters.map((fighter) => (
              <FighterCard
                key={fighter.id}
                fighter={fighter}
                onChallenge={user && myProfile ? setChallengeTarget : null}
                showChallenge={!!user && !!myProfile}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="w-20 h-20 rounded-full bg-zinc-900 flex items-center justify-center mx-auto mb-4">
              <Users className="w-10 h-10 text-zinc-700" />
            </div>
            <h3 className="text-xl font-semibold mb-2">No fighters found</h3>
            <p className="text-zinc-500">Try adjusting your filters or search query</p>
          </div>
        )}
      </div>

      {/* Challenge Modal */}
      <ChallengeModal
        open={!!challengeTarget}
        onOpenChange={(open) => !open && setChallengeTarget(null)}
        opponent={challengeTarget}
      />
    </div>
  );
}