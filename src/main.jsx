import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Provider as ReduxProvider } from 'react-redux';
import { store } from './redux/store';
import { AuthProvider } from './context/AuthContext';
import { PlannerProvider } from './context/PlannerContext';
import { ThemeProvider } from './context/ThemeContext';
import App from './App';
import './index.css';

// Create a single TanStack React Query Client for server state
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 1000 * 60 * 3, // 3 minutes cache
      retry: 1,
    },
  },
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* UNIT VI: REDUX TOOLKIT PROVIDER */}
    <ReduxProvider store={store}>
      {/* UNIT V: REACT QUERY CLIENT PROVIDER FOR SERVER STATE */}
      <QueryClientProvider client={queryClient}>
        {/* UNIT VI: CLIENT-SIDE ROUTER */}
        <BrowserRouter>
          {/* UNIT VI: CONTEXT API PROVIDERS */}
          <ThemeProvider>
            <AuthProvider>
              <PlannerProvider>
                <App />
              </PlannerProvider>
            </AuthProvider>
          </ThemeProvider>
        </BrowserRouter>
      </QueryClientProvider>
    </ReduxProvider>
  </React.StrictMode>
);
