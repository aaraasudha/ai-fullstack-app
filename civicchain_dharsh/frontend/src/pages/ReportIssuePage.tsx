import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { X, Camera, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import CitizenHeader from "@/components/CitizenHeader";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { createIssue } from "@/services/api";
import { predictImage } from "@/lib/aiPredict";

export default function ReportIssuePage() {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [department, setDepartment] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [locationPermission, setLocationPermission] = useState<"granted" | "denied" | "prompt" | null>(null);
  const [isGettingLocation, setIsGettingLocation] = useState(false);

  // Request location permission on component mount
  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.permissions.query({ name: "geolocation" }).then((result) => {
        setLocationPermission(result.state);
        if (result.state === "granted") {
          getCurrentLocation();
        }
      }).catch(() => {
        setLocationPermission("prompt");
      });
    } else {
      setLocationPermission("denied");
    }
  }, []);

  const getCurrentLocation = () => {
    if (!("geolocation" in navigator)) {
      toast.error("Geolocation is not supported by your browser");
      return;
    }

    setIsGettingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        // Reverse geocoding to get address
        fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`)
          .then(response => response.json())
          .then(data => {
            if (data && data.display_name) {
              setLocation(data.display_name);
              toast.success("Location detected automatically");
            } else {
              // Fallback to coordinates if address not found
              setLocation(`${latitude.toFixed(6)}, ${longitude.toFixed(6)}`);
              toast.success("Location coordinates detected");
            }
          })
          .catch(() => {
            setLocation(`${latitude.toFixed(6)}, ${longitude.toFixed(6)}`);
            toast.success("Location coordinates detected");
          })
          .finally(() => {
            setIsGettingLocation(false);
          });
      },
      (error) => {
        console.error("Geolocation error:", error);
        toast.error("Unable to get your location. Please enter manually.");
        setIsGettingLocation(false);
        setLocationPermission("denied");
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000, // 5 minutes
      }
    );
  };

  const requestLocationAccess = () => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        () => {
          setLocationPermission("granted");
          getCurrentLocation();
        },
        () => {
          setLocationPermission("denied");
          toast.error("Location access denied. Please enter location manually.");
        }
      );
    } else {
      toast.error("Geolocation is not supported by your browser");
    }
  };

  const DEPARTMENTS = [
    { value: "water", label: "Water Supply & Sewerage" },
    { value: "sanitation", label: "Sanitation" },
    { value: "electricity", label: "electricity & Street Lights" },
    { value: "roads", label: "Public Works & Roads" },
  ];

  const createMutation = useMutation({
    mutationFn: createIssue,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["issues"] });
      toast.success("Complaint successfully registered!");
      resetForm();
    },
    onError: (err: any) => toast.error(err.message || "Failed to register complaint"),
  });

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setLocation("");
    setDepartment("");
    setImage(null);
    setImagePreview(null);
    setSelectedFile(null);
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImage(file);
    setSelectedFile(file);
    setImagePreview(URL.createObjectURL(file));

    // Get current location along with AI prediction
    const img = new window.Image();
    img.src = URL.createObjectURL(file);
    img.onload = async () => {
      try {
        // Get location first
        let locationText = location;
        if (!location || location.trim() === '') {
          try {
            const position = await new Promise((resolve, reject) => {
              navigator.geolocation.getCurrentPosition(resolve, reject, {
                enableHighAccuracy: true,
                timeout: 5000,
                maximumAge: 300000
              });
            });
            
            const { latitude, longitude } = position.coords;
            // Reverse geocoding to get address
            const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
            const data = await response.json();
            
            if (data && data.display_name) {
              locationText = data.display_name;
              setLocation(data.display_name);
              toast.success("Location detected and added to report");
            } else {
              locationText = `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
              setLocation(locationText);
              toast.success("Location coordinates detected and added");
            }
          } catch (error) {
            console.log("Location detection failed:", error);
            // Continue with AI prediction even if location fails
          }
        }

        // AI prediction
        const predictions = await predictImage(img);
        if (Array.isArray(predictions) && predictions.length > 0) {
          // Sort by probability descending
          const sorted = predictions.sort((a, b) => (b.probability || 0) - (a.probability || 0));
          const top = sorted[0];
          setTitle(top.className || "Detected Issue");
          
          // Build enhanced description with location
          let desc = `The AI detected this issue as most likely: ${top.className} (${Math.round((top.probability || 0) * 100)}%).`;
          if (locationText && locationText.trim() !== '') {
            desc += ` Location detected: ${locationText}.`;
          }
          if (sorted.length > 1) {
            const others = sorted.slice(1, 3).map(p => `${p.className} (${Math.round((p.probability || 0) * 100)}%)`).join(", ");
            desc += ` Other possible issues: ${others}.`;
          }
          setDescription(desc);
          
          // Try to infer department from className
          const deptMap = {
            sanitation: "sanitation",
            sewerage: "water", // Map sewerage to water department
            "public works": "roads", // Map public works to roads
            "street lights": "electricity"
          };
          const className = (top.className || "").toLowerCase();
          const foundDept = Object.keys(deptMap).find(key => className.includes(key));
          if (foundDept) setDepartment(deptMap[foundDept]);
        }
      } catch (err) {
        // Ignore AI errors
      }
    };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("title", title);
    formData.append("description", description);
    formData.append("location", location);
    formData.append("department", department);
    if (image) formData.append("image", image);
    createMutation.mutate(formData);
  };

  return (
    <div className="min-h-screen bg-background">
      <CitizenHeader issueListLength={0} onLogout={() => { window.location.href = '/login'; }} onReportIssue={() => {}} />
      <div className="container py-6">
        <h2 className="font-display text-2xl font-bold mb-6">Report an Issue</h2>
        <motion.div className="w-full max-w-lg rounded-t-xl border border-border bg-card p-6 shadow-elevated sm:rounded-xl mx-auto">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Title</Label>
              <Input placeholder="Pothole on Main Street" value={title} onChange={(e) => setTitle(e.target.value)} required />
            </div>
            <div>
              <Label>Description</Label>
              <Textarea placeholder="Describe the issue..." value={description} onChange={(e) => setDescription(e.target.value)} required />
            </div>
            <div>
              <Label>Location *</Label>
              {locationPermission === "granted" ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-green-600" />
                    <span className="text-sm text-green-600">
                      Location access granted - {location || "Detecting..."}
                    </span>
                  </div>
                  {isGettingLocation ? (
                    <div className="flex items-center gap-2">
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-green-600 border-t-transparent" />
                      <span className="text-sm text-muted-foreground">Getting your location...</span>
                    </div>
                  ) : (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={getCurrentLocation}
                      className="w-full"
                    >
                      <MapPin className="h-4 w-4 mr-2" />
                      Detect Current Location
                    </Button>
                  )}
                </div>
              ) : locationPermission === "denied" ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-orange-600">
                    <MapPin className="h-4 w-4" />
                    <span className="text-sm">Location access denied</span>
                  </div>
                  <Input
                    placeholder="Enter your location manually"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    required
                    className="w-full"
                  />
                </div>
              ) : locationPermission === "prompt" ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-blue-600">
                    <MapPin className="h-4 w-4" />
                    <span className="text-sm">Location permission required</span>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={requestLocationAccess}
                    className="w-full"
                  >
                    <MapPin className="h-4 w-4 mr-2" />
                    Allow Location Access
                  </Button>
                  <div className="text-center text-sm text-muted-foreground mt-2">
                    or enter manually below:
                  </div>
                  <Input
                    placeholder="Enter your location manually"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    required
                    className="w-full"
                  />
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-gray-600">
                    <MapPin className="h-4 w-4" />
                    <span className="text-sm">Checking location permission...</span>
                  </div>
                  <Input
                    placeholder="Enter your location manually"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    required
                    className="w-full"
                  />
                </div>
              )}
            </div>
            <div>
              <Label>Department</Label>
              <Select value={department} onValueChange={setDepartment} required>
                <SelectTrigger>
                  <SelectValue placeholder="Select department" />
                </SelectTrigger>
                <SelectContent>
                  {DEPARTMENTS.map((dept) => (
                    <SelectItem key={dept.value} value={dept.value}>{dept.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Photo</Label>
              {imagePreview ? (
                <div className="relative aspect-video overflow-hidden rounded-md">
                  <img src={imagePreview} alt="Issue preview" className="h-full w-full object-cover" />
                  <button type="button" onClick={() => { setImage(null); setImagePreview(null); setSelectedFile(null); }} className="absolute right-2 top-2 bg-black/60 p-1 rounded-full text-white" aria-label="Remove image"><X className="h-4 w-4" /></button>
                </div>
              ) : (
                <label className="flex cursor-pointer flex-col items-center justify-center gap-2 border-2 border-dashed border-border py-8 rounded-md">
                  <Camera className="h-6 w-6" />
                  <span>Upload a photo</span>
                  <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                </label>
              )}
              {selectedFile && (<p className="text-sm text-muted-foreground">Selected: {selectedFile.name}</p>)}
            </div>
            <Button type="submit" disabled={createMutation.isPending} className="w-full">
              {createMutation.isPending ? "Submitting..." : "Submit Complaint"}
            </Button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
