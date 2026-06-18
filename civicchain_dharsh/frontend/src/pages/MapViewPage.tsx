import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, MapPin, AlertTriangle, Clock, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import CitizenHeader from "@/components/CitizenHeader";
import { useAuth } from "@/contexts/AuthContext";
import "leaflet/dist/leaflet.css";

// Puducherry area data with expanded issue details
const puducherryAreas = [
  { 
    id: 'white-town', 
    name: 'White Town', 
    lat: 11.9416, 
    lng: 79.8083,
    pending: 8, 
    inProgress: 5, 
    resolved: 12,
    description: 'Coastal area with beach access and fishing communities',
    population: '45,000',
    majorIssues: ['Water pipeline bursts', 'Coastal erosion'],
    issues: [
      { id: '1', title: 'Broken Water Pipeline', status: 'pending', location: 'Main Street' },
      { id: '2', title: 'Garbage Collection', status: 'pending', location: 'Beach Road' },
      { id: '3', title: 'Coastal Erosion', status: 'in-progress', location: 'Shoreline' }
    ]
  },
  { 
    id: 'kuruchikuppam', 
    name: 'Kuruchikuppam', 
    lat: 10.7663, 
    lng: 78.6981,
    pending: 3, 
    inProgress: 7, 
    resolved: 4,
    description: 'Historical town with ancient temples and educational institutions',
    population: '28,000',
    majorIssues: ['Temple maintenance', 'Road repairs'],
    issues: [
      { id: '4', title: 'Temple Road Repair', status: 'in-progress', location: 'Temple Street' },
      { id: '5', title: 'Power Outage', status: 'pending', location: 'Town Center' }
    ]
  },
  { 
    id: 'thattuchavady', 
    name: 'Thattuchavady', 
    lat: 13.0972, 
    lng: 80.1509,
    pending: 12, 
    inProgress: 8, 
    resolved: 6,
    description: 'Rural agricultural area with farming communities',
    population: '32,000',
    majorIssues: ['Irrigation problems', 'Farm equipment access roads'],
    issues: [
      { id: '6', title: 'Irrigation Canal Block', status: 'pending', location: 'Agricultural Zone' },
      { id: '7', title: 'Farm Road Damage', status: 'in-progress', location: 'Farm Area' }
    ]
  },
  { 
    id: 'karaikal', 
    name: 'Karaikal', 
    lat: 11.0054, 
    lng: 79.1665,
    pending: 5, 
    inProgress: 4, 
    resolved: 8,
    description: 'Industrial area with manufacturing units and worker housing',
    population: '55,000',
    majorIssues: ['Industrial waste disposal', 'Worker safety concerns'],
    issues: [
      { id: '8', title: 'Factory Waste Issue', status: 'pending', location: 'Industrial Zone' },
      { id: '9', title: 'Worker Safety Violation', status: 'resolved', location: 'Factory Area' }
    ]
  },
  { 
    id: 'yanam', 
    name: 'Yanam', 
    lat: 9.9354, 
    lng: 78.0303,
    pending: 2, 
    inProgress: 3, 
    resolved: 9,
    description: 'Port city with fishing harbor and naval base',
    population: '38,000',
    majorIssues: ['Harbor maintenance', 'Coastal pollution'],
    issues: [
      { id: '10', title: 'Harbor Pollution', status: 'in-progress', location: 'Harbor Area' },
      { id: '11', title: 'Naval Base Access', status: 'pending', location: 'Naval Base' }
    ]
  },
  { 
    id: 'puducherry-city', 
    name: 'Puducherry City', 
    lat: 11.9387, 
    lng: 79.7399,
    pending: 15, 
    inProgress: 10, 
    resolved: 18,
    description: 'Capital city with government offices and urban infrastructure',
    population: '125,000',
    majorIssues: ['Traffic management', 'Public utility failures'],
    issues: [
      { id: '12', title: 'Traffic Signal Failure', status: 'pending', location: 'Main Street' },
      { id: '13', title: 'Power Outage', status: 'in-progress', location: 'Government Complex' },
      { id: '14', title: 'Water Supply Issue', status: 'resolved', location: 'Residential Area' }
    ]
  },
  { 
    id: 'bahour', 
    name: 'Bahour', 
    lat: 13.8217, 
    lng: 79.8833,
    pending: 6, 
    inProgress: 2, 
    resolved: 7,
    description: 'Northern coastal area with tourism and fishing villages',
    population: '22,000',
    majorIssues: ['Beach access', 'Tourist facility maintenance'],
    issues: [
      { id: '15', title: 'Beach Access Blocked', status: 'pending', location: 'Beach Road' },
      { id: '16', title: 'Tourist Facility Repair', status: 'resolved', location: 'Tourist Area' }
    ]
  },
  { 
    id: 'nedungadu', 
    name: 'Nedungadu', 
    lat: 11.7126, 
    lng: 79.7047,
    pending: 4, 
    inProgress: 6, 
    resolved: 5,
    description: 'Rural area with agricultural lands and small villages',
    population: '18,000',
    majorIssues: ['Agricultural road maintenance', 'Water supply for farms'],
    issues: [
      { id: '17', title: 'Rural Road Damage', status: 'in-progress', location: 'Village Road' },
      { id: '18', title: 'Farm Water Supply', status: 'pending', location: 'Agricultural Zone' }
    ]
  },
  { 
    id: 'villianur', 
    name: 'Villianur', 
    lat: 11.9388, 
    lng: 79.7444,
    pending: 9, 
    inProgress: 5, 
    resolved: 11,
    description: 'Temple town with pilgrimage sites and surrounding villages',
    population: '41,000',
    majorIssues: ['Pilgrimage crowd management', 'Temple access roads'],
    issues: [
      { id: '19', title: 'Temple Crowd Control', status: 'pending', location: 'Temple Street' },
      { id: '20', title: 'Access Road Repair', status: 'in-progress', location: 'Temple Access Road' },
      { id: '21', title: 'Pilgrimage Facility', status: 'resolved', location: 'Temple Area' }
    ]
  }
];

const getAreaColor = (area: typeof puducherryAreas[0]) => {
  const total = area.pending + area.inProgress + area.resolved;
  if (area.pending > (area.inProgress + area.resolved)) return '#dc2626'; // Red
  if (area.inProgress > area.pending && area.inProgress > area.resolved) return '#f59e0b'; // Yellow  
  return '#16a34a'; // Green
};

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'pending': return <AlertTriangle className="h-4 w-4" />;
    case 'in-progress': return <Clock className="h-4 w-4" />;
    case 'resolved': return <CheckCircle className="h-4 w-4" />;
    default: return null;
  }
};

export default function MapViewPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [map, setMap] = useState<any>(null);
  const [selectedArea, setSelectedArea] = useState<typeof puducherryAreas[0] | null>(null);
  const [mapLoading, setMapLoading] = useState(true);
  const [mapError, setMapError] = useState<string | null>(null);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  useEffect(() => {
    // Initialize map only when component mounts
    if (!map && typeof window !== 'undefined') {
      setMapLoading(true);
      setMapError(null);
      
      // Dynamically import Leaflet to avoid SSR issues
      import('leaflet').then((L) => {
        try {
          // Fix Leaflet default icon issue
          delete (L.Icon.Default.prototype as any)._getIconUrl;
          L.Icon.Default.mergeOptions({
            iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
            iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
            shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
          });

          const leafletMap = L.map('map').setView([11.9416, 79.8083], 10);
          
          // Add OpenStreetMap tiles
          L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 19,
          }).addTo(leafletMap);

          // Add area markers with color coding
          puducherryAreas.forEach((area) => {
            const areaTitle = `${area.name}: ${area.pending} pending, ${area.inProgress} in-progress, ${area.resolved} resolved`;
            
            // Create custom icon with area color
            const customIcon = L.divIcon({
              className: 'custom-div-icon',
              html: `<div style="background-color: ${getAreaColor(area)}; width: 24px; height: 24px; border-radius: 50%; border: 3px solid white; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 11px; box-shadow: 0 2px 4px rgba(0,0,0,0.3);">${area.pending + area.inProgress + area.resolved}</div>`,
              iconSize: [24, 24],
              iconAnchor: [12, 12]
            });

            const marker = L.marker([area.lat, area.lng], { icon: customIcon })
              .addTo(leafletMap)
              .bindPopup(`
                <div style="min-width: 220px; font-family: system-ui, -apple-system, sans-serif;">
                  <h4 style="margin: 0 0 8px; font-weight: bold; color: #1f2937;">${area.name}</h4>
                  <p style="margin: 0 0 12px; font-size: 13px; color: #6b7280; line-height: 1.4;">${area.description}</p>
                  <div style="margin: 12px 0; font-size: 12px; color: #374151;">
                    <strong>Population:</strong> ${area.population}<br>
                    <strong>Total Issues:</strong> ${area.pending + area.inProgress + area.resolved}<br>
                    <strong style="color: #dc2626;">Pending:</strong> ${area.pending}<br>
                    <strong style="color: #f59e0b;">In Progress:</strong> ${area.inProgress}<br>
                    <strong style="color: #16a34a;">Resolved:</strong> ${area.resolved}
                  </div>
                  <div style="margin-top: 8px; padding-top: 8px; border-top: 1px solid #e5e7eb;">
                    <strong style="font-size: 11px; color: #6b7280;">Major Issues:</strong><br>
                    ${area.majorIssues.map(issue => `â¢ ${issue}`).join('<br>')}
                  </div>
                </div>
              `);
              
            marker.on('click', () => {
              setSelectedArea(area);
              leafletMap.setView([area.lat, area.lng], 11);
            });
          });

          setMap(leafletMap);
          setMapLoading(false);
          
          // Force map to redraw after a short delay
          setTimeout(() => {
            leafletMap.invalidateSize();
          }, 100);
        } catch (error) {
          console.error('Error initializing map:', error);
          setMapError('Failed to initialize map');
          setMapLoading(false);
        }
      }).catch(error => {
        console.error('Failed to load Leaflet:', error);
        setMapError('Failed to load map library');
        setMapLoading(false);
      });
    }

    return () => {
      // Cleanup function
      if (map) {
        map.remove();
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <CitizenHeader onLogout={handleLogout} />
        
      <main className="container py-6">
        <div className="mb-6 flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("/authority")}
            className="text-muted-foreground"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
          <h2 className="font-display text-2xl font-bold text-foreground">
            Puducherry District - Interactive Map View
          </h2>
        </div>

        <div className="relative bg-white rounded-lg shadow-lg overflow-hidden h-[600px]">
          <div id="map" className="w-full h-full"></div>
          
          {/* Loading State */}
          {mapLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-100 z-20">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
                <p className="text-gray-600">Loading map...</p>
              </div>
            </div>
          )}
          
          {/* Error State */}
          {mapError && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-100 z-20">
              <div className="text-center p-6">
                <div className="text-red-500 mb-4">
                  <AlertTriangle className="h-12 w-12 mx-auto" />
                </div>
                <p className="text-red-600 font-medium mb-2">Map Error</p>
                <p className="text-gray-600 text-sm">{mapError}</p>
                <button 
                  onClick={() => window.location.reload()} 
                  className="mt-4 px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors"
                >
                  Retry
                </button>
              </div>
            </div>
          )}
          
          {/* Area Details Panel - Only show when area is selected */}
          {selectedArea && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="absolute top-4 right-4 w-80 bg-white rounded-lg shadow-xl border border-border p-6 z-10"
            >
              <div className="mb-4">
                <h3 className="font-display text-xl font-bold text-foreground mb-2">
                  {selectedArea.name}
                </h3>
                <p className="text-sm text-muted-foreground mb-4">
                  {selectedArea.description}
                </p>
                
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="text-center">
                    <p className="font-semibold text-blue-600">{selectedArea.population}</p>
                    <p className="text-muted-foreground">Population</p>
                  </div>
                  <div className="text-center">
                    <p className="font-semibold text-foreground">{selectedArea.pending + selectedArea.inProgress + selectedArea.resolved}</p>
                    <p className="text-muted-foreground">Total Issues</p>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-semibold text-foreground mb-3">Issue Breakdown</h4>
                
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-3 rounded-md bg-red-50 border border-red-200">
                    <div className="flex items-center gap-2">
                      {getStatusIcon('pending')}
                      <span className="font-medium text-red-700">Pending Issues</span>
                    </div>
                    <span className="font-bold text-red-700">{selectedArea.pending}</span>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 rounded-md bg-yellow-50 border border-yellow-200">
                    <div className="flex items-center gap-2">
                      {getStatusIcon('in-progress')}
                      <span className="font-medium text-yellow-700">In Progress</span>
                    </div>
                    <span className="font-bold text-yellow-700">{selectedArea.inProgress}</span>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 rounded-md bg-green-50 border border-green-200">
                    <div className="flex items-center gap-2">
                      {getStatusIcon('resolved')}
                      <span className="font-medium text-green-700">Resolved</span>
                    </div>
                    <span className="font-bold text-green-700">{selectedArea.resolved}</span>
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <h4 className="font-semibold text-foreground mb-2">Major Issue Types</h4>
                <div className="space-y-1">
                  {selectedArea.majorIssues.map((issue, index) => (
                    <div key={index} className="flex items-center gap-2 text-sm text-muted-foreground">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      <span>{issue}</span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={() => setSelectedArea(null)}
                className="absolute top-2 right-2 bg-white rounded-full p-2 shadow-lg border border-border hover:bg-gray-50"
              >
                ×
              </button>
            </motion.div>
          )}

          {/* Instructions Panel - Only show when no area is selected */}
          {!selectedArea && (
            <div className="absolute bottom-4 left-4 bg-white rounded-lg shadow-xl border border-border p-4 z-10 max-w-sm">
              <h4 className="font-display text-sm font-semibold text-foreground mb-2">
                🗺️ Interactive Map Instructions
              </h4>
              <p className="text-xs text-muted-foreground mb-3">
                Click on any colored area marker to view detailed issue statistics and breakdown for that region.
              </p>
              
              {/* Legend */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-foreground">Color Legend:</p>
                <div className="grid grid-cols-1 gap-1 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                    <span>Red: High Pending Issues</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                    <span>Yellow: Mixed/In-Progress</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span>Green: Mostly Resolved</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
