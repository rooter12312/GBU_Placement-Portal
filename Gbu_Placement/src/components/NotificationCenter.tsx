import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Bell, Mail, Calendar, AlertCircle, CheckCircle, Building2 } from "lucide-react";
import AdminNoticeDialog from "@/components/auth/AdminNoticeDialog";

const NotificationCenter = () => {
  const [adminNoticeOpen, setAdminNoticeOpen] = useState(false);
  const [adminNotifications, setAdminNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminNotifications();
  }, []);

  const fetchAdminNotifications = async () => {
    try {
      const res = await fetch('/api/admin/notifications', { credentials: 'include' });
      const json = await res.json();
      if (json.success) {
        setAdminNotifications(json.notifications || []);
      }
    } catch (e) {
      console.error('Fetch admin notifications error:', e);
    } finally {
      setLoading(false);
    }
  };

  // Mock notifications data
  const notifications = [
    {
      id: 1,
      type: "company",
      title: "Microsoft India - Software Developer Position",
      message: "New job posting available for final year CSE students. Application deadline: March 15, 2024",
      timestamp: "2 hours ago",
      status: "new",
      priority: "high"
    },
    {
      id: 2,
      type: "company",
      title: "TCS - Mass Recruitment Drive",
      message: "TCS is conducting campus recruitment for multiple positions across different branches.",
      timestamp: "1 day ago",
      status: "read",
      priority: "high"
    },
    {
      id: 3,
      type: "system",
      title: "Profile Update Reminder",
      message: "Please update your resume and skills to increase visibility to recruiters.",
      timestamp: "2 days ago",
      status: "read",
      priority: "low"
    }
  ];

  const getIcon = (type: string) => {
    switch (type) {
      case "company": return <Building2 className="h-4 w-4" />;
      case "admin": return <AlertCircle className="h-4 w-4" />;
      case "system": return <Bell className="h-4 w-4" />;
      default: return <Mail className="h-4 w-4" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high": return "destructive";
      case "medium": return "university";
      case "low": return "secondary";
      default: return "secondary";
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

    if (diffInHours < 1) return "just now";
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInDays < 7) return `${diffInDays}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <section className="py-16 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-primary mb-4">
            Notification Center
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Stay updated with the latest opportunities and announcements from companies and administration
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          {/* Admin Notifications - Dynamic and Prominent */}
          {!loading && adminNotifications.length > 0 && (
            <div className="mb-8 space-y-3">
              {adminNotifications.map((notification) => (
                <Card 
                  key={notification.id}
                  className="border-2 border-university-gold/50 bg-gradient-to-r from-university-gold/10 to-transparent hover:shadow-lg transition-shadow"
                >
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="p-3 bg-university-gold/20 rounded-full flex-shrink-0">
                        <AlertCircle className="h-6 w-6 text-university-gold" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-lg font-semibold text-primary">
                            📢 {notification.title}
                          </h3>
                          <Badge variant="destructive">Admin Notice</Badge>
                        </div>
                        <p className="text-muted-foreground mb-2">
                          {notification.message}
                        </p>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {formatDate(notification.created_at)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Admin Notice Button - If no notifications */}
          {!loading && adminNotifications.length === 0 && (
            <Card className="mb-8 border-university-gold/30 bg-university-gold/5">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-university-gold/20 rounded-full">
                      <AlertCircle className="h-6 w-6 text-university-gold" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-primary">
                        Important Administrative Notice
                      </h3>
                      <p className="text-muted-foreground">
                        View latest updates and announcements from the GBU Placement Portal
                      </p>
                    </div>
                  </div>
                  <Button variant="notice" size="lg" onClick={() => setAdminNoticeOpen(true)}>
                    <Bell className="h-4 w-4" />
                    View Notice
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Other Notifications List */}
          <div className="space-y-4">
            {notifications.map((notification) => (
              <Card 
                key={notification.id} 
                className={`transition-all duration-300 hover:shadow-md ${
                  notification.status === 'new' ? 'border-l-4 border-l-primary bg-primary/5' : ''
                }`}
              >
                <CardContent className="p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4 flex-1">
                      <div className={`p-2 rounded-full ${
                        notification.type === 'company' ? 'bg-primary/10 text-primary' :
                        notification.type === 'admin' ? 'bg-university-gold/10 text-university-gold' :
                        'bg-muted text-muted-foreground'
                      }`}>
                        {getIcon(notification.type)}
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-semibold text-primary">
                            {notification.title}
                          </h4>
                          <Badge variant={getPriorityColor(notification.priority) as any}>
                            {notification.priority}
                          </Badge>
                          {notification.status === 'new' && (
                            <Badge variant="destructive">New</Badge>
                          )}
                        </div>
                        
                        <p className="text-muted-foreground mb-2">
                          {notification.message}
                        </p>
                        
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {notification.timestamp}
                          </span>
                          {notification.status === 'read' && (
                            <span className="flex items-center gap-1 text-green-600">
                              <CheckCircle className="h-3 w-3" />
                              Read
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <Button variant="outline" size="sm">
                      View Details
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Load More */}
          <div className="text-center mt-8">
            <Button variant="outline" size="lg">
              Load More Notifications
            </Button>
          </div>
        </div>

        {/* Admin Notice Dialog */}
        <AdminNoticeDialog
          open={adminNoticeOpen}
          onOpenChange={setAdminNoticeOpen}
        />
      </div>
    </section>
  );
};

export default NotificationCenter;