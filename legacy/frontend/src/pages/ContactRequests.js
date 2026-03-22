import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { Check, X, Clock, Mail, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function ContactRequests() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [received, setReceived] = useState([]);
  const [sent, setSent] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const [r, s] = await Promise.all([
        apiFetch('/contact-requests/received'),
        apiFetch('/contact-requests/sent'),
      ]);
      setReceived(r);
      setSent(s);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchRequests(); }, []);

  const respond = async (requestId, status) => {
    try {
      await apiFetch(`/contact-requests/${requestId}`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });
      toast.success(status === 'approved' ? 'Contact shared!' : 'Request declined');
      fetchRequests();
    } catch (e) {
      toast.error(e.message);
    }
  };

  const formatDate = (iso) => {
    if (!iso) return '';
    return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const statusColor = (s) => {
    if (s === 'approved') return 'text-green-500';
    if (s === 'denied') return 'text-red-400';
    return 'text-amber-400';
  };

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-6 py-8 md:py-12">
      <div className="mb-8">
        <p className="text-xs font-mono uppercase tracking-[0.2em] text-primary mb-2">Connections</p>
        <h1 className="text-4xl font-display tracking-tight" data-testid="contacts-title">Contact Requests</h1>
      </div>

      <Tabs defaultValue="received" className="w-full">
        <TabsList className="mb-6 bg-muted rounded-sm">
          <TabsTrigger value="received" className="rounded-sm" data-testid="tab-received">
            Received {received.filter(r => r.status === 'pending').length > 0 &&
              <Badge className="ml-1.5 h-5 w-5 p-0 flex items-center justify-center text-[10px] rounded-full">
                {received.filter(r => r.status === 'pending').length}
              </Badge>
            }
          </TabsTrigger>
          <TabsTrigger value="sent" className="rounded-sm" data-testid="tab-sent">Sent</TabsTrigger>
        </TabsList>

        <TabsContent value="received" className="space-y-3">
          {loading ? (
            <div className="space-y-3">{[...Array(3)].map((_, i) => <Card key={i} className="border-border/40 animate-pulse"><CardContent className="p-6 h-24" /></Card>)}</div>
          ) : received.length === 0 ? (
            <Card className="border-border/40 border-dashed"><CardContent className="p-8 text-center text-sm text-muted-foreground">No contact requests yet.</CardContent></Card>
          ) : (
            received.map((req, i) => (
              <motion.div key={req.request_id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Card className="border-border/40 hover:border-primary/30 transition-colors duration-200" data-testid={`received-request-${i}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <Avatar className="h-10 w-10 shrink-0 cursor-pointer" onClick={() => navigate(`/profile/${req.from_user_id}`)}>
                        <AvatarImage src={req.from_user_picture} />
                        <AvatarFallback className="bg-primary/20 text-primary text-sm">{req.from_user_name?.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm font-medium cursor-pointer hover:text-primary" onClick={() => navigate(`/profile/${req.from_user_id}`)}>
                            {req.from_user_name}
                          </span>
                          <span className="text-[10px] text-muted-foreground font-mono">{formatDate(req.created_at)}</span>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">{req.message}</p>

                        {req.status === 'pending' ? (
                          <div className="flex gap-2">
                            <Button size="sm" onClick={() => respond(req.request_id, 'approved')} className="bg-green-600 hover:bg-green-700 text-white rounded-sm h-8 text-xs" data-testid={`approve-${i}`}>
                              <Check className="h-3 w-3 mr-1" /> Share Contact
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => respond(req.request_id, 'denied')} className="rounded-sm h-8 text-xs" data-testid={`deny-${i}`}>
                              <X className="h-3 w-3 mr-1" /> Decline
                            </Button>
                          </div>
                        ) : (
                          <Badge variant="outline" className={`rounded-sm text-[10px] uppercase tracking-wider ${statusColor(req.status)}`}>
                            {req.status === 'approved' ? <Check className="h-3 w-3 mr-1" /> : <X className="h-3 w-3 mr-1" />}
                            {req.status}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))
          )}
        </TabsContent>

        <TabsContent value="sent" className="space-y-3">
          {loading ? (
            <div className="space-y-3">{[...Array(3)].map((_, i) => <Card key={i} className="border-border/40 animate-pulse"><CardContent className="p-6 h-24" /></Card>)}</div>
          ) : sent.length === 0 ? (
            <Card className="border-border/40 border-dashed"><CardContent className="p-8 text-center text-sm text-muted-foreground">No sent requests.</CardContent></Card>
          ) : (
            sent.map((req, i) => (
              <motion.div key={req.request_id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Card className="border-border/40 hover:border-primary/30 transition-colors duration-200" data-testid={`sent-request-${i}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <Avatar className="h-10 w-10 shrink-0 cursor-pointer" onClick={() => navigate(`/profile/${req.to_user_id}`)}>
                        <AvatarFallback className="bg-primary/20 text-primary text-sm">{req.to_user_name?.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm font-medium">To: {req.to_user_name}</span>
                          <span className="text-[10px] text-muted-foreground font-mono">{formatDate(req.created_at)}</span>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">{req.message}</p>

                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className={`rounded-sm text-[10px] uppercase tracking-wider ${statusColor(req.status)}`}>
                            {req.status === 'pending' && <Clock className="h-3 w-3 mr-1" />}
                            {req.status === 'approved' && <Check className="h-3 w-3 mr-1" />}
                            {req.status === 'denied' && <X className="h-3 w-3 mr-1" />}
                            {req.status}
                          </Badge>

                          {req.status === 'approved' && req.shared_email && (
                            <a href={`mailto:${req.shared_email}`} className="flex items-center gap-1 text-xs text-primary hover:underline" data-testid={`shared-email-${i}`}>
                              <Mail className="h-3 w-3" /> {req.shared_email}
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
