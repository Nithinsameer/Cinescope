import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { Edit, Save, X, ExternalLink, MapPin, Mail, Plus, Trash2 } from 'lucide-react';

const SKILLS = [
  "Cinematography", "Direction", "Screenwriting", "Editing",
  "Lighting", "Sound Design", "Production Design", "VFX",
  "Color Grading", "Acting", "Producing", "Music/Score"
];

export default function Profile() {
  const { userId } = useParams();
  const { user: authUser } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [contactMsg, setContactMsg] = useState('');
  const [contactOpen, setContactOpen] = useState(false);
  const [sending, setSending] = useState(false);

  const isOwnProfile = !userId || userId === authUser?.user_id;
  const targetId = isOwnProfile ? authUser?.user_id : userId;

  useEffect(() => {
    if (isOwnProfile && authUser) {
      setProfile(authUser);
      setEditForm({
        bio: authUser.bio || '',
        skills: authUser.skills || [],
        portfolio_links: authUser.portfolio_links || [],
        location: authUser.location || ''
      });
    } else if (targetId) {
      apiFetch(`/users/${targetId}`).then(setProfile).catch(() => navigate('/marketplace'));
    }
    if (targetId) {
      apiFetch(`/posts?limit=20`).then(d => {
        setPosts((d.posts || []).filter(p => p.user_id === targetId));
      }).catch(console.error);
    }
  }, [targetId, isOwnProfile, authUser, navigate]);

  const saveProfile = async () => {
    try {
      const updated = await apiFetch('/users/profile', {
        method: 'PUT',
        body: JSON.stringify(editForm),
      });
      setProfile(updated);
      setEditing(false);
      toast.success('Profile updated!');
    } catch (e) {
      toast.error(e.message);
    }
  };

  const toggleSkill = (skill) => {
    setEditForm(f => ({
      ...f,
      skills: f.skills.includes(skill) ? f.skills.filter(s => s !== skill) : [...f.skills, skill]
    }));
  };

  const addPortfolioLink = () => {
    setEditForm(f => ({ ...f, portfolio_links: [...f.portfolio_links, { title: '', url: '', type: 'video' }] }));
  };

  const updatePortfolioLink = (i, field, value) => {
    setEditForm(f => ({
      ...f,
      portfolio_links: f.portfolio_links.map((l, idx) => idx === i ? { ...l, [field]: value } : l)
    }));
  };

  const removePortfolioLink = (i) => {
    setEditForm(f => ({ ...f, portfolio_links: f.portfolio_links.filter((_, idx) => idx !== i) }));
  };

  const sendContactRequest = async () => {
    if (!contactMsg.trim()) { toast.error('Please write a message'); return; }
    setSending(true);
    try {
      await apiFetch('/contact-requests', {
        method: 'POST',
        body: JSON.stringify({ to_user_id: targetId, message: contactMsg }),
      });
      toast.success('Contact request sent!');
      setContactOpen(false);
      setContactMsg('');
    } catch (e) {
      toast.error(e.message);
    } finally {
      setSending(false);
    }
  };

  if (!profile) return <div className="flex justify-center py-20 text-muted-foreground">Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-6 py-8 md:py-12">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        {/* Profile Header */}
        <Card className="border-border/40 mb-6" data-testid="profile-card">
          <CardContent className="p-6 md:p-8">
            <div className="flex flex-col sm:flex-row items-start gap-6">
              <Avatar className="h-20 w-20 shrink-0">
                <AvatarImage src={profile.picture} />
                <AvatarFallback className="text-2xl bg-primary/20 text-primary font-display">
                  {profile.name?.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h1 className="text-3xl font-display tracking-tight" data-testid="profile-name">{profile.name}</h1>
                    {profile.location && (
                      <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                        <MapPin className="h-3 w-3" /> {profile.location}
                      </p>
                    )}
                  </div>
                  {isOwnProfile ? (
                    <Button
                      variant="outline"
                      onClick={() => editing ? saveProfile() : setEditing(true)}
                      className="rounded-sm shrink-0"
                      data-testid="edit-profile-btn"
                    >
                      {editing ? <><Save className="h-4 w-4 mr-1" /> Save</> : <><Edit className="h-4 w-4 mr-1" /> Edit</>}
                    </Button>
                  ) : (
                    <Dialog open={contactOpen} onOpenChange={setContactOpen}>
                      <DialogTrigger asChild>
                        <Button className="bg-primary text-primary-foreground rounded-sm shrink-0" data-testid="request-contact-btn">
                          <Mail className="h-4 w-4 mr-2" /> Request Contact
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle className="font-display">Request Contact Info</DialogTitle>
                        </DialogHeader>
                        <p className="text-sm text-muted-foreground mb-4">
                          Send a message to {profile.name} explaining why you'd like to connect. They'll decide whether to share their contact details.
                        </p>
                        <Textarea
                          value={contactMsg}
                          onChange={e => setContactMsg(e.target.value)}
                          placeholder="Hi, I'd love to collaborate on..."
                          rows={4}
                          className="rounded-sm resize-none"
                          data-testid="contact-message-input"
                        />
                        <Button onClick={sendContactRequest} disabled={sending} className="w-full bg-primary text-primary-foreground rounded-sm mt-2" data-testid="send-contact-btn">
                          {sending ? 'Sending...' : 'Send Request'}
                        </Button>
                      </DialogContent>
                    </Dialog>
                  )}
                </div>

                {editing ? (
                  <div className="mt-4 space-y-4">
                    <div>
                      <Label className="text-sm">Bio</Label>
                      <Textarea
                        value={editForm.bio}
                        onChange={e => setEditForm(f => ({ ...f, bio: e.target.value }))}
                        rows={3}
                        className="mt-1 rounded-sm resize-none"
                        data-testid="edit-bio"
                      />
                    </div>
                    <div>
                      <Label className="text-sm">Location</Label>
                      <Input
                        value={editForm.location}
                        onChange={e => setEditForm(f => ({ ...f, location: e.target.value }))}
                        className="mt-1 rounded-sm"
                        data-testid="edit-location"
                      />
                    </div>
                    <div>
                      <Label className="text-sm mb-2 block">Skills</Label>
                      <div className="flex flex-wrap gap-2">
                        {SKILLS.map(s => (
                          <Badge key={s} variant={editForm.skills.includes(s) ? 'default' : 'outline'} className="cursor-pointer rounded-sm" onClick={() => toggleSkill(s)}>
                            {s} {editForm.skills.includes(s) && <X className="h-3 w-3 ml-1" />}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <Label className="text-sm">Portfolio Links</Label>
                        <Button type="button" variant="ghost" size="sm" onClick={addPortfolioLink} className="text-primary h-7" data-testid="add-portfolio-link">
                          <Plus className="h-3 w-3 mr-1" /> Add
                        </Button>
                      </div>
                      {editForm.portfolio_links.map((link, i) => (
                        <div key={i} className="flex gap-2 mb-2">
                          <Input value={link.title} onChange={e => updatePortfolioLink(i, 'title', e.target.value)} placeholder="Title" className="rounded-sm flex-1" />
                          <Input value={link.url} onChange={e => updatePortfolioLink(i, 'url', e.target.value)} placeholder="URL" className="rounded-sm flex-[2]" />
                          <Button variant="ghost" size="icon" onClick={() => removePortfolioLink(i)} className="shrink-0 h-9 w-9 text-destructive">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                    <Button variant="ghost" onClick={() => setEditing(false)} className="text-muted-foreground" data-testid="cancel-edit-btn">
                      <X className="h-4 w-4 mr-1" /> Cancel
                    </Button>
                  </div>
                ) : (
                  <>
                    {profile.bio && <p className="text-sm text-muted-foreground mt-3">{profile.bio}</p>}
                    {profile.skills?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-4">
                        {profile.skills.map(s => (
                          <Badge key={s} variant="outline" className="rounded-sm text-xs">{s}</Badge>
                        ))}
                      </div>
                    )}
                    {profile.portfolio_links?.length > 0 && (
                      <div className="mt-4 space-y-1">
                        {profile.portfolio_links.map((link, i) => (
                          <a key={i} href={link.url} target="_blank" rel="noopener noreferrer" className="text-sm text-primary flex items-center gap-1 hover:underline" data-testid={`portfolio-link-${i}`}>
                            <ExternalLink className="h-3 w-3" /> {link.title || link.url}
                          </a>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* User Posts */}
        <div>
          <h2 className="text-xl font-display mb-4">{isOwnProfile ? 'My' : `${profile.name}'s`} Posts</h2>
          {posts.length === 0 ? (
            <Card className="border-border/40 border-dashed">
              <CardContent className="p-8 text-center text-sm text-muted-foreground">
                No posts yet.
                {isOwnProfile && (
                  <Button onClick={() => navigate('/create-post')} variant="link" className="text-primary ml-1" data-testid="create-first-post">
                    Create your first post
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {posts.map((post, i) => (
                <Card key={post.post_id} className="border-border/40 hover:border-primary/30 transition-colors duration-200" data-testid={`user-post-${i}`}>
                  <CardContent className="p-4">
                    <Badge variant={post.type === 'offering' ? 'default' : 'outline'} className="text-[10px] uppercase tracking-wider rounded-sm mb-2">
                      {post.type}
                    </Badge>
                    <h3 className="font-display text-base mb-1">{post.title}</h3>
                    <p className="text-xs text-muted-foreground line-clamp-2">{post.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
