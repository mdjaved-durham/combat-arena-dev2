import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from './utils';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { 
  Swords, 
  User, 
  Trophy, 
  Users, 
  Menu, 
  X, 
  LogOut,
  Home,
  Shield,
  LayoutDashboard,
  ChevronDown,
  ShoppingBag
  } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Toaster } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function Layout({ children, currentPageName }) {
  const [user, setUser] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const { data: totalUsers } = useQuery({
    queryKey: ['layout-total-users'],
    queryFn: () => base44.entities.User.list().then(res => res.length),
    enabled: user?.role === 'admin'
  });

  useEffect(() => {
    // Google Analytics
    const gaScript = document.createElement('script');
    gaScript.async = true;
    gaScript.src = 'https://www.googletagmanager.com/gtag/js?id=G-T6EG4XZ3VP';
    document.head.appendChild(gaScript);

    const gaConfig = document.createElement('script');
    gaConfig.innerHTML = `
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', 'G-T6EG4XZ3VP');
    `;
    document.head.appendChild(gaConfig);

    document.title = "Fight Club";
    const loadUser = async () => {
      try {
        const userData = await base44.auth.me();
        setUser(userData);
      } catch (e) {
        setUser(null);
      }
    };
    loadUser();
  }, []);

  const navItems = [
    { name: 'Home', page: 'Home', icon: Home },
    { name: 'Fighters', page: 'Fighters', icon: Users },
    { name: 'Challenges', page: 'Challenges', icon: Swords },
    { name: 'Competitions', page: 'Competitions', icon: Trophy },
    { name: 'Shop', page: 'Shop', icon: ShoppingBag },
    ];

  if (user?.role === 'admin') {
    navItems.push({ name: 'Admin', page: 'Admin', icon: Shield });
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <style>{`
        :root {
          --gold: #D4AF37;
          --gold-bright: #FFD700;
          --gold-dark: #B8960C;
        }
        .gold-gradient {
          background: linear-gradient(135deg, #D4AF37 0%, #FFD700 50%, #D4AF37 100%);
        }
        .text-gold {
          color: #D4AF37;
        }
        .border-gold {
          border-color: #D4AF37;
        }
        .bg-gold {
          background-color: #D4AF37;
        }
        .hover-gold:hover {
          color: #FFD700;
        }
        .btn-gold {
          background: linear-gradient(135deg, #D4AF37 0%, #FFD700 50%, #D4AF37 100%);
          color: black;
          font-weight: 600;
        }
        .btn-gold:hover {
          background: linear-gradient(135deg, #FFD700 0%, #D4AF37 50%, #FFD700 100%);
        }
        `}</style>
      
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-black/95 backdrop-blur-md border-b border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to={createPageUrl('Home')} className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-lg gold-gradient flex items-center justify-center">
                <Swords className="w-6 h-6 text-black" />
              </div>
              <span className="text-xl font-bold tracking-tight">
                <span className="text-gold">FIGHT</span>
                <span className="text-white">CLUB</span>
              </span>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-1">
              {navItems.map((item) => (
                <Link
                  key={item.page}
                  to={createPageUrl(item.page)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 ${
                    currentPageName === item.page
                      ? 'text-gold bg-zinc-900'
                      : 'text-zinc-400 hover:text-gold hover:bg-zinc-900/50'
                  }`}
                >
                  <item.icon className="w-4 h-4" />
                  {item.name}
                </Link>
              ))}
            </div>

            {/* User Actions */}
            <div className="hidden md:flex items-center gap-3">
              {user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="flex items-center gap-2 text-zinc-300 hover:text-white hover:bg-zinc-800">
                      <span className="text-sm font-medium">{user.full_name || user.email}</span>
                      <ChevronDown className="w-4 h-4 opacity-50" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56 bg-zinc-900 border-zinc-800 text-zinc-200" align="end">
                    <DropdownMenuLabel>My Account</DropdownMenuLabel>
                    <DropdownMenuSeparator className="bg-zinc-800" />
                    {user?.role === 'admin' && totalUsers !== undefined && (
                      <>
                        <DropdownMenuItem className="hover:bg-zinc-800 hover:text-white focus:bg-zinc-800 focus:text-white cursor-default">
                          <div className="flex items-center w-full text-gold">
                            <Users className="w-4 h-4 mr-2" />
                            Total Users: {totalUsers}
                          </div>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator className="bg-zinc-800" />
                      </>
                    )}
                    <DropdownMenuItem className="hover:bg-zinc-800 hover:text-white focus:bg-zinc-800 focus:text-white cursor-pointer">
                      <Link to={createPageUrl('Dashboard')} className="flex items-center w-full">
                        <LayoutDashboard className="w-4 h-4 mr-2" />
                        Dashboard
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem className="hover:bg-zinc-800 hover:text-white focus:bg-zinc-800 focus:text-white cursor-pointer">
                      <Link to={createPageUrl('Profile')} className="flex items-center w-full">
                        <User className="w-4 h-4 mr-2" />
                        Profile
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="bg-zinc-800" />
                    <DropdownMenuItem 
                      onClick={() => base44.auth.logout()}
                      className="hover:bg-zinc-800 hover:text-red-400 focus:bg-zinc-800 focus:text-red-400 cursor-pointer text-red-400"
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      Sign Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Button
                  onClick={() => base44.auth.redirectToLogin()}
                  className="btn-gold"
                >
                  Sign In
                </Button>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              className="md:hidden p-2"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6 text-gold" />
              ) : (
                <Menu className="w-6 h-6 text-gold" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-zinc-900 border-t border-zinc-800">
            <div className="px-4 py-3 space-y-1">
              {navItems.map((item) => (
                <Link
                  key={item.page}
                  to={createPageUrl(item.page)}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block px-4 py-3 rounded-lg text-sm font-medium transition-all flex items-center gap-3 ${
                    currentPageName === item.page
                      ? 'text-gold bg-zinc-800'
                      : 'text-zinc-400 hover:text-gold hover:bg-zinc-800/50'
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  {item.name}
                </Link>
              ))}
              {user ? (
                <button
                  onClick={() => base44.auth.logout()}
                  className="w-full text-left px-4 py-3 rounded-lg text-sm font-medium text-zinc-400 hover:text-gold hover:bg-zinc-800/50 flex items-center gap-3"
                >
                  <LogOut className="w-5 h-5" />
                  Sign Out
                </button>
              ) : (
                <button
                  onClick={() => base44.auth.redirectToLogin()}
                  className="w-full mt-2 py-3 rounded-lg btn-gold text-center"
                >
                  Sign In
                </button>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main className="pt-16">
        {children}
      </main>
      <Toaster theme="dark" position="top-center" />
    </div>
  );
}