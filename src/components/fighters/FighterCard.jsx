import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';
import { User, MapPin, Trophy, Swords } from 'lucide-react';
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function FighterCard({ fighter, onChallenge, showChallenge = true }) {
  const fightStyleIcons = {
    boxing: '🥊',
    kickboxing: '🦵',
    jiu_jitsu: '🥋',
    mma: '⚔️'
  };

  const winRate = fighter.wins + fighter.losses > 0 
    ? Math.round((fighter.wins / (fighter.wins + fighter.losses)) * 100) 
    : 0;

  return (
    <div className="group bg-zinc-900 rounded-2xl overflow-hidden border border-zinc-800 hover:border-gold/50 transition-all duration-300">
      <Link to={createPageUrl(`FighterProfile?id=${fighter.id}`)}>
        <div className="relative aspect-[4/3]">
          {fighter.profile_image ? (
            <img 
              src={fighter.profile_image} 
              alt={fighter.nickname} 
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-zinc-800 to-zinc-900 flex items-center justify-center">
              <User className="w-20 h-20 text-zinc-700" />
            </div>
          )}
          
          {/* Overlay gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
          
          {/* Experience badge */}
          {fighter.experience_level && (
            <div className="absolute top-3 left-3">
              <Badge className="bg-gold/90 text-black font-medium capitalize">
                {fighter.experience_level}
              </Badge>
            </div>
          )}

          {/* Win rate */}
          <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-sm px-2 py-1 rounded-lg">
            <span className="text-sm font-bold text-gold">{winRate}%</span>
            <span className="text-xs text-zinc-400 ml-1">win rate</span>
          </div>

          {/* Bottom info */}
          <div className="absolute bottom-0 left-0 right-0 p-4">
            <h3 className="text-xl font-bold text-white mb-1">{fighter.nickname}</h3>
            {fighter.location && (
              <div className="flex items-center gap-1 text-sm text-zinc-400">
                <MapPin className="w-3 h-3" />
                <span>{fighter.location}</span>
              </div>
            )}
          </div>
        </div>
      </Link>
      
      <div className="p-4">
        {/* Fighting styles */}
        <div className="flex flex-wrap gap-2 mb-4">
          {fighter.fighting_styles?.map((style) => (
            <span 
              key={style} 
              className="text-xs bg-zinc-800 px-2 py-1 rounded-lg flex items-center gap-1"
            >
              {fightStyleIcons[style]} {style.replace('_', ' ')}
            </span>
          ))}
        </div>

        {/* Record */}
        <div className="flex items-center justify-between mb-4 p-3 bg-zinc-800/50 rounded-xl">
          <div className="text-center">
            <div className="text-lg font-bold text-green-500">{fighter.wins || 0}</div>
            <div className="text-xs text-zinc-500">Wins</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-red-500">{fighter.losses || 0}</div>
            <div className="text-xs text-zinc-500">Losses</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-zinc-400">{fighter.draws || 0}</div>
            <div className="text-xs text-zinc-500">Draws</div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <Link to={createPageUrl(`FighterProfile?id=${fighter.id}`)} className="flex-1">
            <Button variant="outline" className="w-full border-zinc-700 text-zinc-300 hover:bg-zinc-800 hover:text-white">
              View Profile
            </Button>
          </Link>
          {showChallenge && onChallenge && (
            <Button 
              onClick={() => onChallenge(fighter)}
              className="flex-1 btn-gold"
            >
              <Swords className="w-4 h-4 mr-1" />
              Challenge
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}