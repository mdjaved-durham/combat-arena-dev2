import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Swords, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function ChallengeModal({ open, onOpenChange, opponent, onSuccess }) {
  const [formData, setFormData] = useState({
    fight_type: '',
    match_type: 'ranked',
    proposed_date: '',
    location: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const user = await base44.auth.me();
      
      await base44.entities.Challenge.create({
      challenger_email: user.email,
      opponent_email: opponent.user_email,
      fight_type: formData.fight_type,
      match_type: formData.match_type,
      proposed_date: formData.proposed_date ? new Date(formData.proposed_date).toISOString() : null,
      location: formData.location,
      message: formData.message,
      status: 'pending'
      });

      toast.success('Challenge sent!', {
        description: `Your challenge to ${opponent.nickname} has been sent.`
      });
      
      setFormData({ fight_type: '', match_type: 'ranked', proposed_date: '', location: '', message: '' });
      onOpenChange(false);
      if (onSuccess) onSuccess();
    } catch (error) {
      toast.error('Failed to send challenge');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-zinc-900 border-zinc-800 text-white max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Swords className="w-5 h-5 text-gold" />
            Challenge {opponent?.nickname}
          </DialogTitle>
          <DialogDescription className="text-zinc-400">
            Send a challenge request to this fighter
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="fight_type" className="text-zinc-300">Fight Type *</Label>
              <Select
                value={formData.fight_type}
                onValueChange={(value) => setFormData({ ...formData, fight_type: value })}
              >
                <SelectTrigger className="bg-zinc-800 border-zinc-700 text-white mt-1">
                  <SelectValue placeholder="Select style" />
                </SelectTrigger>
                <SelectContent className="bg-zinc-800 border-zinc-700">
                  <SelectItem value="boxing">🥊 Boxing</SelectItem>
                  <SelectItem value="kickboxing">🦵 Kickboxing</SelectItem>
                  <SelectItem value="jiu_jitsu">🥋 Jiu-Jitsu</SelectItem>
                  <SelectItem value="mma">⚔️ MMA</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="match_type" className="text-zinc-300">Match Type</Label>
              <Select
                value={formData.match_type}
                onValueChange={(value) => setFormData({ ...formData, match_type: value })}
              >
                <SelectTrigger className="bg-zinc-800 border-zinc-700 text-white mt-1">
                  <SelectValue placeholder="Select mode" />
                </SelectTrigger>
                <SelectContent className="bg-zinc-800 border-zinc-700">
                  <SelectItem value="ranked">🏆 Ranked</SelectItem>
                  <SelectItem value="sparring">🤝 Sparring</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="proposed_date" className="text-zinc-300">Proposed Date</Label>
            <Input
              id="proposed_date"
              type="datetime-local"
              value={formData.proposed_date}
              onChange={(e) => setFormData({ ...formData, proposed_date: e.target.value })}
              className="bg-zinc-800 border-zinc-700 text-white mt-1"
            />
          </div>

          <div>
            <Label htmlFor="location" className="text-zinc-300">Location</Label>
            <Input
              id="location"
              placeholder="Where would you like to fight?"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              className="bg-zinc-800 border-zinc-700 text-white mt-1"
            />
          </div>

          <div>
            <Label htmlFor="message" className="text-zinc-300">Message</Label>
            <Textarea
              id="message"
              placeholder="Send a message with your challenge..."
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              className="bg-zinc-800 border-zinc-700 text-white mt-1 min-h-[100px]"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1 border-zinc-700 text-zinc-300 hover:bg-zinc-800"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={!formData.fight_type || isSubmitting}
              className="flex-1 btn-gold"
            >
              {isSubmitting ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <Swords className="w-4 h-4 mr-2" />
              )}
              Send Challenge
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}