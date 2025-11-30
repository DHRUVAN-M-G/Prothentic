
'use client';

import { useMemo, useEffect } from 'react';
import { useDoc, useFirestore } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { ShieldCheck, AlertCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";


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
        <div className="flex flex-col items-center text-center p-4">
            <Skeleton className="h-24 w-24 rounded-full mb-4" />
            <Skeleton className="h-7 w-40 mb-2" />
            <Skeleton className="h-4 w-32 mb-1" />
            <Skeleton className="h-4 w-24" />
        </div>
    );
}

export function UserProfileDialog({ userId, isOpen, onOpenChange }: { userId: string | null; isOpen: boolean; onOpenChange: (open: boolean) => void; }) {
  const firestore = useFirestore();

  const userDocRef = useMemo(() => {
    if (!firestore || !userId) return null;
    return doc(firestore, 'users', userId);
  }, [firestore, userId]);
  
  const { data: user, isLoading, error } = useDoc<UserProfile>(userDocRef);
  
  useEffect(() => {
    // If the dialog is closed, we don't need to do anything with the data.
    // If the dialog is open and there's an error or the user is not found, keep it open for the user to see.
    // If it's loading, keep it open.
    // If data successfully arrives, it will just render.
    // The parent now controls resuming scanning.
  }, [isOpen, error, user, isLoading, onOpenChange]);
  
  const displayName = user?.firstName || 'User';

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm bg-card/95 backdrop-blur-lg">
        <DialogHeader className="text-center">
          <DialogTitle>Scanned Profile</DialogTitle>
          <DialogDescription>
            This is the verified information for the scanned user.
          </DialogDescription>
        </DialogHeader>

        {isLoading && <ProfileLoadingSkeleton />}

        {error && (
            <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>
                    Could not load user profile. The QR code may be invalid or the user does not exist.
                </AlertDescription>
            </Alert>
        )}
        
        {!isLoading && !error && !user && isOpen && (
             <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>User Not Found</AlertTitle>
                <AlertDescription>
                    The user associated with this QR code could not be found.
                </AlertDescription>
            </Alert>
        )}

        {user && (
          <div className="flex flex-col items-center text-center gap-4 py-4">
            <Avatar className="h-24 w-24 border-4 border-accent shadow-md">
              <AvatarImage src={user.photoURL || `https://picsum.photos/seed/${user.id}/128/128`} alt={displayName} />
              <AvatarFallback className="text-3xl">{displayName?.charAt(0).toUpperCase()}</AvatarFallback>
            </Avatar>

            <div className="flex flex-col items-center gap-1">
                <div className="flex items-center gap-2">
                    <h2 className="text-2xl font-bold text-foreground">{displayName}</h2>
                    <ShieldCheck className="h-6 w-6 text-yellow-500" />
                </div>

                <div className="text-muted-foreground text-sm flex flex-col items-center">
                    <span>{user.branch || 'N/A'}</span>
                    <span>{user.usn || 'N/A'}</span>
                </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
