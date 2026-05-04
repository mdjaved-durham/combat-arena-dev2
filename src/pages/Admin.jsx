import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Shield, 
  Trophy, 
  Plus,
  Loader2,
  Calendar,
  MapPin,
  Users,
  Gift,
  Camera,
  Save,
  Trash2,
  Edit2,
  Mail,
  CheckCircle,
  BarChart3,
  Clock,
  Eye
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { createPageUrl } from '../utils';
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { toast } from 'sonner';
import { Badge } from "@/components/ui/badge";

const WEIGHT_CLASSES = [
  'flyweight', 'bantamweight', 'featherweight', 'lightweight',
  'welterweight', 'middleweight', 'light_heavyweight', 'heavyweight', 'open'
];

const statusColors = {
  upcoming: 'bg-blue-500/20 text-blue-400',
  registration_open: 'bg-green-500/20 text-green-400',
  in_progress: 'bg-yellow-500/20 text-yellow-400',
  completed: 'bg-zinc-500/20 text-zinc-400'
};

export default function Admin() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCompetition, setEditingCompetition] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [inviteData, setInviteData] = useState({ email: '', name: '' });
  const [isInviting, setIsInviting] = useState(false);
  const [inviteSuccess, setInviteSuccess] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    fight_type: '',
    weight_class: '',
    start_date: '',
    end_date: '',
    location: '',
    max_participants: '',
    prize: '',
    banner_image: '',
    status: 'registration_open'
  });

  const queryClient = useQueryClient();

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
      } finally {
        setIsLoading(false);
      }
    };
    loadUser();
  }, []);

  const { data: competitions = [], isLoading: loadingCompetitions } = useQuery({
    queryKey: ['admin-competitions'],
    queryFn: () => base44.entities.Competition.list('-created_date'),
    enabled: !!user,
  });

  const { data: invitations = [], isLoading: loadingInvitations } = useQuery({
    queryKey: ['admin-invitations'],
    queryFn: () => base44.entities.Invitation.list('-created_date'),
    enabled: !!user,
  });

  const { data: fighters = [] } = useQuery({
    queryKey: ['fighters-lookup'],
    queryFn: () => base44.entities.Fighter.list(),
    enabled: !!user,
  });

  const getFighter = (email) => fighters.find(f => f.user_email === email);

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      fight_type: '',
      weight_class: '',
      start_date: '',
      end_date: '',
      location: '',
      max_participants: '',
      prize: '',
      banner_image: '',
      status: 'registration_open'
    });
    setEditingCompetition(null);
  };

  const handleOpenModal = (competition = null) => {
    if (competition) {
      setEditingCompetition(competition);
      setFormData({
        name: competition.name || '',
        description: competition.description || '',
        fight_type: competition.fight_type || '',
        weight_class: competition.weight_class || '',
        start_date: competition.start_date || '',
        end_date: competition.end_date || '',
        location: competition.location || '',
        max_participants: competition.max_participants || '',
        prize: competition.prize || '',
        banner_image: competition.banner_image || '',
        status: competition.status || 'registration_open'
      });
    } else {
      resetForm();
    }
    setModalOpen(true);
  };

  const handleBannerUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setIsUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setFormData({ ...formData, banner_image: file_url });
      toast.success('Banner uploaded');
    } catch (error) {
      toast.error('Failed to upload banner');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.fight_type || !formData.start_date) {
      toast.error('Please fill in required fields');
      return;
    }

    setIsSaving(true);
    try {
      const data = {
        ...formData,
        max_participants: formData.max_participants ? parseInt(formData.max_participants) : null
      };

      if (editingCompetition) {
        await base44.entities.Competition.update(editingCompetition.id, data);
        toast.success('Competition updated');
      } else {
        await base44.entities.Competition.create({ ...data, participants: [] });
        toast.success('Competition created');
      }
      
      queryClient.invalidateQueries({ queryKey: ['admin-competitions'] });
      setModalOpen(false);
      resetForm();
    } catch (error) {
      toast.error('Failed to save competition');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (competition) => {
    try {
      await base44.entities.Competition.delete(competition.id);
      queryClient.invalidateQueries({ queryKey: ['admin-competitions'] });
      toast.success('Competition deleted');
    } catch (error) {
      toast.error('Failed to delete competition');
    }
  };

  const handleSetWinner = async (competition, winnerEmail) => {
    try {
      await base44.entities.Competition.update(competition.id, {
        status: 'completed',
        winner_email: winnerEmail
      });
      queryClient.invalidateQueries({ queryKey: ['admin-competitions'] });
      toast.success('Winner set and competition completed');
    } catch (error) {
      toast.error('Failed to set winner');
    }
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    if (!inviteData.email) {
      toast.error('Email is required');
      return;
    }

    setIsInviting(true);
    try {
      await base44.functions.invoke('sendInvite', inviteData);
      queryClient.invalidateQueries({ queryKey: ['admin-invitations'] });
      toast.success('Invitation sent successfully');
      setInviteSuccess(true);
    } catch (error) {
      console.error(error);
      const errorMessage = error.response?.data?.error || error.message || 'Failed to send invitation';
      toast.error(errorMessage);
    } finally {
      setIsInviting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-gold" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Shield className="w-6 h-6 text-gold" />
              <h1 className="text-3xl font-bold">Admin Panel</h1>
            </div>
            <p className="text-zinc-500">Manage competitions and events</p>
          </div>
          <div className="flex gap-3">
            <Link to={createPageUrl('CompetitionAnalytics')}>
              <Button variant="outline" className="border-zinc-700 text-zinc-300 hover:text-white hover:bg-zinc-800">
                <BarChart3 className="w-4 h-4 mr-2" />
                Analytics
              </Button>
            </Link>
            <Button onClick={() => setInviteModalOpen(true)} variant="outline" className="border-zinc-700 text-zinc-300 hover:text-white hover:bg-zinc-800">
              <Mail className="w-4 h-4 mr-2" />
              Invite User
            </Button>
            <Button onClick={() => handleOpenModal()} className="btn-gold">
              <Plus className="w-4 h-4 mr-2" />
              Create Competition
            </Button>
          </div>
        </div>

        <Tabs defaultValue="competitions" className="w-full">
          <TabsList className="bg-zinc-900 border border-zinc-800 mb-6">
            <TabsTrigger value="competitions" className="data-[state=active]:bg-gold data-[state=active]:text-black">Competitions</TabsTrigger>
            <TabsTrigger value="invitations" className="data-[state=active]:bg-gold data-[state=active]:text-black">Invitations</TabsTrigger>
          </TabsList>

          <TabsContent value="competitions">
            {/* Competitions List */}
            {loadingCompetitions ? (
              <div className="flex justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-gold" />
              </div>
            ) : competitions.length > 0 ? (
              <div className="space-y-4">
            {competitions.map((comp) => (
              <div 
                key={comp.id}
                className="bg-zinc-900 rounded-2xl border border-zinc-800 overflow-hidden"
              >
                <div className="flex flex-col md:flex-row">
                  {/* Banner */}
                  <div className="w-full md:w-48 h-32 md:h-auto flex-shrink-0">
                    {comp.banner_image ? (
                      <img src={comp.banner_image} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-zinc-800 flex items-center justify-center">
                        <Trophy className="w-10 h-10 text-zinc-700" />
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 p-6">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-xl font-bold">{comp.name}</h3>
                          <Badge className={statusColors[comp.status]}>
                            {comp.status?.replace('_', ' ')}
                          </Badge>
                        </div>
                        <div className="flex flex-wrap gap-3 text-sm text-zinc-500">
                          <span>{comp.fight_type?.replace('_', ' ')}</span>
                          {comp.weight_class && <span>• {comp.weight_class}</span>}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleOpenModal(comp)}
                          className="border-zinc-700 text-zinc-300"
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-red-500/50 text-red-500 hover:bg-red-500/10"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent className="bg-zinc-900 border-zinc-800">
                            <AlertDialogHeader>
                              <AlertDialogTitle className="text-white">Delete Competition?</AlertDialogTitle>
                              <AlertDialogDescription className="text-zinc-400">
                                This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel className="border-zinc-700 text-zinc-300">Cancel</AlertDialogCancel>
                              <AlertDialogAction 
                                onClick={() => handleDelete(comp)}
                                className="bg-red-500 hover:bg-red-600"
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-4 text-sm text-zinc-500 mb-4">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        <span>{new Date(comp.start_date).toLocaleDateString()}</span>
                      </div>
                      {comp.location && (
                        <div className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          <span>{comp.location}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        <span>
                          {comp.participants?.length || 0}
                          {comp.max_participants ? `/${comp.max_participants}` : ''} participants
                        </span>
                      </div>
                      {comp.prize && (
                        <div className="flex items-center gap-1">
                          <Gift className="w-4 h-4 text-gold" />
                          <span className="text-gold">{comp.prize}</span>
                        </div>
                      )}
                    </div>

                    {/* Participants */}
                    {comp.participants?.length > 0 && comp.status !== 'completed' && (
                      <div className="mb-4">
                        <p className="text-xs text-zinc-500 mb-2">Participants:</p>
                        <div className="flex flex-wrap gap-2">
                          {comp.participants.map((email) => {
                            const fighter = getFighter(email);
                            return (
                              <Badge key={email} variant="outline" className="border-zinc-700 text-zinc-400">
                                {fighter?.nickname || email}
                              </Badge>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Set Winner (for in_progress competitions) */}
                    {comp.status === 'in_progress' && comp.participants?.length > 0 && (
                      <div className="pt-4 border-t border-zinc-800">
                        <Label className="text-zinc-400 text-sm mb-2 block">Set Winner</Label>
                        <Select onValueChange={(email) => handleSetWinner(comp, email)}>
                          <SelectTrigger className="bg-zinc-800 border-zinc-700 text-white w-64">
                            <SelectValue placeholder="Select winner" />
                          </SelectTrigger>
                          <SelectContent className="bg-zinc-800 border-zinc-700">
                            {comp.participants.map((email) => {
                              const fighter = getFighter(email);
                              return (
                                <SelectItem key={email} value={email}>
                                  {fighter?.nickname || email}
                                </SelectItem>
                              );
                            })}
                          </SelectContent>
                        </Select>
                      </div>
                    )}

                    {/* Winner Display */}
                    {comp.status === 'completed' && comp.winner_email && (
                      <div className="pt-4 border-t border-zinc-800">
                        <div className="flex items-center gap-2 p-3 bg-gold/10 rounded-xl inline-flex">
                          <Trophy className="w-5 h-5 text-gold" />
                          <span className="text-gold font-medium">
                            Winner: {getFighter(comp.winner_email)?.nickname || comp.winner_email}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-zinc-900/50 rounded-2xl border border-zinc-800">
            <Trophy className="w-16 h-16 text-zinc-700 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No competitions yet</h3>
            <p className="text-zinc-500 mb-6">Create your first competition to get started</p>
            <Button onClick={() => handleOpenModal()} className="btn-gold">
            <Plus className="w-4 h-4 mr-2" />
            Create Competition
            </Button>
            </div>
            )}
            </TabsContent>

            <TabsContent value="invitations">
            <div className="bg-zinc-900 rounded-2xl border border-zinc-800 overflow-hidden">
            <div className="p-6 border-b border-zinc-800">
            <h3 className="text-xl font-bold flex items-center gap-2">
            <Mail className="w-5 h-5 text-gold" />
            Sent Invitations
            </h3>
            </div>
            <div className="overflow-x-auto">
            <table className="w-full">
            <thead className="bg-zinc-900/50">
            <tr className="text-left text-sm text-zinc-500">
            <th className="p-4">Email</th>
            <th className="p-4">Name</th>
            <th className="p-4">Status</th>
            <th className="p-4">Sent At</th>
            <th className="p-4">Clicked At</th>
            </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800">
            {invitations.map((invite) => (
            <tr key={invite.id} className="text-sm">
              <td className="p-4 font-medium">{invite.email}</td>
              <td className="p-4 text-zinc-400">{invite.name || '-'}</td>
              <td className="p-4">
                {invite.status === 'clicked' ? (
                  <Badge className="bg-green-500/20 text-green-400 border-green-500/30 flex w-fit items-center gap-1">
                    <Eye className="w-3 h-3" /> Clicked
                  </Badge>
                ) : invite.status === 'registered' ? (
                  <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30 flex w-fit items-center gap-1">
                    <CheckCircle className="w-3 h-3" /> Registered
                  </Badge>
                ) : (
                  <Badge variant="outline" className="border-zinc-700 text-zinc-400 flex w-fit items-center gap-1">
                    <Clock className="w-3 h-3" /> Sent
                  </Badge>
                )}
              </td>
              <td className="p-4 text-zinc-500">
                {new Date(invite.created_date).toLocaleDateString()}
              </td>
              <td className="p-4 text-zinc-500">
                {invite.clicked_at ? new Date(invite.clicked_at).toLocaleString() : '-'}
              </td>
            </tr>
            ))}
            {invitations.length === 0 && (
            <tr>
              <td colSpan={5} className="p-8 text-center text-zinc-500">
                No invitations sent yet
              </td>
            </tr>
            )}
            </tbody>
            </table>
            </div>
            </div>
            </TabsContent>
          </Tabs>
        </div>

      {/* Invite Modal */}
      <Dialog open={inviteModalOpen} onOpenChange={(open) => {
        setInviteModalOpen(open);
        if (!open) {
          setInviteSuccess(false);
          setInviteData({ email: '', name: '' });
        }
      }}>
        <DialogContent className="bg-zinc-900 border-zinc-800 text-white sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl">
              <Mail className="w-5 h-5 text-gold" />
              Invite User
            </DialogTitle>
          </DialogHeader>
          
          {inviteSuccess ? (
            <div className="text-center py-6">
              <div className="w-12 h-12 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-4 border border-green-500/20">
                <CheckCircle className="w-6 h-6 text-green-500" />
              </div>
              <h3 className="text-xl font-bold mb-2">Invitation Sent!</h3>
              <p className="text-zinc-400 mb-6">
                An invitation has been sent to <span className="text-white font-medium">{inviteData.email}</span>
              </p>
              <div className="flex gap-3">
                <Button 
                  onClick={() => setInviteModalOpen(false)} 
                  variant="outline" 
                  className="flex-1 border-zinc-700 text-zinc-300 hover:text-white hover:bg-zinc-800"
                >
                  Close
                </Button>
                <Button 
                  onClick={() => {
                    setInviteSuccess(false);
                    setInviteData({ email: '', name: '' });
                  }} 
                  className="flex-1 btn-gold"
                >
                  Invite Another
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleInvite} className="space-y-4 mt-4">
              <div>
                <Label className="text-zinc-300">Email Address *</Label>
                <Input
                  type="email"
                  value={inviteData.email}
                  onChange={(e) => setInviteData({ ...inviteData, email: e.target.value })}
                  placeholder="fighter@example.com"
                  className="bg-zinc-800 border-zinc-700 text-white mt-1"
                />
              </div>
              <div>
                <Label className="text-zinc-300">Name (Optional)</Label>
                <Input
                  value={inviteData.name}
                  onChange={(e) => setInviteData({ ...inviteData, name: e.target.value })}
                  placeholder="John Doe"
                  className="bg-zinc-800 border-zinc-700 text-white mt-1"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setInviteModalOpen(false)}
                  className="flex-1 border-zinc-700 text-zinc-300"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isInviting}
                  className="flex-1 btn-gold"
                >
                  {isInviting ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : (
                    <Mail className="w-4 h-4 mr-2" />
                  )}
                  Send Invite
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Create/Edit Modal */}
      <Dialog open={modalOpen} onOpenChange={(open) => { if (!open) { setModalOpen(false); resetForm(); } }}>
        <DialogContent className="bg-zinc-900 border-zinc-800 text-white max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl">
              <Trophy className="w-5 h-5 text-gold" />
              {editingCompetition ? 'Edit Competition' : 'Create Competition'}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-6 mt-4">
            {/* Banner Upload */}
            <div>
              <Label className="text-zinc-300">Banner Image</Label>
              <div className="mt-2">
                {formData.banner_image ? (
                  <div className="relative">
                    <img 
                      src={formData.banner_image} 
                      alt="Banner" 
                      className="w-full h-40 object-cover rounded-xl"
                    />
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setFormData({ ...formData, banner_image: '' })}
                      className="absolute top-2 right-2 border-zinc-700"
                    >
                      Remove
                    </Button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center h-40 rounded-xl border-2 border-dashed border-zinc-700 cursor-pointer hover:border-gold/50">
                    {isUploading ? (
                      <Loader2 className="w-8 h-8 animate-spin text-zinc-500" />
                    ) : (
                      <>
                        <Camera className="w-8 h-8 text-zinc-500 mb-2" />
                        <span className="text-sm text-zinc-500">Upload banner</span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleBannerUpload}
                      className="hidden"
                      disabled={isUploading}
                    />
                  </label>
                )}
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <Label className="text-zinc-300">Competition Name *</Label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Spring Championship 2024"
                  className="bg-zinc-800 border-zinc-700 text-white mt-1"
                />
              </div>

              <div>
                <Label className="text-zinc-300">Fight Type *</Label>
                <Select
                  value={formData.fight_type}
                  onValueChange={(value) => setFormData({ ...formData, fight_type: value })}
                >
                  <SelectTrigger className="bg-zinc-800 border-zinc-700 text-white mt-1">
                    <SelectValue placeholder="Select type" />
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
                <Label className="text-zinc-300">Weight Class</Label>
                <Select
                  value={formData.weight_class}
                  onValueChange={(value) => setFormData({ ...formData, weight_class: value })}
                >
                  <SelectTrigger className="bg-zinc-800 border-zinc-700 text-white mt-1">
                    <SelectValue placeholder="Select weight" />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-800 border-zinc-700">
                    {WEIGHT_CLASSES.map((wc) => (
                      <SelectItem key={wc} value={wc} className="capitalize">
                        {wc.replace('_', ' ')}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-zinc-300">Start Date *</Label>
                <Input
                  type="date"
                  value={formData.start_date}
                  onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                  className="bg-zinc-800 border-zinc-700 text-white mt-1"
                />
              </div>

              <div>
                <Label className="text-zinc-300">End Date</Label>
                <Input
                  type="date"
                  value={formData.end_date}
                  onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                  className="bg-zinc-800 border-zinc-700 text-white mt-1"
                />
              </div>

              <div>
                <Label className="text-zinc-300">Location</Label>
                <Input
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="City, Venue"
                  className="bg-zinc-800 border-zinc-700 text-white mt-1"
                />
              </div>

              <div>
                <Label className="text-zinc-300">Max Participants</Label>
                <Input
                  type="number"
                  value={formData.max_participants}
                  onChange={(e) => setFormData({ ...formData, max_participants: e.target.value })}
                  placeholder="Leave empty for unlimited"
                  className="bg-zinc-800 border-zinc-700 text-white mt-1"
                />
              </div>

              <div>
                <Label className="text-zinc-300">Status</Label>
                <Select
                  value={formData.status}
                  onValueChange={(value) => setFormData({ ...formData, status: value })}
                >
                  <SelectTrigger className="bg-zinc-800 border-zinc-700 text-white mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-800 border-zinc-700">
                    <SelectItem value="upcoming">Upcoming</SelectItem>
                    <SelectItem value="registration_open">Registration Open</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-zinc-300">Prize</Label>
                <Input
                  value={formData.prize}
                  onChange={(e) => setFormData({ ...formData, prize: e.target.value })}
                  placeholder="e.g., $1000 + Belt"
                  className="bg-zinc-800 border-zinc-700 text-white mt-1"
                />
              </div>
            </div>

            <div>
              <Label className="text-zinc-300">Description</Label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Competition details..."
                className="bg-zinc-800 border-zinc-700 text-white mt-1 min-h-[100px]"
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => { setModalOpen(false); resetForm(); }}
                className="flex-1 border-zinc-700 text-zinc-300"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSaving}
                className="flex-1 btn-gold"
              >
                {isSaving ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  <Save className="w-4 h-4 mr-2" />
                )}
                {editingCompetition ? 'Update' : 'Create'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}