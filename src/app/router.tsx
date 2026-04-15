import { createBrowserRouter } from 'react-router-dom';
import App from '../App';
import HomePage from '../pages/HomePage';
import DonorDashboard from '../pages/DonorDashboard';
import NgoDashboard from '../pages/NgoDashboard';
import VolunteerDashboard from '../pages/VolunteerDashboard';
import { StoreProvider } from '../lib/store';

export const router = createBrowserRouter([
  {
    path: '/',
    element: (
      <StoreProvider>
        <App />
      </StoreProvider>
    ),
    children: [
      { index: true, element: <HomePage /> },
      { path: 'donor', element: <DonorDashboard /> },
      { path: 'ngo', element: <NgoDashboard /> },
      { path: 'volunteer', element: <VolunteerDashboard /> },
    ],
  },
]);

