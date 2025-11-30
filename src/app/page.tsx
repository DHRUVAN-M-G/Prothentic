
"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Shield, User, ScanLine, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Logo } from '@/components/logo';

function SplashScreen() {
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black animate-splash-bg-fade" style={{ animationFillMode: 'forwards', animationDelay: '2s' }}>
      <Logo className="h-32 w-32 text-accent animate-splash-logo-zoom" style={{ animationFillMode: 'forwards', animationDelay: '1.5s' }} />
    </div>
  );
}

export default function Home() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 2500); // Splash screen duration
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="relative flex flex-col min-h-screen w-full items-center justify-center p-4 overflow-hidden">
      {loading && <SplashScreen />}
      <div className={`transition-opacity duration-500 ${loading ? 'opacity-0' : 'opacity-100'}`} style={{width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
        <main className="relative z-10 flex flex-col items-center justify-center text-center space-y-8">
          <div className="flex flex-col items-center space-y-2">
            <Logo className="h-20 w-20 text-accent" />
            <h1 className="text-4xl font-bold tracking-tighter text-white font-headline">
              Prothentic
            </h1>
            <p className="text-neutral-300">You are trusted , verified</p>
          </div>

          <Card className="w-full max-w-sm shadow-lg bg-card/90 backdrop-blur-lg">
            <CardContent className="p-6 flex flex-col space-y-4">
              <Link href="/admin/login">
                <Button variant="outline" size="lg" className="w-full justify-between">
                  <div className="flex items-center gap-3">
                    <Shield className="h-5 w-5 text-muted-foreground" />
                    <span>Admin</span>
                  </div>
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
              <Link href="/user/login">
                <Button variant="outline" size="lg" className="w-full justify-between">
                  <div className="flex items-center gap-3">
                    <User className="h-5 w-5 text-muted-foreground" />
                    <span>User</span>
                  </div>
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
              <Link href="/scanner">
                <Button variant="outline" size="lg" className="w-full justify-between">
                  <div className="flex items-center gap-3">
                    <ScanLine className="h-5 w-5 text-muted-foreground" />
                    <span>Scan QR Code</span>
                  </div>
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}
