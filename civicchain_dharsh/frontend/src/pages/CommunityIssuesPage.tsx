import { useQuery } from "@tanstack/react-query";
import { getIssues } from "@/services/api";
import CitizenHeader from "@/components/CitizenHeader";
import IssueCard from "@/components/IssueCard";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { upvoteIssue } from "@/services/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export default function CommunityIssuesPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: issues = [], isLoading } = useQuery({
    queryKey: ["issues"],
    queryFn: () => getIssues(),
  });

  const upvoteMutation = useMutation({
    mutationFn: upvoteIssue,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["issues"] }),
    onError: (err: any) => toast.error(err.message || "Failed to upvote"),
  });

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const issueList = Array.isArray(issues) ? issues : issues.issues || issues.data || [];

  // Filter out specific sanitation issues (but keep sewerage issues)
  const filteredIssues = issueList.filter((issue: any) => {
    const title = issue.title?.toLowerCase() || '';
    const description = issue.description?.toLowerCase() || '';
    const category = issue.category?.toLowerCase() || '';
    
    // Only remove issues specifically titled "Sanitation issue" or categorized as sanitation
    // Keep sewerage issues and other water-related issues
    return !title.includes('sanitation issue') && 
           !category.includes('sanitation');
  });

  return (
    <div className="min-h-screen bg-background">
      <CitizenHeader onLogout={handleLogout} />
      
      <main className="container py-6">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-display text-2xl font-bold text-foreground">
            Community Issues
          </h2>
          <Button onClick={() => navigate("/report-issue")}>
            Report New Issue
          </Button>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredIssues.map((issue: any) => (
              <IssueCard
                key={issue._id}
                issue={issue}
                onUpvote={(id) => upvoteMutation.mutate(id)}
              />
            ))}
            {filteredIssues.length === 0 && (
              <div className="col-span-full py-20 text-center text-muted-foreground">
                No community issues reported yet.
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
