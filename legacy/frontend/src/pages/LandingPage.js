import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Film, Users, Wrench, TrendingUp, ArrowRight, Clapperboard } from 'lucide-react';

const features = [
  {
    icon: Users,
    title: 'Filmmaker Marketplace',
    description: 'Post your skills or find talent for your next project. Connect with cinematographers, editors, writers, and more.',
    image: 'https://images.unsplash.com/photo-1684303041679-5897b02fbf18?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NzV8MHwxfHNlYXJjaHwyfHxjaW5lbWF0aWMlMjBmaWxtJTIwc2V0JTIwZHJhbWF0aWMlMjBsaWdodGluZ3xlbnwwfHx8fDE3NzM2ODA4MTh8MA&ixlib=rb-4.1.0&q=85'
  },
  {
    icon: Wrench,
    title: 'Equipment Hub',
    description: 'Explore gear guides, equipment reviews, and budget recommendations. Plus an AI advisor for personalized suggestions.',
    image: 'https://images.unsplash.com/photo-1492619193369-af2352531443?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA0MTJ8MHwxfHNlYXJjaHwyfHxmaWxtJTIwZWRpdGluZyUyMHRpbWVsaW5lJTIwY29tcHV0ZXIlMjBzY3JlZW58ZW58MHx8fHwxNzczNjgwODIwfDA&ixlib=rb-4.1.0&q=85'
  },
  {
    icon: TrendingUp,
    title: 'Trend Analysis',
    description: 'Track what genres and movies are performing. Stay ahead with real-time box office data and industry trends.',
    image: 'https://images.unsplash.com/photo-1559590824-05919322debd?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1MDV8MHwxfHNlYXJjaHw0fHxmaWxtJTIwc2NyaXB0JTIwd3JpdGVyJTIwdHlwZXdyaXRlcnxlbnwwfHx8fDE3NzM2ODA4MjB8MA&ixlib=rb-4.1.0&q=85'
  }
];

export default function LandingPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) navigate('/dashboard', { replace: true });
  }, [user, navigate]);

  return (
    <div className="min-h-screen bg-background grain-overlay">
      {/* Header */}
      <header className="fixed top-0 w-full z-50 glass-panel border-b border-border/40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clapperboard className="h-6 w-6 text-primary" />
            <span className="font-display text-xl tracking-tight">Cinescope</span>
          </div>
          <Button
            onClick={login}
            variant="outline"
            className="rounded-sm border-primary/50 hover:bg-primary hover:text-primary-foreground"
            data-testid="header-sign-in-btn"
          >
            Sign In with Google
          </Button>
        </div>
      </header>

      {/* Hero */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1684303041679-5897b02fbf18?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NzV8MHwxfHNlYXJjaHwyfHxjaW5lbWF0aWMlMjBmaWxtJTIwc2V0JTIwZHJhbWF0aWMlMjBsaWdodGluZ3xlbnwwfHx8fDE3NzM2ODA4MTh8MA&ixlib=rb-4.1.0&q=85"
            alt=""
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-[#0a0a0a]/80" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/50" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 lg:px-24 pt-24">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="text-xs font-mono uppercase tracking-[0.3em] text-primary mb-8"
          >
            A Platform for Indie Filmmakers
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.7 }}
            className="text-5xl sm:text-6xl lg:text-8xl font-display tracking-tight leading-none text-white mb-8"
          >
            Where Filmmakers
            <br />
            <span className="text-primary italic">Connect</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            className="text-base md:text-lg text-zinc-400 max-w-xl mb-12 leading-relaxed"
          >
            Discover talent, share your craft, and build your next indie film crew.
            The marketplace built for amateur filmmakers.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.6 }}
            className="flex flex-wrap gap-4"
          >
            <Button
              onClick={login}
              className="bg-primary text-primary-foreground px-8 py-6 text-base rounded-sm hover:bg-primary/90"
              data-testid="enter-studio-btn"
            >
              Enter the Studio <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 md:py-32 px-6 md:px-12 lg:px-24">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="mb-16"
          >
            <p className="text-xs font-mono uppercase tracking-[0.3em] text-primary mb-4">What We Offer</p>
            <h2 className="text-4xl md:text-5xl font-display tracking-tight">
              Everything You Need
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15, duration: 0.5 }}
                className="group relative overflow-hidden rounded-sm border border-border/40 bg-card hover:border-primary/50 transition-colors duration-300"
                data-testid={`feature-card-${i}`}
              >
                <div className="aspect-[16/9] overflow-hidden">
                  <img
                    src={feature.image}
                    alt={feature.title}
                    className="w-full h-full object-cover opacity-60 group-hover:opacity-80 group-hover:scale-105 transition-all duration-500"
                  />
                </div>
                <div className="p-6">
                  <feature.icon className="h-5 w-5 text-primary mb-4" strokeWidth={1.5} />
                  <h3 className="text-xl font-display mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6 border-t border-border/40">
        <div className="max-w-4xl mx-auto text-center">
          <Film className="h-10 w-10 text-primary mx-auto mb-8" strokeWidth={1.5} />
          <h2 className="text-4xl md:text-5xl font-display tracking-tight mb-6">
            Ready to Start Creating?
          </h2>
          <p className="text-muted-foreground mb-10 max-w-lg mx-auto">
            Join a growing community of amateur filmmakers. Whether you're looking for crew or showcasing your talent.
          </p>
          <Button
            onClick={login}
            className="bg-primary text-primary-foreground px-10 py-6 text-base rounded-sm hover:bg-primary/90"
            data-testid="cta-sign-in-btn"
          >
            Get Started Free <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/40 py-8 px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between text-xs text-muted-foreground font-mono">
          <div className="flex items-center gap-2">
            <Clapperboard className="h-4 w-4 text-primary" />
            <span>Cinescope</span>
          </div>
          <span>For Amateur Filmmakers</span>
        </div>
      </footer>
    </div>
  );
}
