import { motion } from "framer-motion";
import { MapPin, ThumbsUp, Clock, CheckCircle, AlertTriangle, Share2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

interface Issue {
  _id: string;
  title: string;
  description: string;
  location: string;
  image?: string;
  status: "pending" | "in-progress" | "resolved";
  votes: number;
  createdAt: string;
}

interface IssueCardProps {
  issue: Issue;
  onUpvote?: (id: string) => void;
  showUpvote?: boolean;
}

const shareIssue = async (issue: Issue) => {
  const shareData = {
    title: issue.title,
    text: `${issue.title} - ${issue.description.substring(0, 100)}...`,
    url: `${window.location.origin}/community-issues#${issue._id}`
  };

  try {
    if (navigator.share) {
      await navigator.share(shareData);
      toast.success("Issue shared successfully!");
    } else {
      // Fallback: copy to clipboard
      await navigator.clipboard.writeText(shareData.url);
      toast.success("Link copied to clipboard!");
    }
  } catch (error) {
    console.error("Share failed:", error);
    toast.error("Failed to share issue");
  }
};

const statusConfig = {
  pending: { label: "Pending", icon: AlertTriangle, className: "bg-status-pending/10 text-status-pending border-status-pending/30" },
  "in-progress": { label: "In Progress", icon: Clock, className: "bg-status-progress/10 text-status-progress border-status-progress/30" },
  resolved: { label: "Resolved", icon: CheckCircle, className: "bg-status-resolved/10 text-status-resolved border-status-resolved/30" },
};

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function IssueCard({ issue, onUpvote, showUpvote = true }: IssueCardProps) {
  const config = statusConfig[issue.status];
  const StatusIcon = config.icon;

  // Fix image URL - backend serves uploads at /uploads path
  const getImageUrl = (imagePath: string) => {
    if (!imagePath) return '';
    
    console.log('IssueCard - Processing image:', imagePath);
    
    // If it's already a full HTTP/HTTPS URL, use it directly
    if (imagePath.startsWith("http://") || imagePath.startsWith("https://")) {
      console.log('IssueCard - Using direct URL:', imagePath);
      return imagePath;
    }
    
    // If it's a local filename, construct URL
    const fullUrl = `${API_BASE}/uploads/${imagePath}`;
    console.log('IssueCard - Constructed local URL:', fullUrl);
    return fullUrl;
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="overflow-hidden rounded-lg border border-border bg-card shadow-card transition-shadow hover:shadow-elevated"
    >
      {issue.image && (
        <div className="aspect-video w-full overflow-hidden bg-muted">
          <img
            src={getImageUrl(issue.image)}
            alt={issue.title}
            className="h-full w-full object-cover"
            loading="lazy"
            onLoad={() => {
              console.log('✅ Image loaded successfully:', getImageUrl(issue.image));
            }}
            onError={(e) => {
              console.error('❌ Image failed to load:', getImageUrl(issue.image));
              console.error('❌ Error details:', e);
              
              // Try to load the image directly as fallback
              const img = e.currentTarget;
              const originalSrc = getImageUrl(issue.image);
              
              console.log('🔄 Attempting fallback loading...');
              
              // Create a new image element to test the URL
              const testImg = new Image();
              testImg.onload = () => {
                console.log('✅ Fallback test successful for:', originalSrc);
                img.src = originalSrc;
              };
              testImg.onerror = () => {
                console.error('❌ Fallback also failed for:', originalSrc);
                // Use a placeholder image
                img.src = 'https://via.placeholder.com/400x300/e5e7eb/6b7280?text=Image+Not+Available';
              };
              testImg.src = originalSrc;
            }}
          />
        </div>
      )}
      
      <div className="p-4">
        <div className="mb-2 flex items-start justify-between gap-2">
          <h3 className="font-display text-lg font-semibold text-card-foreground line-clamp-1">
            {issue.title}
          </h3>
          <Badge variant="outline" className={config.className}>
            <StatusIcon className="mr-1 h-3 w-3" />
            {config.label}
          </Badge>
        </div>
        <p className="mb-3 text-sm text-muted-foreground line-clamp-3">{issue.description}</p>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <MapPin className="h-3.5 w-3.5" />
            <span className="line-clamp-1">{issue.location}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => shareIssue(issue)}
              className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted"
              title="Share issue"
            >
              <Share2 className="h-4 w-4" />
            </button>
            {showUpvote && onUpvote && (
              <button
                onClick={() => onUpvote(issue._id)}
                className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium text-accent transition-colors hover:bg-accent/10"
              >
                <ThumbsUp className="h-4 w-4" />
                <span>{issue.votes}</span>
              </button>
            )}
            {!showUpvote && (
              <span className="flex items-center gap-1 text-sm text-muted-foreground">
                <ThumbsUp className="h-3.5 w-3.5" />
                {issue.votes}
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
