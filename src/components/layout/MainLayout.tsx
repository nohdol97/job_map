import React from 'react';
import { Header } from '../navigation/Header';
import { Sidebar } from '../navigation/Sidebar';
import useStore from '@/store/useStore';

interface MainLayoutProps {
  children: React.ReactNode;
}

export const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const { isSidebarOpen } = useStore();

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="flex h-[calc(100vh-64px)] pt-16">
        <Sidebar />
        <main
          className={`
            flex-1 transition-all duration-300
            ${isSidebarOpen ? 'ml-80' : 'ml-0'}
          `}
        >
          {children}
        </main>
      </div>
    </div>
  );
};