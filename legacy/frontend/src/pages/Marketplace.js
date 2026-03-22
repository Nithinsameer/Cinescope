import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Search, Plus, MapPin, ExternalLink, Calendar } from 'lucide-react';

const SKILLS = [
  "Cinematography", "Direction", "Screenwriting", "Editing",
  "Lighting", "Sound Design", "Production Design", "VFX",
  "Color Grading", "Acting", "Producing", "Music/Score"
];

export default function Marketplace() {
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ type: '', skill: '', search: '' });
  const [searchInput, setSearchInput] = useState('');

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.type) params.set('type', filters.type);
      if (filters.skill) params.set('skill', filters.skill);
      if (filters.search) params.set('search', filters.search);
      params.set('limit', '30');
      const data = await apiFetch(`/posts?${params}`);
      setPosts(data.posts || []);
      setTotal(data.total || 0);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPosts(); }, [filters]);

  const handleSearch = (e) => {
    e.preventDefault();
    setFilters(f => ({ ...f, search: searchInput }));
  };

  const formatDate = (iso) => {
    if (!iso) return '';
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-primary mb-2">Discover</p>
          <h1 className="text-4xl sm:text-5xl font-display tracking-tight" data-testid="marketplace-title">Marketplace</h1>
          <p className="text-sm text-muted-foreground mt-2">{total} listings available</p>
        </div>
        <Button
          onClick={() => navigate('/create-post')}
          className="bg-primary text-primary-foreground rounded-sm px-6 shrink-0"
          data-testid="create-post-btn"
        >
          <Plus className="h-4 w-4 mr-2" /> New Post
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        <form onSubmit={handleSearch} className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={searchInput}
            onChange={e => setSearchInput(e.target.value)}
            placeholder="Search posts..."
            className="pl-10 rounded-sm"
            data-testid="marketplace-search"
          />
        </form>
        <Select value={filters.type} onValueChange={v => setFilters(f => ({ ...f, type: v === 'all' ? '' : v }))}>
          <SelectTrigger className="w-full sm:w-44 rounded-sm" data-testid="filter-type">
            <SelectValue placeholder="Post Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="offering">Offering Skills</SelectItem>
            <SelectItem value="seeking">Seeking Talent</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filters.skill} onValueChange={v => setFilters(f => ({ ...f, skill: v === 'all' ? '' : v }))}>
          <SelectTrigger className="w-full sm:w-44 rounded-sm" data-testid="filter-skill">
            <SelectValue placeholder="Skill" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Skills</SelectItem>
            {SKILLS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {/* Posts Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="border-border/40 animate-pulse">
              <CardContent className="p-6"><div className="h-40 bg-muted rounded-sm" /></CardContent>
            </Card>
          ))}
        </div>
      ) : posts.length === 0 ? (
        <Card className="border-border/40 border-dashed">
          <CardContent className="p-12 text-center">
            <p className="text-muted-foreground mb-4">No posts found matching your filters.</p>
            <Button onClick={() => navigate('/create-post')} variant="outline" className="rounded-sm" data-testid="empty-create-post">
              Create the First Post
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post, i) => (
            <motion.div
              key={post.post_id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card
                className="group border-border/40 hover:border-primary/50 transition-colors duration-300 hover-glow cursor-pointer h-full"
                onClick={() => navigate(`/profile/${post.user_id}`)}
                data-testid={`post-card-${i}`}
              >
                <CardContent className="p-5 flex flex-col h-full">
                  <div className="flex items-start justify-between mb-4">
                    <Badge
                      variant={post.type === 'offering' ? 'default' : 'outline'}
                      className="text-[10px] uppercase tracking-wider rounded-sm"
                    >
                      {post.type === 'offering' ? 'Offering' : 'Seeking'}
                    </Badge>
                    <span className="text-[10px] text-muted-foreground font-mono flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {formatDate(post.created_at)}
                    </span>
                  </div>

                  <h3 className="font-display text-lg mb-2 line-clamp-2 group-hover:text-primary transition-colors duration-200">
                    {post.title}
                  </h3>
                  <p className="text-sm text-muted-foreground line-clamp-3 mb-4 flex-1">{post.description}</p>

                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {post.skills?.slice(0, 3).map(s => (
                      <span key={s} className="text-[10px] px-2 py-0.5 rounded-sm bg-secondary text-secondary-foreground">
                        {s}
                      </span>
                    ))}
                    {post.skills?.length > 3 && (
                      <span className="text-[10px] text-muted-foreground">+{post.skills.length - 3}</span>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-border/40">
                    <div className="flex items-center gap-2">
                      <Avatar className="h-6 w-6">
                        <AvatarImage src={post.user_picture} />
                        <AvatarFallback className="text-[8px] bg-primary/20 text-primary">{post.user_name?.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <span className="text-xs text-muted-foreground">{post.user_name}</span>
                    </div>
                    {post.location && (
                      <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                        <MapPin className="h-3 w-3" /> {post.location}
                      </span>
                    )}
                  </div>

                  {post.portfolio_link && (
                    <a
                      href={post.portfolio_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={e => e.stopPropagation()}
                      className="mt-3 text-[10px] text-primary flex items-center gap-1 hover:underline"
                      data-testid={`portfolio-link-${i}`}
                    >
                      <ExternalLink className="h-3 w-3" /> View Portfolio
                    </a>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
