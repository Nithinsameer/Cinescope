import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { apiFetch } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Camera, Lightbulb, Mic, Monitor, Wrench, ExternalLink, MessageCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const CATEGORY_ICONS = {
  cameras: Camera,
  lighting: Lightbulb,
  audio: Mic,
  editing: Monitor,
  accessories: Wrench,
};

export default function EquipmentHub() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [articles, setArticles] = useState([]);
  const [activeTab, setActiveTab] = useState('all');
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiFetch('/equipment/categories'),
      apiFetch('/equipment/articles'),
    ]).then(([cats, arts]) => {
      setCategories(cats);
      setArticles(arts);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  const filteredArticles = activeTab === 'all'
    ? articles
    : articles.filter(a => a.category === activeTab);

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-primary mb-2">Knowledge Base</p>
          <h1 className="text-4xl sm:text-5xl font-display tracking-tight" data-testid="equipment-hub-title">Equipment Hub</h1>
          <p className="text-sm text-muted-foreground mt-2">Gear guides, reviews, and recommendations for filmmakers.</p>
        </div>
        <Button
          onClick={() => navigate('/chat')}
          variant="outline"
          className="rounded-sm border-primary/50 hover:bg-primary hover:text-primary-foreground shrink-0"
          data-testid="ask-cinebot-btn"
        >
          <MessageCircle className="h-4 w-4 mr-2" /> Ask CineBot
        </Button>
      </div>

      {/* Category Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-8">
        {categories.map((cat, i) => {
          const Icon = CATEGORY_ICONS[cat.id] || Wrench;
          return (
            <motion.div
              key={cat.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
            >
              <Card
                className={`border-border/40 cursor-pointer transition-colors duration-200 ${activeTab === cat.id ? 'border-primary/50 bg-primary/5' : 'hover:border-primary/30'}`}
                onClick={() => setActiveTab(activeTab === cat.id ? 'all' : cat.id)}
                data-testid={`category-${cat.id}`}
              >
                <CardContent className="p-4 text-center">
                  <Icon className={`h-5 w-5 mx-auto mb-2 ${activeTab === cat.id ? 'text-primary' : 'text-muted-foreground'}`} strokeWidth={1.5} />
                  <p className="text-sm font-body font-medium">{cat.name}</p>
                  <p className="text-xs text-muted-foreground font-mono mt-1">{cat.count} articles</p>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Articles Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="border-border/40 animate-pulse">
              <CardContent className="p-0"><div className="h-48 bg-muted" /><div className="p-4 h-24" /></CardContent>
            </Card>
          ))}
        </div>
      ) : filteredArticles.length === 0 ? (
        <Card className="border-border/40 border-dashed">
          <CardContent className="p-12 text-center text-sm text-muted-foreground">
            No articles found for this category.
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredArticles.map((article, i) => (
            <motion.div
              key={article.article_id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card
                className="group border-border/40 hover:border-primary/50 transition-colors duration-300 hover-glow cursor-pointer overflow-hidden h-full"
                onClick={() => setSelectedArticle(article)}
                data-testid={`article-card-${i}`}
              >
                <CardContent className="p-0 flex flex-col h-full">
                  {article.image_url && (
                    <div className="aspect-[16/9] overflow-hidden">
                      <img
                        src={article.image_url}
                        alt={article.title}
                        className="w-full h-full object-cover opacity-70 group-hover:opacity-90 group-hover:scale-105 transition-all duration-500"
                      />
                    </div>
                  )}
                  <div className="p-5 flex flex-col flex-1">
                    <Badge variant="outline" className="text-[10px] uppercase tracking-wider rounded-sm w-fit mb-3">
                      {article.category}
                    </Badge>
                    <h3 className="font-display text-lg mb-2 group-hover:text-primary transition-colors duration-200">
                      {article.title}
                    </h3>
                    <p className="text-sm text-muted-foreground line-clamp-2 flex-1">{article.description}</p>
                    {article.tags?.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-3">
                        {article.tags.slice(0, 4).map(tag => (
                          <span key={tag} className="text-[10px] px-2 py-0.5 rounded-sm bg-secondary text-secondary-foreground">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {/* Article Detail Dialog */}
      <Dialog open={!!selectedArticle} onOpenChange={() => setSelectedArticle(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh]">
          <DialogHeader>
            <Badge variant="outline" className="w-fit text-[10px] uppercase tracking-wider rounded-sm mb-2">
              {selectedArticle?.category}
            </Badge>
            <DialogTitle className="font-display text-2xl leading-tight">
              {selectedArticle?.title}
            </DialogTitle>
          </DialogHeader>
          <ScrollArea className="max-h-[55vh] pr-4">
            {selectedArticle?.image_url && (
              <img src={selectedArticle.image_url} alt="" className="w-full rounded-sm mb-4 opacity-80" />
            )}
            <div className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap" data-testid="article-content">
              {selectedArticle?.content}
            </div>
            {selectedArticle?.tags?.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-6 pt-4 border-t border-border/40">
                {selectedArticle.tags.map(tag => (
                  <Badge key={tag} variant="outline" className="rounded-sm text-[10px]">{tag}</Badge>
                ))}
              </div>
            )}
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
}
