import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  User, 
  Camera, 
  Save, 
  Loader2, 
  Plus, 
  X, 
  Image as ImageIcon,
  Video,
  Trash2
} from 'lucide-react';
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
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from 'sonner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const FIGHTING_STYLES = [
  { value: 'boxing', label: '🥊 Boxing' },
  { value: 'kickboxing', label: '🦵 Kickboxing' },
  { value: 'jiu_jitsu', label: '🥋 Jiu-Jitsu' },
  { value: 'mma', label: '⚔️ MMA' },
];

const WEIGHT_CLASSES = [
  'flyweight', 'bantamweight', 'featherweight', 'lightweight',
  'welterweight', 'middleweight', 'light_heavyweight', 'heavyweight'
];

export default function Profile() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isUploadingGallery, setIsUploadingGallery] = useState(false);
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);
  
  const [formData, setFormData] = useState({
    nickname: '',
    bio: '',
    weight_class: '',
    fighting_styles: [],
    experience_level: '',
    location: '',
    gym: '',
    profile_image: '',
    gallery_images: [],
    videos: []
  });

  const queryClient = useQueryClient();

  useEffect(() => {
    const loadData = async () => {
      try {
        const userData = await base44.auth.me();
        setUser(userData);
        
        const profiles = await base44.entities.Fighter.filter({ user_email: userData.email });
        if (profiles.length > 0) {
          const profile = profiles[0];
          setFormData({
            id: profile.id,
            nickname: profile.nickname || '',
            bio: profile.bio || '',
            weight_class: profile.weight_class || '',
            fighting_styles: profile.fighting_styles || [],
            experience_level: profile.experience_level || '',
            location: profile.location || '',
            gym: profile.gym || '',
            profile_image: profile.profile_image || '',
            gallery_images: profile.gallery_images || [],
            videos: profile.videos || []
          });
        }
      } catch (e) {
        base44.auth.redirectToLogin();
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  const handleStyleToggle = (style) => {
    setFormData((prev) => {
      const styles = prev.fighting_styles.includes(style)
        ? prev.fighting_styles.filter((s) => s !== style)
        : [...prev.fighting_styles, style];
      return { ...prev, fighting_styles: styles };
    });
  };

  const handleProfileImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setIsUploadingImage(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setFormData({ ...formData, profile_image: file_url });
      toast.success('Profile image uploaded');
    } catch (error) {
      toast.error('Failed to upload image');
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleGalleryUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    
    setIsUploadingGallery(true);
    try {
      const uploads = await Promise.all(
        files.map((file) => base44.integrations.Core.UploadFile({ file }))
      );
      const urls = uploads.map((u) => u.file_url);
      setFormData({ 
        ...formData, 
        gallery_images: [...formData.gallery_images, ...urls] 
      });
      toast.success(`${files.length} images uploaded`);
    } catch (error) {
      toast.error('Failed to upload images');
    } finally {
      setIsUploadingGallery(false);
    }
  };

  const handleVideoUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    
    setIsUploadingVideo(true);
    try {
      const uploads = await Promise.all(
        files.map((file) => base44.integrations.Core.UploadFile({ file }))
      );
      const urls = uploads.map((u) => u.file_url);
      setFormData({ 
        ...formData, 
        videos: [...formData.videos, ...urls] 
      });
      toast.success(`${files.length} videos uploaded`);
    } catch (error) {
      toast.error('Failed to upload videos');
    } finally {
      setIsUploadingVideo(false);
    }
  };

  const removeGalleryImage = (index) => {
    setFormData({
      ...formData,
      gallery_images: formData.gallery_images.filter((_, i) => i !== index)
    });
  };

  const removeVideo = (index) => {
    setFormData({
      ...formData,
      videos: formData.videos.filter((_, i) => i !== index)
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.nickname) {
      toast.error('Please enter a nickname');
      return;
    }

    setIsSaving(true);
    try {
      const data = {
        user_email: user.email,
        nickname: formData.nickname,
        bio: formData.bio,
        weight_class: formData.weight_class,
        fighting_styles: formData.fighting_styles,
        experience_level: formData.experience_level,
        location: formData.location,
        gym: formData.gym,
        profile_image: formData.profile_image,
        gallery_images: formData.gallery_images,
        videos: formData.videos
      };

      if (formData.id) {
        await base44.entities.Fighter.update(formData.id, data);
      } else {
        const created = await base44.entities.Fighter.create(data);
        setFormData({ ...formData, id: created.id });
      }
      
      toast.success('Profile saved successfully!');
      queryClient.invalidateQueries({ queryKey: ['fighters'] });
    } catch (error) {
      toast.error('Failed to save profile');
    } finally {
      setIsSaving(false);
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
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl md:text-4xl font-bold mb-2">
          Fighter <span className="text-gold">Profile</span>
        </h1>
        <p className="text-zinc-500 mb-8">Set up your fighter identity</p>

        <Tabs defaultValue="info" className="space-y-8">
          <TabsList className="bg-zinc-900 border border-zinc-800">
            <TabsTrigger value="info" className="data-[state=active]:bg-gold data-[state=active]:text-black">
              Basic Info
            </TabsTrigger>
            <TabsTrigger value="media" className="data-[state=active]:bg-gold data-[state=active]:text-black">
              Media
            </TabsTrigger>
          </TabsList>

          <form onSubmit={handleSubmit}>
            <TabsContent value="info" className="space-y-8">
              {/* Profile Image */}
              <div className="flex flex-col sm:flex-row gap-8">
                <div className="flex flex-col items-center">
                  <div className="relative w-40 h-40 rounded-2xl overflow-hidden bg-zinc-900 border-2 border-zinc-800">
                    {formData.profile_image ? (
                      <img 
                        src={formData.profile_image} 
                        alt="Profile" 
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <User className="w-16 h-16 text-zinc-700" />
                      </div>
                    )}
                    <label className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 hover:opacity-100 cursor-pointer transition-opacity">
                      {isUploadingImage ? (
                        <Loader2 className="w-6 h-6 animate-spin text-white" />
                      ) : (
                        <Camera className="w-8 h-8 text-white" />
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleProfileImageUpload}
                        className="hidden"
                        disabled={isUploadingImage}
                      />
                    </label>
                  </div>
                  <p className="text-xs text-zinc-500 mt-2">Click to upload</p>
                </div>

                <div className="flex-1 space-y-4">
                  <div>
                    <Label className="text-zinc-300">Fighter Name *</Label>
                    <Input
                      value={formData.nickname}
                      onChange={(e) => setFormData({ ...formData, nickname: e.target.value })}
                      placeholder="Your ring name"
                      className="bg-zinc-900 border-zinc-800 text-white mt-1"
                    />
                  </div>

                  <div>
                    <Label className="text-zinc-300">Bio</Label>
                    <Textarea
                      value={formData.bio}
                      onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                      placeholder="Tell other fighters about yourself..."
                      className="bg-zinc-900 border-zinc-800 text-white mt-1 min-h-[100px]"
                    />
                  </div>
                </div>
              </div>

              {/* Fighting Details */}
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <Label className="text-zinc-300">Weight Class</Label>
                  <Select
                    value={formData.weight_class}
                    onValueChange={(value) => setFormData({ ...formData, weight_class: value })}
                  >
                    <SelectTrigger className="bg-zinc-900 border-zinc-800 text-white mt-1">
                      <SelectValue placeholder="Select weight class" />
                    </SelectTrigger>
                    <SelectContent className="bg-zinc-900 border-zinc-800">
                      {WEIGHT_CLASSES.map((wc) => (
                        <SelectItem key={wc} value={wc} className="capitalize">
                          {wc.replace('_', ' ')}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-zinc-300">Experience Level</Label>
                  <Select
                    value={formData.experience_level}
                    onValueChange={(value) => setFormData({ ...formData, experience_level: value })}
                  >
                    <SelectTrigger className="bg-zinc-900 border-zinc-800 text-white mt-1">
                      <SelectValue placeholder="Select experience" />
                    </SelectTrigger>
                    <SelectContent className="bg-zinc-900 border-zinc-800">
                      <SelectItem value="beginner">Beginner</SelectItem>
                      <SelectItem value="intermediate">Intermediate</SelectItem>
                      <SelectItem value="advanced">Advanced</SelectItem>
                      <SelectItem value="professional">Professional</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-zinc-300">Location</Label>
                  <Input
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="City, Country"
                    className="bg-zinc-900 border-zinc-800 text-white mt-1"
                  />
                </div>

                <div>
                  <Label className="text-zinc-300">Gym / Training Center</Label>
                  <Input
                    value={formData.gym}
                    onChange={(e) => setFormData({ ...formData, gym: e.target.value })}
                    placeholder="Where you train"
                    className="bg-zinc-900 border-zinc-800 text-white mt-1"
                  />
                </div>
              </div>

              {/* Fighting Styles */}
              <div>
                <Label className="text-zinc-300 mb-3 block">Fighting Styles</Label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {FIGHTING_STYLES.map((style) => (
                    <label
                      key={style.value}
                      className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-all ${
                        formData.fighting_styles.includes(style.value)
                          ? 'border-gold bg-gold/10'
                          : 'border-zinc-800 bg-zinc-900 hover:border-zinc-700'
                      }`}
                    >
                      <Checkbox
                        checked={formData.fighting_styles.includes(style.value)}
                        onCheckedChange={() => handleStyleToggle(style.value)}
                        className="border-zinc-600 data-[state=checked]:bg-gold data-[state=checked]:border-gold"
                      />
                      <span className="text-sm">{style.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="media" className="space-y-8">
              {/* Gallery */}
              <div>
                <Label className="text-zinc-300 mb-3 block flex items-center gap-2">
                  <ImageIcon className="w-4 h-4" />
                  Photo Gallery
                </Label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {formData.gallery_images.map((url, index) => (
                    <div key={index} className="relative aspect-square rounded-xl overflow-hidden group">
                      <img src={url} alt="" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removeGalleryImage(index)}
                        className="absolute top-2 right-2 p-1.5 rounded-lg bg-red-500/80 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  <label className="aspect-square rounded-xl border-2 border-dashed border-zinc-700 flex flex-col items-center justify-center cursor-pointer hover:border-gold/50 transition-colors">
                    {isUploadingGallery ? (
                      <Loader2 className="w-8 h-8 animate-spin text-zinc-500" />
                    ) : (
                      <>
                        <Plus className="w-8 h-8 text-zinc-500 mb-2" />
                        <span className="text-xs text-zinc-500">Add Photos</span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleGalleryUpload}
                      className="hidden"
                      disabled={isUploadingGallery}
                    />
                  </label>
                </div>
              </div>

              {/* Videos */}
              <div>
                <Label className="text-zinc-300 mb-3 block flex items-center gap-2">
                  <Video className="w-4 h-4" />
                  Videos
                </Label>
                <div className="grid md:grid-cols-2 gap-4">
                  {formData.videos.map((url, index) => (
                    <div key={index} className="relative rounded-xl overflow-hidden bg-zinc-900 group">
                      <video 
                        src={url} 
                        controls 
                        className="w-full aspect-video"
                      />
                      <button
                        type="button"
                        onClick={() => removeVideo(index)}
                        className="absolute top-2 right-2 p-1.5 rounded-lg bg-red-500/80 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  <label className="aspect-video rounded-xl border-2 border-dashed border-zinc-700 flex flex-col items-center justify-center cursor-pointer hover:border-gold/50 transition-colors">
                    {isUploadingVideo ? (
                      <Loader2 className="w-8 h-8 animate-spin text-zinc-500" />
                    ) : (
                      <>
                        <Plus className="w-8 h-8 text-zinc-500 mb-2" />
                        <span className="text-sm text-zinc-500">Add Video</span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="video/*"
                      multiple
                      onChange={handleVideoUpload}
                      className="hidden"
                      disabled={isUploadingVideo}
                    />
                  </label>
                </div>
              </div>
            </TabsContent>

            {/* Submit */}
            <div className="flex justify-end pt-6 border-t border-zinc-800 mt-8">
              <Button
                type="submit"
                disabled={isSaving}
                className="btn-gold px-8"
              >
                {isSaving ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  <Save className="w-4 h-4 mr-2" />
                )}
                Save Profile
              </Button>
            </div>
          </form>
        </Tabs>
      </div>
    </div>
  );
}