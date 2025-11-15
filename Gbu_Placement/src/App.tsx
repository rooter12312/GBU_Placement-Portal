import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Register from "./pages/Register";
import AdminRegister from "./pages/AdminRegister";
import StudentLogin from "./pages/StudentLogin";
import CompanyLogin from "./pages/CompanyLogin";
import AdminLogin from "./pages/AdminLogin";
import Dashboard from "./pages/Dashboard";
import CompanyRegister from "./pages/CompanyRegister";
import CompanyDashboard from "./pages/CompanyDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import NotFound from "./pages/NotFound";
import Header from "./components/Header";
import Footer from "./components/Footer";
import JobPostings from "./pages/JobPostings";
import JobDetails from "./pages/JobDetails";
import MyApplications from "./pages/MyApplications";
import Jobs from "./pages/Jobs";
import EditProfile from "./pages/EditProfile";
import ForgotPassword from "./pages/ForgotPassword";
import CompanyApprovalRegister from "./pages/CompanyApprovalRegister";
import AdminCompanyApproval from "./pages/AdminCompanyApproval";
import CompanyRegistrationStatus from "./pages/CompanyRegistrationStatus";


const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <div className="min-h-screen flex flex-col">
          <Header />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/register" element={<Register />} />
              <Route path="/student-login" element={<StudentLogin />} />
              <Route path="/company-login" element={<CompanyLogin />} />
              <Route path="/admin-login" element={<AdminLogin />} />
              <Route path="/admin-register" element={<AdminRegister />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/company/dashboard" element={<CompanyDashboard />} />
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
              <Route path="/admin/company-approvals" element={<AdminCompanyApproval />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/company-register" element={<CompanyRegister />} />
              <Route path="/company-register-approval" element={<CompanyApprovalRegister />} />
              <Route path="/company/registration-status/:registrationId" element={<CompanyRegistrationStatus />} />
              <Route path="/jobs" element={<Jobs />} />
              <Route path="/edit-profile" element={<EditProfile />} />
              <Route path="/my-applications" element={<MyApplications />} />
              <Route path="/job-postings" element={<JobPostings />} />
              <Route path="/job-postings/:id" element={<JobDetails />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
