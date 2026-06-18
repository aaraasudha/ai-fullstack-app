import { useQuery } from "@tanstack/react-query";
import { getMyIssues } from "@/services/api";
import CitizenHeader from "@/components/CitizenHeader";
import IssueCard from "@/components/IssueCard";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

export default function CitizenDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const { data: myIssuesData = { issues: [] }, isLoading } = useQuery({
    queryKey: ["my-issues"],
    queryFn: getMyIssues,
  });

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-background">
      <CitizenHeader onLogout={handleLogout} />
      
      <main className="container py-6">
        <div className="mb-6">
          <h2 className="font-display text-2xl font-bold text-foreground mb-2">
            Welcome to Your Dashboard
          </h2>
          <p className="text-muted-foreground mb-4">
            Here's an overview of your activity and quick access to features.
          </p>
          
          <div className="grid gap-4 md:grid-cols-3 mb-8">
            <div className="bg-card border rounded-lg p-4">
              <h3 className="font-semibold text-lg mb-2">My Complaints</h3>
              <p className="text-2xl font-bold text-primary">{myIssuesData.issues?.length || 0}</p>
              <p className="text-sm text-muted-foreground">Total reported</p>
            </div>
            
            <div className="bg-card border rounded-lg p-4">
              <h3 className="font-semibold text-lg mb-2">Quick Actions</h3>
              <div className="space-y-2">
                <Button 
                  onClick={() => navigate("/report-issue")} 
                  className="w-full"
                  size="sm"
                >
                  Report New Issue
                </Button>
                <Button 
                  onClick={() => navigate("/community-issues")} 
                  variant="outline" 
                  className="w-full"
                  size="sm"
                >
                  View Community Issues
                </Button>
              </div>
            </div>
            
            <div className="bg-card border rounded-lg p-4">
              <h3 className="font-semibold text-lg mb-2">Account Info</h3>
              <p className="text-sm text-muted-foreground">Name: {user?.name}</p>
              <p className="text-sm text-muted-foreground">Role: Citizen</p>
            </div>
          </div>
        </div>

        {/* Recent Complaints */}
        <div>
          <h3 className="font-display text-xl font-bold text-foreground mb-4">
            Your Recent Complaints
          </h3>
          
          {isLoading ? (
            <div className="flex justify-center py-20">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {myIssuesData.issues && myIssuesData.issues.length > 0 ? (
                myIssuesData.issues.slice(0, 6).map((issue: any) => (
                  <IssueCard key={issue._id} issue={issue} showUpvote={false} />
                ))
              ) : (
                <div className="col-span-full py-20 text-center text-muted-foreground">
                  <p className="mb-4">You haven't reported any issues yet.</p>
                  <Button onClick={() => navigate("/report-issue")}>
                    Report Your First Issue
                  </Button>
                </div>
              )}
            </div>
          )}
          
          {myIssuesData.issues && myIssuesData.issues.length > 6 && (
            <div className="text-center mt-6">
              <Button 
                variant="outline" 
                onClick={() => navigate("/my-complaints")}
              >
                View All My Complaints
              </Button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
