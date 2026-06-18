import { Button } from "@/components/ui/button";
import { LogOut, Home, Users, FileText } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

export default function CitizenHeader({ onLogout }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleLoginClick = () => {
    if (user) {
      // If user is logged in, navigate to login page (will show they're logged in)
      navigate("/login");
    } else {
      // If user is not logged in, navigate to login page
      navigate("/login");
    }
  };
  
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-card/80 backdrop-blur-sm">
      <div className="container flex items-center justify-between py-3">
        <div>
          <h1 className="font-display text-xl font-bold text-primary">CivicChain</h1>
          <p className="text-xs text-muted-foreground">
            Welcome, {user?.name}
          </p>
        </div>
        <nav className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("/citizen")}
            className="text-muted-foreground flex items-center gap-2"
          >
            <Home className="h-4 w-4" />
            Home
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("/community-issues")}
            className="text-muted-foreground flex items-center gap-2"
          >
            <Users className="h-4 w-4" />
            Community Issues
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("/report-issue")}
            className="text-muted-foreground flex items-center gap-2"
          >
            <FileText className="h-4 w-4" />
            Report Issue
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLoginClick}
            className="text-muted-foreground flex items-center gap-2"
          >
            <LogOut className="h-4 w-4" />
            {user ? "Logout" : "Login"}
          </Button>
        </nav>
      </div>
    </header>
  );
}
