import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { ArrowLeft, Send, X } from 'lucide-react';

const SKILLS = [
  "Cinematography", "Direction", "Screenwriting", "Editing",
  "Lighting", "Sound Design", "Production Design", "VFX",
  "Color Grading", "Acting", "Producing", "Music/Score"
];

export default function CreatePost() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    type: 'offering',
    title: '',
    description: '',
    skills: [],
    portfolio_link: '',
    location: ''
  });
  const [submitting, setSubmitting] = useState(false);

  const toggleSkill = (skill) => {
    setForm(f => ({
      ...f,
      skills: f.skills.includes(skill)
        ? f.skills.filter(s => s !== skill)
        : [...f.skills, skill]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim()) {
      toast.error('Title and description are required');
      return;
    }
    setSubmitting(true);
    try {
      await apiFetch('/posts', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      toast.success('Post created successfully!');
      navigate('/marketplace');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 md:px-6 py-8 md:py-12">
      <Button
        variant="ghost"
        onClick={() => navigate(-1)}
        className="mb-6 rounded-sm text-muted-foreground"
        data-testid="back-btn"
      >
        <ArrowLeft className="h-4 w-4 mr-2" /> Back
      </Button>

      <p className="text-xs font-mono uppercase tracking-[0.2em] text-primary mb-2">New Listing</p>
      <h1 className="text-4xl font-display tracking-tight mb-8" data-testid="create-post-title">Create Post</h1>

      <form onSubmit={handleSubmit}>
        <Card className="border-border/40">
          <CardContent className="p-6 space-y-6">
            {/* Type */}
            <div>
              <Label className="text-sm font-body mb-3 block">What are you looking for?</Label>
              <div className="flex gap-3">
                {['offering', 'seeking'].map(t => (
                  <Button
                    key={t}
                    type="button"
                    variant={form.type === t ? 'default' : 'outline'}
                    onClick={() => setForm(f => ({ ...f, type: t }))}
                    className="rounded-sm flex-1 capitalize"
                    data-testid={`type-${t}-btn`}
                  >
                    {t === 'offering' ? 'Offering My Skills' : 'Seeking Talent'}
                  </Button>
                ))}
              </div>
            </div>

            {/* Title */}
            <div>
              <Label htmlFor="title" className="text-sm font-body">Title</Label>
              <Input
                id="title"
                value={form.title}
                onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                placeholder={form.type === 'offering' ? 'e.g., Experienced Cinematographer Available' : 'e.g., Looking for Editor for Short Film'}
                className="mt-2 rounded-sm"
                data-testid="post-title-input"
              />
            </div>

            {/* Description */}
            <div>
              <Label htmlFor="desc" className="text-sm font-body">Description</Label>
              <Textarea
                id="desc"
                value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                placeholder="Describe what you're offering or what you need..."
                rows={5}
                className="mt-2 rounded-sm resize-none"
                data-testid="post-description-input"
              />
            </div>

            {/* Skills */}
            <div>
              <Label className="text-sm font-body mb-3 block">Skills (select relevant)</Label>
              <div className="flex flex-wrap gap-2">
                {SKILLS.map(skill => (
                  <Badge
                    key={skill}
                    variant={form.skills.includes(skill) ? 'default' : 'outline'}
                    className="cursor-pointer rounded-sm transition-colors duration-200"
                    onClick={() => toggleSkill(skill)}
                    data-testid={`skill-${skill.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    {skill}
                    {form.skills.includes(skill) && <X className="h-3 w-3 ml-1" />}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Portfolio Link */}
            <div>
              <Label htmlFor="portfolio" className="text-sm font-body">Portfolio/Showcase Link (optional)</Label>
              <Input
                id="portfolio"
                value={form.portfolio_link}
                onChange={e => setForm(f => ({ ...f, portfolio_link: e.target.value }))}
                placeholder="https://youtube.com/your-work or https://vimeo.com/..."
                className="mt-2 rounded-sm"
                data-testid="portfolio-link-input"
              />
            </div>

            {/* Location */}
            <div>
              <Label htmlFor="location" className="text-sm font-body">Location (optional)</Label>
              <Input
                id="location"
                value={form.location}
                onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
                placeholder="e.g., Los Angeles, CA"
                className="mt-2 rounded-sm"
                data-testid="location-input"
              />
            </div>

            <Button
              type="submit"
              disabled={submitting}
              className="w-full bg-primary text-primary-foreground rounded-sm py-5"
              data-testid="submit-post-btn"
            >
              {submitting ? 'Publishing...' : 'Publish Post'}
              <Send className="ml-2 h-4 w-4" />
            </Button>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
