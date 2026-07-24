import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Upload from "./pages/Upload";
import Result from "./pages/Result";
import Dashboard from "./pages/Dashboard";
import Shop from "./pages/Shop";
import CuratedProducts from "./pages/CuratedProducts";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminDesigns from "./pages/admin/AdminDesigns";
import NotFound from "./pages/NotFound";

// Create a QueryClient instance for React Query
const queryClient = new QueryClient();

// Main App Component

const App = () => ( 
  // Wrap the application with QueryClientProvider to provide React Query context
  <QueryClientProvider client={queryClient}> 
    <TooltipProvider> // Provide tooltip context to the app
      <Toaster /> // Render the Toaster component for notifications
      <Sonner />  // Render the Sonner component for additional notifications
      <BrowserRouter>
        <AuthProvider>
          <Routes>                                                                                                                                                                         M
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/upload" element={<Upload />} />
            <Route path="/result" element={<Result />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/products" element={<CuratedProducts />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route path="/admin/designs" element={<AdminDesigns />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
