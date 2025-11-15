import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AlertCircle, Calendar, Download, ExternalLink } from "lucide-react";

interface AdminNoticeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const AdminNoticeDialog = ({ open, onOpenChange }: AdminNoticeDialogProps) => {
  // Mock admin notices data
  const notices = [
    {
      id: 1,
      title: "Academic Year 2024-25 Placement Schedule",
      date: "March 10, 2024",
      priority: "high",
      content: "The placement activities for the academic year 2024-25 will commence from April 1st, 2024. All final year students are required to register on the placement portal by March 25th, 2024.",
      attachments: ["Placement_Schedule_2024.pdf", "Registration_Guidelines.pdf"],
      category: "Placement"
    },
    {
      id: 2,
      title: "Career Fair 2024 - Company Registration Open",
      date: "March 8, 2024",
      priority: "medium",
      content: "We are pleased to announce that the registration for our Annual Career Fair 2024 is now open for companies. The event will be held on April 15-16, 2024.",
      attachments: ["Company_Registration_Form.pdf"],
      category: "Event"
    },
    {
      id: 3,
      title: "Resume Building Workshop - Mandatory Attendance",
      date: "March 5, 2024",
      priority: "high",
      content: "All pre-final and final year students must attend the resume building workshop scheduled for March 20th, 2024, at 2:00 PM in the Main Auditorium.",
      attachments: [],
      category: "Workshop"
    },
    {
      id: 4,
      title: "Industry Mentorship Program 2024",
      date: "March 1, 2024",
      priority: "medium",
      content: "Applications are now open for the Industry Mentorship Program. Students can apply through the career portal. Last date for application: March 30th, 2024.",
      attachments: ["Mentorship_Program_Details.pdf"],
      category: "Program"
    }
  ];

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high": return "destructive";
      case "medium": return "default";
      case "low": return "secondary";
      default: return "secondary";
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "Placement": return "bg-university-burgundy/10 text-university-burgundy";
      case "Event": return "bg-university-gold/10 text-university-gold";
      case "Workshop": return "bg-primary/10 text-primary";
      case "Program": return "bg-accent/10 text-accent-foreground";
      default: return "bg-muted";
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <AlertCircle className="h-5 w-5 text-university-gold" />
            Administrative Notices & Announcements
          </DialogTitle>
        </DialogHeader>

        <ScrollArea className="max-h-[60vh] pr-4">
          <div className="space-y-4">
            {notices.map((notice) => (
              <Card key={notice.id} className="border-l-4 border-l-primary">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant={getPriorityColor(notice.priority) as any}>
                          {notice.priority.toUpperCase()}
                        </Badge>
                        <Badge className={getCategoryColor(notice.category)}>
                          {notice.category}
                        </Badge>
                      </div>
                      <h3 className="text-lg font-semibold text-primary mb-1">
                        {notice.title}
                      </h3>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        {notice.date}
                      </div>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="pt-0">
                  <p className="text-muted-foreground mb-4 leading-relaxed">
                    {notice.content}
                  </p>
                  
                  {notice.attachments.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-sm font-medium text-primary">Attachments:</h4>
                      <div className="flex flex-wrap gap-2">
                        {notice.attachments.map((attachment, index) => (
                          <Button
                            key={index}
                            variant="outline"
                            size="sm"
                            className="text-xs"
                          >
                            <Download className="h-3 w-3 mr-1" />
                            {attachment}
                          </Button>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </ScrollArea>

        <div className="border-t pt-4 flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            For questions regarding these notices, contact the GBU Placement Portal
          </p>
          
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <ExternalLink className="h-4 w-4 mr-1" />
              View All Notices
            </Button>
            <Button variant="default" size="sm" onClick={() => onOpenChange(false)}>
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AdminNoticeDialog;