import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import ProtectedRoute from './components/auth/ProtectedRoute';
import Loading from './components/common/Loading';
import { Box, Container, Typography, Button } from '@mui/material';
import BlockIcon from '@mui/icons-material/Block';
import Navbar from './components/common/Navbar';

// Eager-loaded components (needed immediately)
import Home from './pages/Home';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import NotFound from './pages/NotFound';

// Lazy-loaded components (loaded on demand for better performance)
const ClientDashboard = lazy(() => import('./pages/ClientDashboard'));
const ProviderDashboard = lazy(() => import('./pages/ProviderDashboard'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const RequestList = lazy(() => import('./pages/RequestList'));
const RequestDetails = lazy(() => import('./pages/RequestDetails'));
const CreateRequest = lazy(() => import('./pages/CreateRequest'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));

// Create MUI theme with custom colors
const theme = createTheme({
  palette: {
    primary: {
      main: '#667eea',
      light: '#9ba4f5',
      dark: '#4c5fd5',
    },
    secondary: {
      main: '#10b981',
      light: '#34d399',
      dark: '#059669',
    },
    success: {
      main: '#10b981',
    },
    warning: {
      main: '#f59e0b',
    },
    error: {
      main: '#ef4444',
    },
    info: {
      main: '#3b82f6',
    },
    background: {
      default: '#f5f5f5',
      paper: '#ffffff',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontWeight: 700,
    },
    h2: {
      fontWeight: 700,
    },
    h3: {
      fontWeight: 700,
    },
    h4: {
      fontWeight: 700,
    },
    h5: {
      fontWeight: 600,
    },
    h6: {
      fontWeight: 600,
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          borderRadius: 8,
          fontWeight: 600,
          padding: '8px 16px',
        },
        contained: {
          boxShadow: 'none',
          '&:hover': {
            boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 12,
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 8,
          },
        },
      },
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <AuthProvider>
          {/* Toast Notifications */}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: {
                background: '#363636',
                color: '#fff',
              },
              success: {
                duration: 3000,
                iconTheme: {
                  primary: '#10b981',
                  secondary: '#fff',
                },
              },
              error: {
                duration: 4000,
                iconTheme: {
                  primary: '#ef4444',
                  secondary: '#fff',
                },
              },
            }}
          />

          <Suspense fallback={<Loading />}>
            <Routes>
              {/* ========================================
                  PUBLIC ROUTES (No authentication required)
                  ======================================== */}
              
              {/* Home Page */}
              <Route path="/" element={<Home />} />
              
              {/* Authentication Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* ========================================
                  SHARED PROTECTED ROUTES (All authenticated users)
                  ======================================== */}
              
              {/* Browse Requests - Accessible to both clients and providers */}
              <Route
                path="/requests"
                element={
                  <ProtectedRoute>
                    <RequestList />
                  </ProtectedRoute>
                }
              />
              
              {/* Request Details - View single request */}
              <Route
                path="/requests/:id"
                element={
                  <ProtectedRoute>
                    <RequestDetails />
                  </ProtectedRoute>
                }
              />

              {/* User Profile - Edit profile */}
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />

              {/* ========================================
                  CLIENT-ONLY ROUTES
                  ======================================== */}
              
              {/* Client Dashboard */}
              <Route
                path="/client/dashboard"
                element={
                  <ProtectedRoute requiredRole="CLIENT">
                    <ClientDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Create New Service Request */}
              <Route
                path="/requests/create"
                element={
                  <ProtectedRoute requiredRole="CLIENT">
                    <CreateRequest />
                  </ProtectedRoute>
                }
              />

              {/* Edit Request (can add this later) */}
              <Route
                path="/requests/:id/edit"
                element={
                  <ProtectedRoute requiredRole="CLIENT">
                    <CreateRequest />
                  </ProtectedRoute>
                }
              />

              {/* ========================================
                  PROVIDER-ONLY ROUTES
                  ======================================== */}
              
              {/* Provider Dashboard */}
              <Route
                path="/provider/dashboard"
                element={
                  <ProtectedRoute requiredRole="PROVIDER">
                    <ProviderDashboard />
                  </ProtectedRoute>
                }
              />

              {/* My Bids - View all bids placed by provider */}
              <Route
                path="/provider/my-bids"
                element={
                  <ProtectedRoute requiredRole="PROVIDER">
                    <ProviderDashboard />
                  </ProtectedRoute>
                }
              />

              {/* ========================================
                  ADMIN-ONLY ROUTES
                  ======================================== */}
              
              {/* Admin Dashboard with Analytics */}
              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute requiredRole="ADMIN">
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />

              {/* ========================================
                  UTILITY ROUTES
                  ======================================== */}
              
              {/* Generic Dashboard Redirect - redirects based on role */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardRedirect />
                  </ProtectedRoute>
                }
              />

              {/* Unauthorized Access */}
              <Route path="/unauthorized" element={<Unauthorized />} />

              {/* ========================================
                  404 NOT FOUND
                  ======================================== */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </AuthProvider>
      </Router>
    </ThemeProvider>
  );
}

// Helper component to redirect to appropriate dashboard based on role
const DashboardRedirect = () => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  switch (user.role) {
    case 'CLIENT':
      return <Navigate to="/client/dashboard" replace />;
    case 'PROVIDER':
      return <Navigate to="/provider/dashboard" replace />;
    case 'ADMIN':
      return <Navigate to="/admin/dashboard" replace />;
    default:
      return <Navigate to="/" replace />;
  }
};

// Unauthorized page component
const Unauthorized = () => {
  const navigate = useNavigate();

  return (
    <>
      <Navbar />
      <Container maxWidth="md">
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '80vh',
            textAlign: 'center'
          }}
        >
          <BlockIcon sx={{ fontSize: 120, color: 'error.main', mb: 3 }} />
          <Typography variant="h3" fontWeight="bold" gutterBottom>
            Access Denied
          </Typography>
          <Typography variant="h6" color="text.secondary" paragraph>
            You don't have permission to access this page.
          </Typography>
          <Button
            variant="contained"
            size="large"
            onClick={() => navigate(-1)}
            sx={{ mt: 2 }}
          >
            Go Back
          </Button>
        </Box>
      </Container>
    </>
  );
};

export default App;