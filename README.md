PASSENGER PRINCESS (https://daniylia.github.io/passengerp/)

Some days you're in a rush and you need to get to where you need to be without any worry of getting demerit points. 
Here is where we serve you. Please use this with caution, this is not to encourage you to speed through the roads of Singapore. 
We're only promoting stress-free drives. 




UX

We wanted the user interface to be clean, simple and straightforward. The main goal is for users to get the information they want within seconds, and for the 
information to be laid out clearly.





FEATURES

We added some fun features like the 'expressway corridor' and 'Live traffic'.





TECHNOLOGIES USED

Frontend & Build Tooling
React 19 & TypeScript — Powers the component architecture, state management, and type-safe Google Maps integrations (@types/google.maps).
Vite — Fast development server and production bundler (@vitejs/plugin-react).
Tailwind CSS v4 — Utility-first styling (@tailwindcss/vite) for the responsive dark-mode split workspace, floating-label search inputs, and camera filter controls.
Lucide React & Google Fonts — Iconography (lucide-react) paired with BBH Bogle, Plus Jakarta Sans, DM Sans, and JetBrains Mono.
Mapping, Routing & Location Services
Google Maps Platform (@vis.gl/react-google-maps):
Maps JavaScript API — Renders the interactive dark-themed map (AdvancedMarker, InfoWindow, and toggleable live TrafficLayer).
Places API (New) — Powers Singapore-scoped address/landmark autocomplete (AutocompleteSuggestion with session tokens), place coordinate lookup (Place.fetchFields), and preset corridor resolution (Place.searchByText).
Routes API — Computes traffic-aware driving routes and alternatives (Route.computeRoutes) along with route polylines.
Browser Geolocation API — Captures the user's current GPS coordinates (navigator.geolocation) and checks whether they fall within Singapore bounds.
Spatial Matching & Data
Client-Side Route Corridor Matching — Projects route polylines into local meter coordinates calibrated for Singapore's latitude (~1.35° N) and uses the Haversine formula to find cameras within a selectable corridor (60m, 120m, or 250m) sorted by driving distance from the origin.
Singapore Police Force (SPF) Camera Dataset — Static dataset of 100 official SPF speed enforcement camera locations across five categories (Fixed, Tunnel, Average Speed, Mobile, and Police Speed Laser).


TESTING


Ran through multiple scenarios and routes to see if they were able to detect and indicate the speed cameras within that route. For any bugs found, you can drop off an email to the developer: dnnyiyl@gmail.com



CREDITS


Google AI Studio, Github/Copilot
