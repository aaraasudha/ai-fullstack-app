import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { LogOut, Building2, AlertTriangle, Clock, CheckCircle, Trash2, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAuth } from "@/contexts/AuthContext";
import { getIssues, updateIssueStatus, deleteIssue } from "@/services/api";
import { toast } from "sonner";

const statusConfig = {
  pending: { label: "Pending", icon: AlertTriangle, color: "bg-status-pending/10 text-status-pending border-status-pending/30" },
  "in-progress": { label: "In Progress", icon: Clock, color: "bg-status-progress/10 text-status-progress border-status-progress/30" },
  resolved: { label: "Resolved", icon: CheckCircle, color: "bg-status-resolved/10 text-status-resolved border-status-resolved/30" },
};

const STATUSES = ["pending", "in-progress", "resolved"] as const;
const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

// Puducherry area data with sample issue counts
const puducherryAreas = [
  { id: 'white-town', name: 'White Town', x: 65, y: 40, pending: 8, inProgress: 5, resolved: 12 },
  { id: 'kuruchikuppam', name: 'Kuruchikuppam', x: 120, y: 45, pending: 3, inProgress: 7, resolved: 4 },
  { id: 'thattuchavady', name: 'Thattuchavady', x: 180, y: 35, pending: 12, inProgress: 8, resolved: 6 },
  { id: 'karaikal', name: 'Karaikal', x: 240, y: 30, pending: 5, inProgress: 4, resolved: 8 },
  { id: 'yanam', name: 'Yanam', x: 300, y: 25, pending: 2, inProgress: 3, resolved: 9 },
  { id: 'puducherry-city', name: 'Puducherry City', x: 150, y: 55, pending: 15, inProgress: 10, resolved: 18 },
  { id: 'bahour', name: 'Bahour', x: 90, y: 65, pending: 6, inProgress: 2, resolved: 7 },
  { id: 'nedungadu', name: 'Nedungadu', x: 210, y: 45, pending: 4, inProgress: 6, resolved: 5 },
  { id: 'villianur', name: 'Villianur', x: 270, y: 40, pending: 9, inProgress: 5, resolved: 11 }
];

const getAreaColor = (area: typeof puducherryAreas[0]) => {
  const total = area.pending + area.inProgress + area.resolved;
  if (area.pending > (area.inProgress + area.resolved)) return '#ef4444'; // Red
  if (area.inProgress > area.pending && area.inProgress > area.resolved) return '#eab308'; // Yellow
  return '#22c55e'; // Green
};

const getHeatColor = (intensity: number) => {
  if (intensity <= 0.3) return '#10b981'; // Green - Low intensity
  if (intensity <= 0.6) return '#f59e0b'; // Yellow - Medium intensity
  return '#ef4444'; // Red - High intensity
};

export default function AuthorityDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [view, setView] = useState<"kanban" | "list">("kanban");

  const { data: issues = [], isLoading } = useQuery({
    queryKey: ["issues", user?.department],
    queryFn: () => getIssues(user?.department),
    enabled: !!user?.department,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => updateIssueStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["issues"] });
      toast.success("Status updated");
    },
    onError: (err: any) => toast.error(err.message || "Failed to update"),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteIssue,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["issues"] });
      toast.success("Issue deleted");
    },
    onError: (err: any) => toast.error(err.message || "Failed to delete"),
  });

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const issueList: any[] = Array.isArray(issues) ? issues : issues.issues || issues.data || [];

  // Filter by department if user has one
  const filteredIssues = user?.department
    ? issueList.filter((i: any) => i.department === user.department || !i.department)
    : issueList;

  const getIssuesByStatus = (status: string) =>
    filteredIssues.filter((i: any) => i.status === status);

  const stats = {
    total: filteredIssues.length,
    pending: getIssuesByStatus("pending").length,
    inProgress: getIssuesByStatus("in-progress").length,
    resolved: getIssuesByStatus("resolved").length,
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Sidebar + Header */}
      <div className="flex">
        {/* Sidebar */}
        <aside className="sticky top-0 hidden h-screen w-64 flex-shrink-0 border-r border-border bg-card p-6 lg:flex lg:flex-col">
          {/* Department Header */}
          <div className="mb-8">
            <h1 className="font-display text-xl font-bold text-primary">CivicChain</h1>
            <p className="text-xs text-muted-foreground">Authority Panel</p>
          </div>

          {/* Department Name */}
          <div className="mb-6 rounded-lg gradient-metallic p-4">
            <div className="flex items-center gap-2 text-foreground">
              <Building2 className="h-5 w-5 text-metallic-dark" />
              <div>
                <p className="text-sm font-semibold capitalize">{user?.department || "All"} Dept</p>
                <p className="text-xs text-muted-foreground">{user?.name}</p>
              </div>
            </div>
          </div>

          {/* Statistics Section */}
          <div className="mb-6 space-y-3">
            <h3 className="font-display text-lg font-semibold text-foreground mb-4">Issue Statistics</h3>
            
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center justify-between rounded-md bg-muted px-3 py-2">
                <span className="text-sm text-muted-foreground">Total</span>
                <span className="font-display font-bold text-foreground">{stats.total}</span>
              </div>
              <div className="flex items-center justify-between rounded-md bg-status-pending/5 px-3 py-2">
                <span className="text-sm text-status-pending">Pending</span>
                <span className="font-display font-bold text-status-pending">{stats.pending}</span>
              </div>
              <div className="flex items-center justify-between rounded-md bg-status-progress/5 px-3 py-2">
                <span className="text-sm text-status-progress">In Progress</span>
                <span className="font-display font-bold text-status-progress">{stats.inProgress}</span>
              </div>
              <div className="flex items-center justify-between rounded-md bg-status-resolved/5 px-3 py-2">
                <span className="text-sm text-status-resolved">Resolved</span>
                <span className="font-display font-bold text-status-resolved">{stats.resolved}</span>
              </div>
            </div>
          </div>

          {/* Puducherry District Statistics */}
          <div className="mb-6 rounded-lg gradient-metallic p-4">
            <div className="flex items-center gap-2 text-foreground mb-3">
              <MapPin className="h-5 w-5 text-metallic-dark" />
              <div>
                <p className="text-sm font-semibold capitalize">Puducherry District</p>
                <p className="text-xs text-muted-foreground">Area-wise issue statistics</p>
              </div>
            </div>
            
            {/* Clean Table Layout */}
            <div className="bg-white rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-xs font-medium text-muted-foreground">Area</TableHead>
                    <TableHead className="text-center text-xs font-medium text-status-pending">Pending</TableHead>
                    <TableHead className="text-center text-xs font-medium text-status-progress">In Progress</TableHead>
                    <TableHead className="text-center text-xs font-medium text-status-resolved">Resolved</TableHead>
                    <TableHead className="text-center text-xs font-medium text-foreground">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {puducherryAreas.slice(0, 6).map((area) => {
                    const totalIssues = area.pending + area.inProgress + area.resolved;
                    
                    return (
                      <TableRow key={area.id} className="hover:bg-muted/50 cursor-pointer" onClick={() => navigate('/map-view')}>
                        <TableCell className="text-xs font-medium">{area.name}</TableCell>
                        <TableCell className="text-center">
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-status-pending/10 text-status-pending text-xs font-medium">
                            {area.pending}
                          </span>
                        </TableCell>
                        <TableCell className="text-center">
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-status-progress/10 text-status-progress text-xs font-medium">
                            {area.inProgress}
                          </span>
                        </TableCell>
                        <TableCell className="text-center">
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-status-resolved/10 text-status-resolved text-xs font-medium">
                            {area.resolved}
                          </span>
                        </TableCell>
                        <TableCell className="text-center">
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-muted text-foreground text-xs font-medium">
                            {totalIssues}
                          </span>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
            
            <Button 
              variant="outline" 
              size="sm" 
              className="w-full mt-3 text-xs"
              onClick={() => navigate('/map-view')}
            >
              <MapPin className="mr-2 h-3 w-3" />
              View Detailed Map
            </Button>
          </div>

          <div className="mt-auto">
            <Button variant="ghost" className="w-full justify-start text-muted-foreground" onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" /> Logout
            </Button>
          </div>
        </aside>

        {/* Main */}
        <main className="flex-1">
          {/* Mobile Header */}
          <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-card/80 p-4 backdrop-blur-sm lg:hidden">
            <div>
              <h1 className="font-display text-lg font-bold text-primary">CivicChain</h1>
              <p className="text-xs text-muted-foreground capitalize">{user?.department || "All"} Department</p>
            </div>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4" />
            </Button>
          </header>

          <div className="p-4 lg:p-8">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold text-foreground">Issue Management</h2>
            </div>

            {/* Mobile Stats */}
            <div className="mb-6 grid grid-cols-4 gap-2 lg:hidden">
              <div className="rounded-md bg-muted p-2 text-center">
                <p className="font-display text-lg font-bold">{stats.total}</p>
                <p className="text-xs text-muted-foreground">Total</p>
              </div>
              <div className="rounded-md bg-status-pending/10 p-2 text-center">
                <p className="font-display text-lg font-bold text-status-pending">{stats.pending}</p>
                <p className="text-xs text-status-pending">Pending</p>
              </div>
              <div className="rounded-md bg-status-progress/10 p-2 text-center">
                <p className="font-display text-lg font-bold text-status-progress">{stats.inProgress}</p>
                <p className="text-xs text-status-progress">Progress</p>
              </div>
              <div className="rounded-md bg-status-resolved/10 p-2 text-center">
                <p className="font-display text-lg font-bold text-status-resolved">{stats.resolved}</p>
                <p className="text-xs text-status-resolved">Resolved</p>
              </div>
            </div>

            {isLoading ? (
              <div className="flex justify-center py-20">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
              </div>
            ) : (
              /* Kanban Board */
              <div className="grid gap-4 lg:grid-cols-3">
                {STATUSES.map((status) => {
                  const config = statusConfig[status];
                  const StatusIcon = config.icon;
                  const columnIssues = getIssuesByStatus(status);

                  return (
                    <div key={status} className="rounded-lg border border-border bg-muted/30 p-4">
                      <div className="mb-4 flex items-center gap-2">
                        <Badge variant="outline" className={config.color}>
                          <StatusIcon className="mr-1 h-3 w-3" />
                          {config.label}
                        </Badge>
                        <span className="text-sm text-muted-foreground">({columnIssues.length})</span>
                      </div>

                      <div className="space-y-3">
                        {columnIssues.map((issue: any) => (
                          <motion.div
                            key={issue._id}
                            layout
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="rounded-md border border-border bg-card p-3 shadow-card"
                          >
                            {issue.image && (
                              <div className="mb-2 aspect-video overflow-hidden rounded bg-muted">
                                <img
                                  src={issue.image.startsWith("http") ? issue.image : `${API_BASE}/uploads/${issue.image}`}
                                  alt={issue.title}
                                  className="h-full w-full object-cover"
                                  loading="lazy"
                                />
                              </div>
                            )}
                            <h4 className="font-display text-sm font-semibold text-card-foreground line-clamp-1">
                              {issue.title}
                            </h4>
                            <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{issue.description}</p>
                            <p className="mt-1 text-xs text-muted-foreground flex items-center gap-1">
                              <span>📍</span>{issue.location}
                            </p>

                            <div className="mt-3 flex items-center gap-2">
                              <Select
                                value={issue.status}
                                onValueChange={(value) => updateMutation.mutate({ id: issue._id, status: value })}
                              >
                                <SelectTrigger className="h-7 text-xs flex-1">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="pending">Pending</SelectItem>
                                  <SelectItem value="in-progress">In Progress</SelectItem>
                                  <SelectItem value="resolved">Resolved</SelectItem>
                                </SelectContent>
                              </Select>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-7 w-7 p-0 text-destructive hover:bg-destructive/10"
                                onClick={() => {
                                  if (confirm("Delete this issue?")) deleteMutation.mutate(issue._id);
                                }}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          </motion.div>
                        ))}
                        {columnIssues.length === 0 && (
                          <p className="py-8 text-center text-xs text-muted-foreground">No issues</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
