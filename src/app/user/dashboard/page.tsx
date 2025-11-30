
'use client';

import React, { useEffect, useState, useRef, ComponentType, SVGProps } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
} from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { LogOut, ShieldCheck, Settings, Award, Star, Code, ScanLine, QrCode, Share2, Save, Gamepad2, Palette, Plus, Music, Feather, Mic, Clapperboard, BookOpen, Upload, Eye, X, Edit, Send } from 'lucide-react';
import { Logo } from '@/components/logo';
import { Skeleton } from '@/components/ui/skeleton';
import Link from 'next/link';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { ThemeToggle } from '@/components/theme-toggle';
import { Badge } from '@/components/ui/badge';
import QRCode from 'qrcode.react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { BackgroundThemeToggle } from '@/components/background-theme-toggle';
import Image from 'next/image';
import { collection, doc, setDoc, addDoc, serverTimestamp } from 'firebase/firestore';
import { badgeIcons } from '@/components/badge-icons';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { FirestorePermissionError } from '@/firebase/errors';
import { errorEmitter } from '@/firebase/error-emitter';


function ImageViewerDialog({ imageUrl, isOpen, onOpenChange, title }: { imageUrl: string | null; isOpen: boolean; onOpenChange: (open: boolean) => void; title: string }) {
  if (!imageUrl) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] bg-transparent border-0 shadow-none flex items-center justify-center">
        <DialogHeader className="sr-only">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>A larger view of the image.</DialogDescription>
        </DialogHeader>
        <Image src={imageUrl} alt={title} width={1000} height={1000} className="w-auto h-auto max-w-full max-h-[85vh] object-contain rounded-lg"/>
      </DialogContent>
    </Dialog>
  );
};


function QrCodeDialog({ isOpen, onOpenChange, profileUrl }: { isOpen: boolean, onOpenChange: (open: boolean) => void, profileUrl: string }) {
  const qrCodeRef = useRef<HTMLDivElement>(null);

  const handleSave = () => {
    if (qrCodeRef.current) {
      const canvas = qrCodeRef.current.querySelector('canvas');
      if (canvas) {
        const image = canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.href = image;
        link.download = 'prothentic-profile-qr.png';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'My Prothentic Profile',
          text: 'Check out my verified profile on Prothentic!',
          url: profileUrl,
        });
      } catch (error) {
        console.error('Error sharing:', error);
      }
    } else {
      // Fallback for browsers that don't support Web Share API
      navigator.clipboard.writeText(profileUrl);
      alert('Profile link copied to clipboard!');
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xs bg-card/95 backdrop-blur-lg">
        <DialogHeader>
          <DialogTitle>Your Profile QR Code</DialogTitle>
          <DialogDescription>
            Scan this code to view your public profile.
          </DialogDescription>
        </DialogHeader>
        <div className="flex items-center justify-center p-4" ref={qrCodeRef}>
          {profileUrl && (
            <div className="p-4 bg-white rounded-lg">
              <QRCode value={profileUrl} size={200} />
            </div>
          )}
        </div>
        <DialogFooter className="sm:justify-center gap-2">
            <Button onClick={handleSave} variant="secondary">
                <Save className="mr-2 h-4 w-4" />
                Save
            </Button>
            <Button onClick={handleShare}>
                <Share2 className="mr-2 h-4 w-4" />
                Share
            </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

interface BadgeData {
    id: string;
    name: string;
    icon: string;
    color: string;
    description?: string;
}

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
    badges?: BadgeData[];
    isNewUser?: boolean;
}


function AddWithInput({ onAdd, placeholder }: { onAdd: (value: string) => void, placeholder: string }) {
    const [inputValue, setInputValue] = useState('');
    const handleAdd = () => {
        if (inputValue.trim()) {
            onAdd(inputValue.trim());
            setInputValue('');
        }
    };

    return (
        <div className="flex gap-2 mt-2">
            <Input value={inputValue} onChange={(e) => setInputValue(e.target.value)} placeholder={placeholder} onKeyDown={(e) => e.key === 'Enter' && handleAdd()} />
            <Button onClick={handleAdd} variant="secondary" size="icon"><Plus className="h-4 w-4"/></Button>
        </div>
    );
}

function AddBadgeDialog({ isOpen, onOpenChange, onAdd, existingBadges }: { isOpen: boolean, onOpenChange: (open: boolean) => void, onAdd: (badgeName: string, description: string) => void, existingBadges: UserProfile['badges'] }) {
    const [badgeName, setBadgeName] = useState('');
    const [description, setDescription] = useState('');

    const handleAdd = () => {
        if (badgeName) {
            onAdd(badgeName, description);
            setBadgeName('');
            setDescription('');
            onOpenChange(false);
        }
    };

    const availableBadges = Object.keys(badgeIcons).filter(name => !existingBadges?.some(b => b.name === name));

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="bg-card/95 backdrop-blur-lg">
                <DialogHeader>
                    <DialogTitle>Add a New Badge</DialogTitle>
                    <DialogDescription>Select a badge and provide a short description.</DialogDescription>
                </DialogHeader>
                 <div className="space-y-4 py-4">
                     <Select onValueChange={setBadgeName} value={badgeName}>
                        <SelectTrigger>
                            <SelectValue placeholder="Select a badge..." />
                        </SelectTrigger>
                        <SelectContent>
                            {availableBadges.length > 0 ? (
                                availableBadges.map(name => (
                                    <SelectItem key={name} value={name}>
                                        <div className="flex items-center gap-2">
                                            {React.createElement(badgeIcons[name], {className: "h-5 w-5"})}
                                            <span>{name}</span>
                                        </div>
                                    </SelectItem>
                                ))
                            ) : (
                                <div className="p-2 text-sm text-muted-foreground">All available badges have been added.</div>
                            )}
                        </SelectContent>
                    </Select>
                     <Textarea 
                        value={description} 
                        onChange={(e) => setDescription(e.target.value)} 
                        placeholder="Add a one-line description..."
                        rows={2}
                    />
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button onClick={handleAdd} disabled={!badgeName}>
                        <Plus className="mr-2 h-4 w-4"/>
                        Add Badge
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}


function EditProfileDialog({ isOpen, onOpenChange, userProfile, onSave }: { isOpen: boolean, onOpenChange: (open: boolean) => void, userProfile: UserProfile, onSave: (updatedProfile: Partial<UserProfile>) => void }) {
    const [editableProfile, setEditableProfile] = useState<Partial<UserProfile>>(userProfile);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isSaving, setIsSaving] = useState(false);
    
    useEffect(() => {
      if (isOpen) {
        setEditableProfile(userProfile);
      }
    }, [userProfile, isOpen]);

    const handleInputChange = (field: keyof UserProfile, value: any) => {
        setEditableProfile(prev => ({ ...prev, [field]: value }));
    };
    
    const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
          const reader = new FileReader();
          reader.onloadend = () => {
            handleInputChange('photoURL', reader.result as string);
          };
          reader.readAsDataURL(file);
        }
    };
    
    const triggerFileUpload = () => {
        fileInputRef.current?.click();
    };

    const handleAddSkill = (skill: string) => {
        if (skill && !editableProfile.skills?.includes(skill)) {
            handleInputChange('skills', [...(editableProfile.skills || []), skill]);
        }
    };

    const handleRemoveSkill = (skillToRemove: string) => {
        handleInputChange('skills', editableProfile.skills?.filter(s => s !== skillToRemove));
    };

    const handleAddBadge = (badgeName: string, description: string) => {
        if (!badgeName) return;
        const iconKey = Object.keys(badgeIcons).find(key => key === badgeName) || 'Star';
        const newBadge: BadgeData = {
            id: Date.now().toString(),
            name: badgeName,
            icon: iconKey,
            color: 'text-gray-400', // default color
            description: description || ''
        };

        if (!editableProfile.badges?.some(b => b.name === badgeName)) {
            handleInputChange('badges', [...(editableProfile.badges || []), newBadge]);
        }
    };

    const handleRemoveBadge = (badgeId: string) => {
        handleInputChange('badges', editableProfile.badges?.filter(b => b.id !== badgeId));
    };
    
    const handleSaveChanges = () => {
        setIsSaving(true);
        const profileToSave: Partial<UserProfile> = { ...editableProfile };
        
        // This is a new user's first save.
        if (userProfile.isNewUser) {
           profileToSave.isNewUser = false;
        }

        onSave(profileToSave);
        setIsSaving(false);
        onOpenChange(false);
    };

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-2xl max-h-[90vh] bg-card/95 backdrop-blur-lg flex flex-col">
                <DialogHeader>
                    <DialogTitle>{userProfile.isNewUser ? 'Welcome! Complete Your Profile' : 'Edit Profile'}</DialogTitle>
                    <DialogDescription>{userProfile.isNewUser ? 'Upload a profile picture and customize your details.' : 'Make changes to your public profile.'}</DialogDescription>
                </DialogHeader>
                <ScrollArea className="h-full -mx-6 px-6">
                    <div className="space-y-6 py-4">
                        <div className="flex flex-col items-center gap-4">
                            <input
                              type="file"
                              ref={fileInputRef}
                              onChange={handleImageUpload}
                              className="hidden"
                              accept="image/png, image/jpeg"
                            />
                             <button className="relative group rounded-full cursor-pointer" onClick={triggerFileUpload}>
                                <Avatar className="h-24 w-24 border-4 border-accent">
                                    <AvatarImage src={editableProfile.photoURL || undefined} />
                                    <AvatarFallback className="text-3xl">{editableProfile.firstName?.charAt(0).toUpperCase()}</AvatarFallback>
                                </Avatar>
                                <div className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Upload className="h-8 w-8 text-white" />
                                </div>
                            </button>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                             <div className="space-y-2">
                                <Label htmlFor="firstName">First Name</Label>
                                <Input id="firstName" value={editableProfile.firstName || ''} onChange={(e) => handleInputChange('firstName', e.target.value)} />
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="lastName">Last Name</Label>
                                <Input id="lastName" value={editableProfile.lastName || ''} onChange={(e) => handleInputChange('lastName', e.target.value)} />
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="branch">Branch</Label>
                                <Input id="branch" value={editableProfile.branch || ''} onChange={(e) => handleInputChange('branch', e.target.value)} />
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="year">Year</Label>
                                <Input id="year" value={editableProfile.year || ''} onChange={(e) => handleInputChange('year', e.target.value)} />
                            </div>
                             <div className="space-y-2 col-span-2">
                                <Label htmlFor="usn">USN</Label>
                                <Input id="usn" value={editableProfile.usn || ''} onChange={(e) => handleInputChange('usn', e.target.value)} />
                            </div>
                        </div>
                         <div className="space-y-2">
                            <Label>Skills</Label>
                            <div className="flex flex-wrap gap-2">
                                {editableProfile.skills?.map((skill) => (
                                <Badge key={skill} variant="secondary" className="group pr-1.5 text-base">
                                    {skill}
                                    <button onClick={() => handleRemoveSkill(skill)} className="ml-1.5 opacity-50 hover:opacity-100 rounded-full hover:bg-destructive/20 p-0.5"><X className="h-3 w-3"/></button>
                                </Badge>
                                ))}
                            </div>
                            <AddWithInput onAdd={handleAddSkill} placeholder="Add a new skill..." />
                        </div>
                        <div className="space-y-2">
                            <Label>Badges</Label>
                             <div className="flex flex-wrap gap-4">
                                {editableProfile.badges?.map(badge => {
                                    const Icon = badgeIcons[badge.icon];
                                    return (
                                        <div key={badge.id} className="relative group text-center">
                                            <div className="flex flex-col items-center gap-1 text-sm text-muted-foreground">
                                                {Icon && <Icon className="h-8 w-8" />}
                                                <span className="w-20 truncate font-medium text-foreground">{badge.name}</span>
                                                 <p className='text-xs w-20 truncate'>{badge.description}</p>
                                            </div>
                                            <button onClick={() => handleRemoveBadge(badge.id)} className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-0.5 opacity-0 group-hover:opacity-100"><X className="h-3 w-3"/></button>
                                        </div>
                                    )
                                })}
                            </div>
                             <AddBadgeDialog 
                                isOpen={false} // This dialog is triggered from a separate button now if we want it
                                onOpenChange={()=>{}} // handle state
                                onAdd={handleAddBadge}
                                existingBadges={editableProfile.badges}
                            />
                        </div>
                    </div>
                </ScrollArea>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button onClick={handleSaveChanges} disabled={isSaving}>
                        {isSaving ? 'Saving...' : 'Save Changes'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

function SkillsEditor({ userProfile, onSave, onCancel, setProfile }: { userProfile: UserProfile; onSave: (updatedProfile: Partial<UserProfile>) => void; onCancel: () => void; setProfile: React.Dispatch<React.SetStateAction<UserProfile | null>> }) {
    const [isSaving, setIsSaving] = useState(false);

    const handleAddSkill = (skill: string) => {
        if (skill && !userProfile.skills?.includes(skill)) {
            setProfile(prev => prev ? ({ ...prev, skills: [...(prev.skills || []), skill] }) : null);
        }
    };

    const handleRemoveSkill = (skillToRemove: string) => {
        setProfile(prev => prev ? ({...prev, skills: prev.skills?.filter(s => s !== skillToRemove) }) : null);
    };

    const handleSaveChanges = () => {
        setIsSaving(true);
        onSave({ skills: userProfile.skills });
        setIsSaving(false);
        onCancel();
    };

    return (
        <div className="w-full text-left mt-4 space-y-2">
            <div className="flex flex-wrap gap-2">
                {userProfile.skills?.map((skill) => (
                    <Badge key={skill} variant="secondary" className="group pr-1.5 text-base">
                        {skill}
                        <button onClick={() => handleRemoveSkill(skill)} className="ml-1.5 opacity-50 hover:opacity-100 rounded-full hover:bg-destructive/20 p-0.5"><X className="h-3 w-3"/></button>
                    </Badge>
                ))}
            </div>
            <AddWithInput onAdd={handleAddSkill} placeholder="Add a new skill..." />
            <div className="flex justify-end pt-2 gap-2">
                 <Button onClick={onCancel} variant="ghost" size="sm">Cancel</Button>
                 <Button onClick={handleSaveChanges} disabled={isSaving} size="sm">
                    {isSaving ? 'Saving...' : <><Save className="mr-2 h-4 w-4"/> Save Skills</>}
                </Button>
            </div>
        </div>
    );
}

function BadgesEditor({ userProfile, onSave, onCancel }: { userProfile: UserProfile; onSave: (updatedProfile: Partial<UserProfile>) => void; onCancel: () => void; }) {
    const [currentBadges, setCurrentBadges] = useState(userProfile.badges || []);
    const [isSaving, setIsSaving] = useState(false);
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

    const handleAddBadge = (badgeName: string, description: string) => {
        const iconKey = Object.keys(badgeIcons).find(key => key === badgeName) || 'Star';
        const newBadge: BadgeData = {
            id: Date.now().toString(),
            name: badgeName,
            icon: iconKey,
            color: 'text-gray-400',
            description,
        };
        if (!currentBadges.some(b => b.name === badgeName)) {
            setCurrentBadges(prev => [...prev, newBadge]);
        }
    };

    const handleRemoveBadge = (badgeId: string) => {
        setCurrentBadges(prev => prev.filter(b => b.id !== badgeId));
    };

    const handleSaveChanges = () => {
        setIsSaving(true);
        onSave({ badges: currentBadges });
        setIsSaving(false);
        onCancel();
    };

    return (
        <>
            <div className="w-full text-left mt-4 space-y-4">
                <div className="flex flex-wrap gap-4">
                    {currentBadges.map(badge => {
                        const Icon = badgeIcons[badge.icon];
                        return (
                            <div key={badge.id} className="relative group text-center">
                                <div className="flex flex-col items-center gap-1 text-sm text-muted-foreground">
                                    {Icon && <Icon className="h-8 w-8" />}
                                    <span className="w-20 truncate font-medium text-foreground">{badge.name}</span>
                                    <p className='text-xs w-20 truncate'>{badge.description}</p>
                                </div>
                                <button onClick={() => handleRemoveBadge(badge.id)} className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-0.5 opacity-0 group-hover:opacity-100"><X className="h-3 w-3"/></button>
                            </div>
                        )
                    })}
                </div>
                <Button onClick={() => setIsAddDialogOpen(true)} variant="outline" size="sm">
                    <Plus className="mr-2 h-4 w-4"/> Add Badge
                </Button>
                <div className="flex justify-end pt-2 gap-2">
                    <Button onClick={onCancel} variant="ghost" size="sm">Cancel</Button>
                    <Button onClick={handleSaveChanges} disabled={isSaving} size="sm">
                        {isSaving ? 'Saving...' : <><Save className="mr-2 h-4 w-4"/> Save Badges</>}
                    </Button>
                </div>
            </div>
            <AddBadgeDialog 
                isOpen={isAddDialogOpen}
                onOpenChange={setIsAddDialogOpen}
                onAdd={handleAddBadge}
                existingBadges={currentBadges}
            />
        </>
    );
}

export default function UserDashboardPage() {
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const userDocRef = useMemoFirebase(() => {
    // Critical: Only create the ref if the user is authenticated.
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);

  const { data: userProfile, isLoading: isProfileLoading, setData: setUserProfile } = useDoc<UserProfile>(userDocRef);

  const [profileUrl, setProfileUrl] = useState('');
  const [isQrCodeOpen, setIsQrCodeOpen] = useState(false);
  const [isImageViewerOpen, setIsImageViewerOpen] = useState(false);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isEditingSkills, setIsEditingSkills] = useState(false);
  const [isEditingBadges, setIsEditingBadges] = useState(false);
  
  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/user/login');
    }
    if (typeof window !== 'undefined' && user) {
      setProfileUrl(`${window.location.origin}/user/profile/${user.uid}`);
    }
    if (!isUserLoading && !isProfileLoading && userProfile?.isNewUser) {
      setIsEditProfileOpen(true);
    }
  }, [user, isUserLoading, router, userProfile, isProfileLoading]);
  
  const handleLogout = () => {
    if (auth) {
      auth.signOut();
    }
    router.push('/');
  };

  const handleProfileSave = (updatedProfile: Partial<UserProfile>) => {
    if (!userDocRef || !userProfile) {
        toast({
            variant: "destructive",
            title: "Error",
            description: "Could not save profile. User reference not found.",
        });
        return;
    };
    
    // Optimistically update the UI
    const newProfileState = { ...userProfile, ...updatedProfile };
    setUserProfile(newProfileState);

    // Perform the write in the background
    setDoc(userDocRef, updatedProfile, { merge: true })
      .catch((serverError) => {
        // On error, revert the optimistic update and show an error
        setUserProfile(userProfile);
        const permissionError = new FirestorePermissionError({
          path: userDocRef.path,
          operation: 'update',
          requestResourceData: updatedProfile
        });
        errorEmitter.emit('permission-error', permissionError);
        toast({
          variant: "destructive",
          title: "Update Failed",
          description: "Your changes could not be saved.",
        });
      });

    toast({
        title: "Profile Updated",
        description: "Your changes have been saved successfully.",
    });

    if (isEditingSkills) setIsEditingSkills(false);
    if (isEditingBadges) setIsEditingBadges(false);
  };

  const handleSubmitToAdmin = () => {
    if (!firestore || !user || !userProfile) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "User not logged in or profile not loaded.",
      });
      return;
    }

    const request = {
      userId: user.uid,
      userName: `${userProfile.firstName} ${userProfile.lastName}`,
      userEmail: user.email,
      organizationId: "default_org", // Placeholder
      status: "pending",
      requestedAt: serverTimestamp(),
    };

    const requestsCollection = collection(firestore, 'organizationRequests');
    addDoc(requestsCollection, request)
      .then(() => {
        toast({
          title: "Request Submitted",
          description: "Your request to join the organization has been sent to the admin.",
        });
      })
      .catch((serverError) => {
        const permissionError = new FirestorePermissionError({
          path: requestsCollection.path,
          operation: 'create',
          requestResourceData: request,
        });
        errorEmitter.emit('permission-error', permissionError);
        toast({
          variant: "destructive",
          title: "Submission Failed",
          description: "There was a problem submitting your request. Please try again.",
        });
      });
  };
  
  if (isUserLoading || isProfileLoading) {
    return (
      <div className="flex min-h-screen w-full flex-col bg-transparent">
         <header className="sticky top-0 flex h-16 items-center gap-4 border-b bg-card/80 backdrop-blur-lg px-4 md:px-6 z-20">
            <Skeleton className="h-8 w-32" />
            <div className="flex w-full items-center gap-4 md:ml-auto md:gap-2 lg:gap-4">
                <div className="ml-auto flex-1 sm:flex-initial" />
                <Skeleton className="h-8 w-8 rounded-full" />
                <Skeleton className="h-8 w-8 rounded-full" />
            </div>
         </header>
        <main className="flex flex-1 items-center justify-center p-4">
          <div className="w-full max-w-2xl mx-auto">
            <Card className="bg-card/70 backdrop-blur-lg border-0 shadow-lg relative">
                <CardContent className="p-8 flex flex-col items-center text-center">
                   <Skeleton className="h-32 w-32 rounded-full mb-4" />
                   <Skeleton className="h-8 w-48 mb-2" />
                   <Skeleton className="h-4 w-56" />
                </CardContent>
            </Card>
          </div>
        </main>
      </div>
    );
  }

  if (!userProfile) {
     return (
       <div className="flex min-h-screen w-full items-center justify-center">
         <div className="text-center">
            <p className="text-lg">Could not load user profile.</p>
            <p className="text-muted-foreground text-sm">Please try logging out and back in.</p>
         </div>
       </div>
     )
  }
  
  const displayName = userProfile.firstName || user?.displayName?.split(' ')[0] || 'User';
  const displayLastName = userProfile.lastName || user?.displayName?.split(' ')[1] || '';
  const badges = userProfile.badges || [];
  const profileImage = userProfile.photoURL;


  return (
    <>
    <div className="flex min-h-screen w-full flex-col bg-transparent">
        <header className="sticky top-0 flex h-16 items-center gap-4 border-b bg-card/80 backdrop-blur-lg px-4 md:px-6 z-20">
          <nav className="hidden flex-col gap-6 text-lg font-medium md:flex md:flex-row md:items-center md:gap-5 md:text-sm lg:gap-6">
            <Link
              href="/"
              className="flex items-center gap-2 text-lg font-semibold md:text-base text-foreground"
            >
              <Logo className="h-8 w-8 text-accent" />
              <span className="sr-only">Prothentic</span>
            </Link>
            <Link
              href="/user/dashboard"
              className="text-foreground transition-colors hover:text-foreground/80"
            >
              Dashboard
            </Link>
            <Link
              href="/user/credentials"
              className="text-muted-foreground transition-colors hover:text-foreground/80"
            >
              Credentials
            </Link>
          </nav>
          <div className="flex w-full items-center gap-4 md:ml-auto md:gap-2 lg:gap-4">
            <div className="ml-auto flex-1 sm:flex-initial" />
            <BackgroundThemeToggle />
            <ThemeToggle />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={profileImage || undefined} />
                    <AvatarFallback>{displayName?.charAt(0).toUpperCase()}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{`${displayName} ${displayLastName}`}</p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {user?.email}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/scanner">
                    <ScanLine className="mr-2 h-4 w-4" />
                    <span>Scanner</span>
                  </Link>
                </DropdownMenuItem>
                 <DropdownMenuItem onSelect={() => setIsQrCodeOpen(true)}>
                  <QrCode className="mr-2 h-4 w-4" />
                  <span>Show QR Code</span>
                </DropdownMenuItem>
                 <DropdownMenuItem>
                  <Settings className="mr-2 h-4 w-4" />
                  <span>Settings</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Logout</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="flex flex-1 flex-col items-center justify-center gap-4 p-4 md:gap-8 md:p-8">
          <div className="w-full max-w-2xl mx-auto">
            <Card className="bg-card/70 backdrop-blur-lg border-0 shadow-lg relative">
                <CardContent className="p-8 flex flex-col items-center text-center">
                    
                    <button className="relative group rounded-full mb-4 cursor-pointer" onClick={() => setIsImageViewerOpen(true)}>
                      <Avatar className="h-32 w-32 border-4 border-accent shadow-md">
                          <AvatarImage src={profileImage || undefined} alt={displayName} />
                          <AvatarFallback className="text-4xl">{displayName?.charAt(0).toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <div className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <Eye className="h-8 w-8 text-white" />
                      </div>
                    </button>

                    <div className="flex items-center gap-2 mb-1">
                      <h1 className="text-3xl font-bold text-foreground">{`${displayName} ${displayLastName}`}</h1>
                      <ShieldCheck className="h-7 w-7 text-yellow-500" />
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setIsEditProfileOpen(true)}>
                          <Edit className="h-5 w-5" />
                          <span className="sr-only">Edit Profile</span>
                      </Button>
                    </div>

                    <div className="text-muted-foreground mb-6 flex flex-col items-center">
                      <span>{userProfile.branch || 'Computer Science'}</span>
                      <span>{userProfile.usn || '1AB22CS001'}</span>
                      <span>{userProfile.year || '3rd Year'}</span>
                    </div>

                    <div className="w-full text-left mb-8">
                        <div className="flex items-center justify-between gap-2 mb-3">
                            <h2 className="text-xl font-semibold flex items-center gap-2"><Code className="h-5 w-5 text-accent"/>About Me (Skills)</h2>
                             <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setIsEditingSkills(!isEditingSkills)}>
                                {isEditingSkills ? <X className="h-4 w-4"/> : <Edit className="h-4 w-4"/>}
                            </Button>
                        </div>
                        {isEditingSkills && userProfile ? (
                            <SkillsEditor 
                                userProfile={userProfile} 
                                onSave={handleProfileSave} 
                                onCancel={() => setIsEditingSkills(false)}
                                setProfile={setUserProfile as any}
                            />
                        ) : (
                             <div className="flex flex-wrap gap-2">
                                {userProfile.skills?.length > 0 ? (
                                    userProfile.skills.map((skill) => (
                                        <Badge key={skill} variant={"secondary"}>
                                        {skill}
                                        </Badge>
                                    ))
                                ) : (
                                    <p className="text-sm text-muted-foreground">No skills added yet.</p>
                                )}
                            </div>
                        )}
                    </div>

                    <div className="w-full text-left">
                        <div className="flex items-center justify-between gap-2 mb-3">
                           <h2 className="text-xl font-semibold flex items-center gap-2"><Award className="h-5 w-5 text-accent"/>Badges</h2>
                             <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setIsEditingBadges(!isEditingBadges)}>
                                {isEditingBadges ? <X className="h-4 w-4"/> : <Edit className="h-4 w-4"/>}
                            </Button>
                        </div>
                         {isEditingBadges && userProfile ? (
                            <BadgesEditor userProfile={userProfile} onSave={handleProfileSave} onCancel={() => setIsEditingBadges(false)} />
                         ) : (
                            <div className="flex flex-wrap gap-4">
                            {badges.length > 0 ? (
                                badges.map((badge) => {
                                    const Icon = badgeIcons[badge.icon];
                                    return (
                                    <div key={badge.id} className="group relative flex flex-col items-center gap-1 text-muted-foreground hover:text-foreground transition-colors">
                                        {Icon && <Icon className={cn("h-10 w-10", badge.color)}/>}
                                        <span className="text-xs font-medium">{badge.name}</span>
                                    </div>
                                    );
                                })
                            ) : (
                                <p className="text-sm text-muted-foreground">No badges earned yet.</p>
                            )}
                            </div>
                         )}
                    </div>
                </CardContent>
            </Card>
            <Card className="bg-card/70 backdrop-blur-lg border-0 shadow-lg relative mt-6">
                <CardContent className="p-6 flex flex-col items-center text-center">
                    <h2 className="text-xl font-semibold mb-3">Join an Organization</h2>
                    <p className="text-muted-foreground mb-4">Submit a request to have an administrator verify you for their institution.</p>
                    <Button onClick={handleSubmitToAdmin}>
                        <Send className="mr-2 h-4 w-4" />
                        Submit to Admin
                    </Button>
                </CardContent>
            </Card>
          </div>
        </main>
    </div>
    <QrCodeDialog isOpen={isQrCodeOpen} onOpenChange={setIsQrCodeOpen} profileUrl={profileUrl} />
    {userProfile && <EditProfileDialog isOpen={isEditProfileOpen} onOpenChange={setIsEditProfileOpen} userProfile={userProfile} onSave={handleProfileSave}/>}
    <ImageViewerDialog 
        imageUrl={profileImage || null}
        isOpen={isImageViewerOpen}
        onOpenChange={setIsImageViewerOpen}
        title="Profile Photo"
    />
    </>
  );
}
