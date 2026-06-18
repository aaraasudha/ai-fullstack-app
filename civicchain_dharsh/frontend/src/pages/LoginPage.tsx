import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Shield, Users, ArrowRight, Mail, Lock, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/AuthContext";
import { loginUser } from "@/services/api";
import { toast } from "sonner";

type LoginMode = "select" | "citizen" | "authority" | "authority-dept";

const DEPARTMENTS = [
  { value: "water", label: "Water Supply" },
  { value: "sanitation", label: "Sanitation" },
  { value: "electricity", label: "Electricity" },
  { value: "roads", label: "Roads" },
];

export default function LoginPage() {
  const [mode, setMode] = useState<LoginMode>("select");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [department, setDepartment] = useState("");
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await loginUser(email, password);
      const user = data.user || data;
      const token = data.token;

      // Validate role matches selected mode
      if (mode === "citizen" && user.role !== "citizen") {
        toast.error("This account is not a citizen account");
        setLoading(false);
        return;
      }
      // Validate department for authority
      if (mode === "authority" && !user.department) {
        toast.error("No department assigned to this account");
        setLoading(false);
        return;
      }

      // Validate department matches
      if (mode === "authority" && user.department !== department) {
        toast.error(`This account belongs to ${user.department} department, not ${department}`);
        setLoading(false);
        return;
      }
      login(token, user);
      toast.success("Login successful!");
      navigate(user.role === "citizen" ? "/citizen" : "/authority");
    } catch (err: any) {
      toast.error(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  if (mode === "select") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-4">
        <div className="w-full max-w-4xl">
          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-10 text-center"
          >
            <h1 className="font-display text-4xl font-bold tracking-tight text-primary md:text-5xl">
              CivicChain
            </h1>
            <p className="mt-2 font-body text-muted-foreground">
              Resolve civic issues together.
            </p>
          </motion.div>

          {/* Dual Cards */}
          <div className="grid gap-6 md:grid-cols-2">
            <motion.button
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              onClick={() => setMode("citizen")}
              className="group relative overflow-hidden rounded-lg border border-border bg-card p-8 text-left shadow-card transition-all hover:shadow-elevated hover:border-accent"
            >
              <div className="mb-4 inline-flex rounded-lg bg-accent/10 p-3">
                <Users className="h-8 w-8 text-accent" />
              </div>
              <h2 className="font-display text-2xl font-bold text-card-foreground">
                Citizen Portal
              </h2>
              <p className="mt-2 text-muted-foreground">
                Report & track civic issues in your area
              </p>
              <div className="mt-6 flex items-center gap-2 text-accent font-medium">
                <span>Login as Citizen</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
            </motion.button>

            <motion.button
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              onClick={() => setMode("authority-dept")}
              className="group relative overflow-hidden rounded-lg border border-border bg-card p-8 text-left shadow-card transition-all hover:shadow-elevated hover:border-primary"
            >
              <div className="mb-4 inline-flex rounded-lg gradient-primary p-3">
                <Shield className="h-8 w-8 text-primary-foreground" />
              </div>
              <h2 className="font-display text-2xl font-bold text-card-foreground">
                Authority Access
              </h2>
              <p className="mt-2 text-muted-foreground">
                Manage & resolve issues for your department
              </p>
              <div className="mt-6 flex items-center gap-2 text-primary font-medium">
                <span>Login as Authority</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
            </motion.button>
          </div>

          {/* Register option removed from front page */}
        </div>
      </div>
    );
  }

  if (mode === "authority-dept") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md"
        >
          <div className="rounded-lg border border-border bg-card p-8 shadow-elevated">
            <button
              onClick={() => setMode("select")}
              className="mb-6 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              ← Back
            </button>

            <div className="mb-6 text-center">
              <div className="mx-auto mb-3 inline-flex rounded-lg gradient-primary p-3">
                <Shield className="h-6 w-6 text-primary-foreground" />
              </div>
              <h2 className="font-display text-2xl font-bold text-card-foreground">
                Select Department
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Choose your department to continue
              </p>
            </div>

            <div className="space-y-2">
              {DEPARTMENTS.map((dept) => (
                <button
                  key={dept.value}
                  onClick={() => {
                    setDepartment(dept.value);
                    setMode("authority");
                  }}
                  className={`w-full rounded-md border p-3 text-left transition-colors hover:bg-accent/10 ${
                    department === dept.value
                      ? "border-primary bg-primary/10"
                      : "border-border"
                  }`}
                >
                  <span className="font-medium">{dept.label}</span>
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md"
      >
        <div className="rounded-lg border border-border bg-card p-8 shadow-elevated">
          <button
            onClick={() => setMode("select")}
            className="mb-6 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            ← Back
          </button>

          <div className="mb-6 text-center">
            <div className={`mx-auto mb-3 inline-flex rounded-lg p-3 ${mode === "authority" ? "gradient-primary" : "bg-accent/10"}`}>
              {mode === "authority" ? (
                <Shield className="h-6 w-6 text-primary-foreground" />
              ) : (
                <Users className="h-6 w-6 text-accent" />
              )}
            </div>
            <h2 className="font-display text-2xl font-bold text-card-foreground">
              {mode === "citizen" ? "Citizen Login" : "Authority Login"}
            </h2>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10"
                  required
                  autoComplete="off"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="â¢â¢â¢â¢â¢â¢â¢â¢"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 pr-10"
                  required
                  autoComplete="off"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full gradient-primary text-primary-foreground hover:opacity-90"
            >
              {loading ? "Signing in..." : "Sign In"}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
              {mode === "citizen" && (
                <>
                  Don't have an account?{" "}
                  <button onClick={() => navigate("/register")} className="text-accent font-medium hover:underline">
                    Register
                  </button>
                </>
              )}
          </p>
        </div>
      </motion.div>
    </div>
  );
}
