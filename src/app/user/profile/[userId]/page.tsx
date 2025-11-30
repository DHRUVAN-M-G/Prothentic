
'use client';

import { useEffect, useMemo, SVGProps, ComponentType } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useDoc, useFirestore } from '@/firebase';
import { doc } from 'firebase/firestore';
import {
  Card,
  CardContent,
} from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ShieldCheck, Award, Star, Code, ArrowLeft, Gamepad2, Palette, Mic, Music, Feather, Clapperboard, BookOpen } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { badgeIcons } from '@/components/badge-icons';

interface UserProfile {
  id: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  photoURL?: string;
  branch?: string;
  usn?: string;
  year?: string;
  skills?: string[];
  badges?: { id: string; name: string; icon: string; color: string; }[];
}

function ProfileLoadingSkeleton() {
    return (
        <div className="flex min-h-screen w-full flex-col items-center justify-center p-4">
            <div className="w-full max-w-2xl mx-auto">
                <Card className="bg-card/80 backdrop-blur-lg border-0 shadow-lg">
                    <CardContent className="p-8 flex flex-col items-center text-center">
                        <Skeleton className="h-32 w-32 rounded-full mb-4" />
                        <Skeleton className="h-8 w-48 mb-2" />
                        <Skeleton className="h-4 w-56 mb-6" />
                        <div className="w-full text-left mb-8">
                            <Skeleton className="h-6 w-32 mb-3" />
                            <div className="flex flex-wrap gap-2">
                                <Skeleton className="h-6 w-20" />
                                <Skeleton className="h-6 w-24" />
                                <Skeleton className="h-6 w-28" />
                            </div>
                        </div>
                         <div className="w-full text-left">
                            <Skeleton className="h-6 w-24 mb-3" />
                             <div className="flex flex-wrap gap-4">
                                <Skeleton className="h-12 w-12" />
                                <Skeleton className="h-12 w-12" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

export default function UserProfilePage() {
  const { userId } = useParams();
  const firestore = useFirestore();

  const userDocRef = useMemo(() => {
    if (!userId) return null;
    return doc(firestore, 'users', Array.isArray(userId) ? userId[0] : userId);
  }, [firestore, userId]);
  
  const { data: user, isLoading, error } = useDoc<UserProfile>(userDocRef);

  if (isLoading) {
    return <ProfileLoadingSkeleton />;
  }

  if (error) {
    return (
        <div className="flex min-h-screen w-full flex-col items-center justify-center p-4 text-center">
            <h2 className="text-2xl font-bold text-destructive">Error</h2>
            <p className="text-muted-foreground">Could not load user profile.</p>
            <p className="text-xs text-muted-foreground mt-2">{error.message}</p>
        </div>
    );
  }

  if (!user) {
    return (
        <div className="flex min-h-screen w-full flex-col items-center justify-center p-4 text-center">
            <h2 className="text-2xl font-bold">User Not Found</h2>
            <p className="text-muted-foreground">The requested user profile does not exist.</p>
        </div>
    );
  }

  const displayName = user.firstName || 'User';

  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center p-4">
       <Link href="/" passHref>
        <Button variant="ghost" className="absolute top-4 left-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Home
        </Button>
      </Link>
      <div className="w-full max-w-2xl mx-auto">
        <Card className="bg-card/80 backdrop-blur-lg border-0 shadow-lg">
            <CardContent className="p-8 flex flex-col items-center text-center">
                <Avatar className="h-32 w-32 mb-4 border-4 border-accent shadow-md">
                    <AvatarImage src={user.photoURL || `https://picsum.photos/seed/${user.id}/128/128`} alt={displayName} />
                    <AvatarFallback className="text-4xl">{displayName?.charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>
                
                <div className="flex items-center gap-2 mb-1">
                    <h1 className="text-3xl font-bold text-foreground">{displayName}</h1>
                    <ShieldCheck className="h-7 w-7 text-yellow-500" />
                </div>

                <div className="text-muted-foreground mb-6 flex flex-col items-center">
                    <span>{user.branch || 'Computer Science'}</span>
                    <span>{user.usn || '1AB22CS001'}</span>
                    <span>{user.year || '3rd Year'}</span>
                </div>

                <div className="w-full text-left mb-8">
                    <h2 className="text-xl font-semibold mb-3 flex items-center gap-2"><Code className="h-5 w-5 text-accent"/>About Me (Skills)</h2>
                    <div className="flex flex-wrap gap-2">
                        {(user.skills || []).map(skill => (
                            <Badge key={skill} variant="secondary">{skill}</Badge>
                        ))}
                    </div>
                </div>

                <div className="w-full text-left">
                    <h2 className="text-xl font-semibold mb-3 flex items-center gap-2"><Award className="h-5 w-5 text-accent"/>Badges</h2>
                     <div className="flex flex-wrap gap-4">
                        {(user.badges || []).map(badge => {
                            const Icon = badgeIcons[badge.icon];
                            return (
                                <div key={badge.id} className="flex flex-col items-center gap-1 text-muted-foreground">
                                    {Icon && <Icon className={cn("h-10 w-10", badge.color)}/>}
                                    <span className="text-xs font-medium">{badge.name}</span>
                                </div>
                            )
                        })}
                    </div>
                </div>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
