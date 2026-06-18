import { useQuery } from "@tanstack/react-query";
import { getIssues } from "@/services/api";
import IssueCard from "@/components/IssueCard";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

const Index = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const { data: issues = [], isLoading, error } = useQuery({
    queryKey: ["issues"],
    queryFn: async () => {
      try {
        const result = await getIssues();
        return result;
      } catch (err: any) {
        console.error("Error fetching issues:", err);
        throw err;
      }
    },
  });
  
  const issueList = Array.isArray(issues) ? issues : issues.issues || issues.data || [];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-border bg-card/80 backdrop-blur-sm">
        <div className="container flex items-center justify-between py-3">
          <div>
            <h1 className="font-display text-xl font-bold text-primary">CivicChain</h1>
            <p className="text-xs text-muted-foreground">
              Community Issues Platform
            </p>
          </div>
          <nav className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/")}
              className="text-muted-foreground"
            >
              Home
            </Button>
            {user ? (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate("/my-complaints")}
                  className="text-muted-foreground"
                >
                  My Complaints
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate("/report-issue")}
                  className="text-muted-foreground"
                >
                  Report Issue
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate("/login")}
                  className="text-muted-foreground"
                >
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate("/login")}
                  className="text-muted-foreground"
                >
                  Login
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate("/register")}
                  className="text-muted-foreground"
                >
                  Register
                </Button>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="container py-6">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-display text-2xl font-bold text-foreground">
            Community Issues
          </h2>
          {user && (
            <Button onClick={() => navigate("/report-issue")}>
              Report New Issue
            </Button>
          )}
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {issueList.map((issue: any) => (
              <IssueCard key={issue._id} issue={issue} />
            ))}
            {issueList.length === 0 && (
              <div className="col-span-full py-20 text-center text-muted-foreground">
                No issues reported yet.
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default Index;
