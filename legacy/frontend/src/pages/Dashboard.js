import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Plus, Store, Wrench, TrendingUp, MessageCircle, Users,
  FileText, ArrowRight, Star, Mail
} from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [recentPosts, setRecentPosts] = useState([]);
  const [trendingMovies, setTrendingMovies] = useState([]);
  const [pendingRequests, setPendingRequests] = useState(0);

  useEffect(() => {
    apiFetch('/stats').then(setStats).catch(console.error);
    apiFetch('/posts?limit=6').then(d => setRecentPosts(d.posts || [])).catch(console.error);
    apiFetch('/trends/movies').then(m => setTrendingMovies(m.slice(0, 4))).catch(console.error);
    apiFetch('/contact-requests/received').then(r => {
      setPendingRequests(r.filter(req => req.status === 'pending').length);
    }).catch(console.error);
  }, []);

  const quickActions = [
    { label: 'Post Your Skills', icon: Plus, path: '/create-post', color: 'bg-primary text-primary-foreground' },
    { label: 'Browse Marketplace', icon: Store, path: '/marketplace', color: 'bg-secondary text-secondary-foreground' },
    { label: 'Equipment Hub', icon: Wrench, path: '/equipment', color: 'bg-secondary text-secondary-foreground' },
    { label: 'Ask CineBot', icon: MessageCircle, path: '/chat', color: 'bg-secondary text-secondary-foreground' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-12">
      {/* Welcome */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-10"
      >
        <p className="text-xs font-mono uppercase tracking-[0.2em] text-primary mb-2">Welcome back</p>
        <h1 className="text-4xl sm:text-5xl font-display tracking-tight" data-testid="dashboard-welcome">
          {user?.name?.split(' ')[0] || 'Filmmaker'}
        </h1>
      </motion.div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-12">
        {quickActions.map((action, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Button
              onClick={() => navigate(action.path)}
              variant="ghost"
              className={`w-full h-auto py-4 px-4 flex flex-col items-start gap-2 rounded-sm border border-border/40 hover:border-primary/50 transition-colors duration-200 ${i === 0 ? 'bg-primary/10 border-primary/30' : ''}`}
              data-testid={`quick-action-${i}`}
            >
              <action.icon className={`h-5 w-5 ${i === 0 ? 'text-primary' : 'text-muted-foreground'}`} strokeWidth={1.5} />
              <span className="text-sm font-body font-medium">{action.label}</span>
            </Button>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Stats + Recent Posts */}
        <div className="lg:col-span-8 space-y-6">
          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: 'Total Posts', value: stats?.total_posts || 0, icon: FileText },
              { label: 'Filmmakers', value: stats?.total_users || 0, icon: Users },
              { label: 'Offering Skills', value: stats?.offering_posts || 0, icon: Star },
              { label: 'Contact Requests', value: pendingRequests, icon: Mail },
            ].map((s, i) => (
              <Card key={i} className="border-border/40 hover:border-primary/30 transition-colors duration-200" data-testid={`stat-card-${i}`}>
                <CardContent className="p-4">
                  <s.icon className="h-4 w-4 text-muted-foreground mb-2" strokeWidth={1.5} />
                  <p className="text-2xl font-display">{s.value}</p>
                  <p className="text-xs text-muted-foreground font-mono">{s.label}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Recent Posts */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-display">Recent Posts</h2>
              <Link to="/marketplace" className="text-xs text-primary font-mono hover:underline flex items-center gap-1" data-testid="view-all-posts">
                View All <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {recentPosts.length === 0 ? (
                <Card className="col-span-full border-border/40 border-dashed">
                  <CardContent className="p-8 text-center">
                    <p className="text-muted-foreground text-sm">No posts yet. Be the first to post!</p>
                    <Button onClick={() => navigate('/create-post')} variant="outline" className="mt-4 rounded-sm" data-testid="first-post-btn">
                      Create First Post
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                recentPosts.map((post, i) => (
                  <Card key={post.post_id} className="border-border/40 hover:border-primary/50 transition-colors duration-300 hover-glow cursor-pointer" data-testid={`recent-post-${i}`}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <Badge variant={post.type === 'offering' ? 'default' : 'outline'} className="text-[10px] uppercase tracking-wider rounded-sm">
                          {post.type === 'offering' ? 'Offering' : 'Seeking'}
                        </Badge>
                      </div>
                      <h3 className="font-display text-base mb-1 line-clamp-1">{post.title}</h3>
                      <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{post.description}</p>
                      <div className="flex items-center gap-2">
                        <Avatar className="h-5 w-5">
                          <AvatarImage src={post.user_picture} />
                          <AvatarFallback className="text-[8px] bg-primary/20 text-primary">{post.user_name?.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <span className="text-xs text-muted-foreground">{post.user_name}</span>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right: Trending Movies */}
        <div className="lg:col-span-4 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-display">Trending</h2>
            <Link to="/trends" className="text-xs text-primary font-mono hover:underline flex items-center gap-1" data-testid="view-all-trends">
              See All <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="space-y-3">
            {trendingMovies.map((movie, i) => (
              <Card key={movie.id} className="border-border/40 hover:border-primary/30 transition-colors duration-200" data-testid={`trending-movie-${i}`}>
                <CardContent className="p-3 flex gap-3">
                  {movie.poster_path && (
                    <img src={movie.poster_path} alt={movie.title} className="w-12 h-16 object-cover rounded-sm shrink-0" />
                  )}
                  <div className="min-w-0">
                    <h4 className="text-sm font-display line-clamp-1">{movie.title}</h4>
                    <div className="flex items-center gap-1 mt-1">
                      <Star className="h-3 w-3 text-primary fill-primary" />
                      <span className="text-xs font-mono text-primary">{movie.vote_average?.toFixed(1)}</span>
                    </div>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {movie.genre_names?.slice(0, 2).map(g => (
                        <span key={g} className="text-[10px] text-muted-foreground">{g}</span>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
