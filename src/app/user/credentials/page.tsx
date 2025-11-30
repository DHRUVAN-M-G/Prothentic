
'use client';

import { useEffect, useState, FC } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase';
import {
  ArrowLeft,
  BadgeCheck,
  Download,
  Eye,
} from 'lucide-react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

type Credential = {
  id: string;
  title: string;
  issuer: string;
  date: string;
  verified: boolean;
  imageUrl: string;
};

const mockCredentialsData: Credential[] = [
  {
    id: '1',
    title: 'AWS Certified Cloud Practitioner',
    issuer: 'Amazon Web Services',
    date: 'Issued May 2024',
    verified: true,
    imageUrl: 'https://picsum.photos/seed/aws-cert/800/600',
  },
  {
    id: '2',
    title: 'Google Data Analytics Professional Certificate',
    issuer: 'Coursera',
    date: 'Issued Apr 2024',
    verified: true,
    imageUrl: 'https://picsum.photos/seed/google-cert/800/600',
  },
  {
    id: '3',
    title: 'Certified SolidWorks Professional',
    issuer: 'Dassault Systèmes',
    date: 'Issued Jan 2024',
    verified: true,
    imageUrl: 'https://picsum.photos/seed/solidworks-pro/800/600',
  },
];

const ImageViewerDialog: FC<{
  imageUrl: string | null;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}> = ({ imageUrl, isOpen, onOpenChange }) => {
  if (!imageUrl) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] bg-transparent border-0 shadow-none flex items-center justify-center">
        <DialogHeader className="sr-only">
            <DialogTitle>Full Certificate Image</DialogTitle>
            <DialogDescription>A larger view of the uploaded certificate.</DialogDescription>
        </DialogHeader>
        <Image src={imageUrl} alt="Full Certificate" width={1200} height={800} className="w-full h-auto object-contain rounded-lg"/>
      </DialogContent>
    </Dialog>
  );
};

export default function MyCredentialsPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const [credentials, setCredentials] = useState<Credential[]>(mockCredentialsData);
  const [isImageViewerOpen, setIsImageViewerOpen] = useState(false);
  const [activeImageUrl, setActiveImageUrl] = useState<string | null>(null);


  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/user/login');
    }
  }, [user, isUserLoading, router]);
  
  const handleViewImage = (url: string) => {
    setActiveImageUrl(url);
    setIsImageViewerOpen(true);
  };
  
  const handleDownload = (imageUrl: string, title: string) => {
    // We can't directly download from a picsum URL with a specific name.
    // In a real scenario, you'd want to use a fetch request if the server supports it (CORS),
    // create a blob, and then create an object URL.
    // For this example with picsum, we'll just open the image in a new tab,
    // as direct downloading is restricted by cross-origin policies.
    // A more robust solution for direct download:
    fetch(imageUrl)
      .then(response => response.blob())
      .then(blob => {
        const link = document.createElement('a');
        const url = window.URL.createObjectURL(blob);
        link.href = url;
        const fileExtension = imageUrl.split('.').pop()?.split('?')[0] || 'jpg';
        const fileName = `${title.toLowerCase().replace(/\s+/g, '-')}.${fileExtension}`;
        link.setAttribute('download', fileName);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      })
      .catch(() => {
        // Fallback for when fetch fails (e.g. CORS)
        const link = document.createElement('a');
        link.href = imageUrl;
        const fileExtension = imageUrl.split('.').pop()?.split('?')[0] || 'jpg';
        const fileName = `${title.toLowerCase().replace(/\s+/g, '-')}.${fileExtension}`;
        link.setAttribute('download', fileName);
        // For cross-origin images, `download` attribute might not work as expected.
        // Opening in a new tab is a common fallback.
        link.setAttribute('target', '_blank');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      });
  };

  if (isUserLoading || !user) {
    return (
      <div className="flex min-h-screen w-full flex-col items-center p-4 md:p-8">
        <div className="w-full max-w-4xl">
          <Skeleton className="h-10 w-48 mb-8" />
          <div className="space-y-6">
            <Skeleton className="h-40 w-full rounded-lg" />
            <Skeleton className="h-40 w-full rounded-lg" />
            <Skeleton className="h-40 w-full rounded-lg" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
    <TooltipProvider>
      <div className="flex min-h-screen w-full flex-col items-center p-4 md:p-8">
        <div className="w-full max-w-4xl">
           <div className="mb-8 flex items-center justify-between">
            <div className="flex items-center gap-4 text-white">
                <Link href="/user/dashboard">
                    <Button variant="ghost" size="icon">
                        <ArrowLeft className="h-6 w-6" />
                    </Button>
                </Link>
                <h1 className="text-3xl font-bold">My Credentials</h1>
            </div>
          </div>

          <div className="space-y-6">
            {credentials.map((cred) => (
              <Card key={cred.id} className="bg-card/90 backdrop-blur-lg">
                <CardHeader className="grid grid-cols-[1fr_auto] items-start gap-4 space-y-0">
                  <div className="space-y-1">
                    <CardTitle className="text-xl flex items-center gap-2">
                      {cred.title}
                      {cred.verified && (
                        <Tooltip>
                          <TooltipTrigger>
                            <BadgeCheck className="h-6 w-6 text-yellow-500" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Verified Credential</p>
                          </TooltipContent>
                        </Tooltip>
                      )}
                    </CardTitle>
                    <CardDescription>
                      {cred.issuer} &middot; {cred.date}
                    </CardDescription>
                  </div>
                  <div className="flex space-x-1">
                     <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="ghost" size="icon" onClick={() => handleViewImage(cred.imageUrl)}>
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>View Certificate</p>
                      </TooltipContent>
                    </Tooltip>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="ghost" size="icon" onClick={() => handleDownload(cred.imageUrl, cred.title)}>
                          <Download className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Download</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </TooltipProvider>
    <ImageViewerDialog 
        imageUrl={activeImageUrl}
        isOpen={isImageViewerOpen}
        onOpenChange={setIsImageViewerOpen}
    />
    </>
  );
}
