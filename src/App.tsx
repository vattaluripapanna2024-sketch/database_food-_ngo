import { Outlet } from 'react-router-dom';
import AppShell from './app/AppShell';

export default function App() {
  return (
    <AppShell>
      <Outlet />
    </AppShell>
  );
}

