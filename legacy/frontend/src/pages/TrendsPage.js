import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { apiFetch } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Star, TrendingUp, DollarSign, Clock, Film } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function TrendsPage() {
  const [movies, setMovies] = useState([]);
  const [genres, setGenres] = useState([]);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [movieDetails, setMovieDetails] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiFetch('/trends/movies'),
      apiFetch('/trends/genres'),
    ]).then(([m, g]) => {
      setMovies(m);
      setGenres(g);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  const openMovieDetail = async (movie) => {
    setSelectedMovie(movie);
    try {
      const details = await apiFetch(`/trends/movie/${movie.id}`);
      setMovieDetails(details);
    } catch (e) {
      console.error(e);
    }
  };

  const formatMoney = (n) => {
    if (!n || n === 0) return 'N/A';
    if (n >= 1e9) return `$${(n / 1e9).toFixed(1)}B`;
    if (n >= 1e6) return `$${(n / 1e6).toFixed(1)}M`;
    return `$${n.toLocaleString()}`;
  };

  const CHART_COLORS = [
    'hsl(38, 92%, 50%)', 'hsl(173, 58%, 39%)', 'hsl(197, 37%, 44%)',
    'hsl(43, 74%, 66%)', 'hsl(27, 87%, 67%)', 'hsl(280, 65%, 60%)',
    'hsl(340, 75%, 55%)', 'hsl(160, 60%, 45%)', 'hsl(220, 70%, 50%)'
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-12">
      {/* Header */}
      <div className="mb-8">
        <p className="text-xs font-mono uppercase tracking-[0.2em] text-primary mb-2">Industry Insights</p>
        <h1 className="text-4xl sm:text-5xl font-display tracking-tight" data-testid="trends-title">Trend Analysis</h1>
        <p className="text-sm text-muted-foreground mt-2">Trending movies, genre performance, and box office data from TMDB.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-12">
        {/* Genre Chart */}
        <div className="lg:col-span-5">
          <Card className="border-border/40 h-full">
            <CardContent className="p-6">
              <h2 className="font-display text-xl mb-4">Genre Distribution</h2>
              <p className="text-xs text-muted-foreground mb-6">Trending movies by genre this week</p>
              {genres.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={genres.slice(0, 8)} layout="vertical" margin={{ left: 10, right: 10 }}>
                    <XAxis type="number" stroke="hsl(240, 4%, 46%)" tick={{ fontSize: 11, fontFamily: 'JetBrains Mono' }} />
                    <YAxis type="category" dataKey="genre" stroke="hsl(240, 4%, 46%)" tick={{ fontSize: 11, fontFamily: 'Manrope' }} width={100} />
                    <Tooltip
                      contentStyle={{ background: 'hsl(0, 0%, 7%)', border: '1px solid hsl(240, 4%, 16%)', borderRadius: '2px', fontSize: 12 }}
                      labelStyle={{ fontFamily: 'DM Serif Display' }}
                    />
                    <Bar dataKey="count" radius={[0, 2, 2, 0]}>
                      {genres.slice(0, 8).map((_, i) => (
                        <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-sm text-muted-foreground">Loading chart...</div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Top Trending */}
        <div className="lg:col-span-7">
          <Card className="border-border/40 h-full">
            <CardContent className="p-6">
              <h2 className="font-display text-xl mb-4">Top Trending This Week</h2>
              <div className="space-y-3">
                {movies.slice(0, 5).map((movie, i) => (
                  <div
                    key={movie.id}
                    onClick={() => openMovieDetail(movie)}
                    className="flex gap-4 p-3 rounded-sm hover:bg-muted/50 cursor-pointer transition-colors duration-200 group"
                    data-testid={`top-movie-${i}`}
                  >
                    <span className="text-2xl font-display text-muted-foreground/30 w-8 shrink-0">{i + 1}</span>
                    {movie.poster_path && (
                      <img src={movie.poster_path} alt="" className="w-10 h-14 object-cover rounded-sm shrink-0" />
                    )}
                    <div className="min-w-0 flex-1">
                      <h4 className="text-sm font-body font-medium group-hover:text-primary transition-colors duration-200 line-clamp-1">
                        {movie.title}
                      </h4>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="flex items-center gap-1 text-xs">
                          <Star className="h-3 w-3 text-primary fill-primary" />
                          <span className="font-mono text-primary">{movie.vote_average?.toFixed(1)}</span>
                        </span>
                        <span className="text-[10px] text-muted-foreground">{movie.release_date}</span>
                      </div>
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {movie.genre_names?.slice(0, 3).map(g => (
                          <span key={g} className="text-[10px] px-1.5 py-0.5 bg-secondary rounded-sm">{g}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* All Trending Movies Grid */}
      <div>
        <h2 className="font-display text-2xl mb-6">All Trending Movies</h2>
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {[...Array(10)].map((_, i) => (
              <Card key={i} className="border-border/40 animate-pulse">
                <CardContent className="p-0"><div className="aspect-[2/3] bg-muted" /></CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {movies.map((movie, i) => (
              <motion.div
                key={movie.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.03 }}
              >
                <Card
                  className="group border-border/40 hover:border-primary/50 transition-all duration-300 hover-glow cursor-pointer overflow-hidden"
                  onClick={() => openMovieDetail(movie)}
                  data-testid={`movie-card-${i}`}
                >
                  <CardContent className="p-0 relative">
                    {movie.poster_path ? (
                      <img
                        src={movie.poster_path}
                        alt={movie.title}
                        className="w-full aspect-[2/3] object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-300"
                      />
                    ) : (
                      <div className="w-full aspect-[2/3] bg-muted flex items-center justify-center">
                        <Film className="h-8 w-8 text-muted-foreground" />
                      </div>
                    )}
                    <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/90 to-transparent p-3">
                      <h4 className="text-xs font-body font-medium text-white line-clamp-2">{movie.title}</h4>
                      <div className="flex items-center gap-1 mt-1">
                        <Star className="h-3 w-3 text-primary fill-primary" />
                        <span className="text-[10px] font-mono text-primary">{movie.vote_average?.toFixed(1)}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Movie Detail Dialog */}
      <Dialog open={!!selectedMovie} onOpenChange={() => { setSelectedMovie(null); setMovieDetails(null); }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl leading-tight">{selectedMovie?.title}</DialogTitle>
          </DialogHeader>
          {movieDetails ? (
            <div className="space-y-4">
              {movieDetails.backdrop_path && (
                <img src={movieDetails.backdrop_path} alt="" className="w-full rounded-sm" />
              )}
              {movieDetails.tagline && (
                <p className="text-sm italic text-primary">{movieDetails.tagline}</p>
              )}
              <p className="text-sm text-muted-foreground">{movieDetails.overview}</p>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { icon: Star, label: 'Rating', value: movieDetails.vote_average?.toFixed(1) },
                  { icon: DollarSign, label: 'Revenue', value: formatMoney(movieDetails.revenue) },
                  { icon: DollarSign, label: 'Budget', value: formatMoney(movieDetails.budget) },
                  { icon: Clock, label: 'Runtime', value: movieDetails.runtime ? `${movieDetails.runtime} min` : 'N/A' },
                ].map((s, i) => (
                  <Card key={i} className="border-border/40">
                    <CardContent className="p-3">
                      <s.icon className="h-3 w-3 text-muted-foreground mb-1" />
                      <p className="text-lg font-display">{s.value}</p>
                      <p className="text-[10px] text-muted-foreground font-mono">{s.label}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {movieDetails.genres?.map(g => (
                  <Badge key={g} variant="outline" className="rounded-sm text-xs">{g}</Badge>
                ))}
              </div>
            </div>
          ) : (
            <div className="py-8 text-center text-sm text-muted-foreground animate-pulse">Loading details...</div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
