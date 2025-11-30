
"use client";

import { useState, useMemo, FC, useEffect, useRef } from "react";
import Link from 'next/link';
import {
  Activity,
  BarChart,
  Bell,
  Building,
  ChevronDown,
  FileCheck,
  FileText,
  LogOut,
  MoreHorizontal,
  Search,
  Settings,
  ShieldCheck,
  Users,
  BookMarked,
  Check,
  X,
  BadgeCheck,
  Upload,
  Image as ImageIcon,
  Save,
  Eye,
  Trash2,
  UserPlus,
  CheckCircle,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TooltipProvider,
} from "@/components/ui/tooltip";
import { useAuth, useUser, useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/logo";
import { buttonVariants } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import Image from 'next/image';
import { ScrollArea } from "@/components/ui/scroll-area";
import { collection, doc, updateDoc } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { errorEmitter } from "@/firebase/error-emitter";
import { FirestorePermissionError } from "@/firebase/errors";


type Certification = {
  name: string;
  status: "pending" | "approved" | "rejected";
};

type Student = {
  name: string;
  email: string;
  year: string;
  branch: string;
  dateIssued: string;
  certifications?: Certification[];
  verified: boolean;
  certificateUrls?: string[];
};

const initialStudents: Student[] = [
  {
    name: "Aanya Sharma",
    email: "aanya.sharma@example.com",
    year: "3rd",
    branch: "Computer Science",
    dateIssued: "2024-05-23",
    certifications: [
      { name: "AWS Certified Cloud Practitioner", status: "pending" },
      { name: "Google Data Analytics", status: "pending" },
    ],
    verified: false,
    certificateUrls: [
        "https://picsum.photos/seed/aws-cert/600/400",
        "https://picsum.photos/seed/google-cert/600/400"
    ],
  },
  {
    name: "Vihaan Kumar",
    email: "vihaan.kumar@example.com",
    year: "4th",
    branch: "Mechanical Engineering",
    dateIssued: "2024-05-22",
    certifications: [
        { name: "Certified SolidWorks Professional", status: "approved" }
    ],
    verified: true,
    certificateUrls: ["https://picsum.photos/seed/solidworks-pro/600/400"],
  },
  {
    name: "Saanvi Singh",
    email: "saanvi.singh@example.com",
    year: "2nd",
    branch: "Electronics",
    dateIssued: "2024-05-21",
    certifications: [{ name: "CompTIA A+", status: "pending" }],
    verified: false,
    certificateUrls: ["https://picsum.photos/seed/comptia-a/600/400"],
  },
   {
    name: "Aarav Patel",
    email: "aarav.patel@example.com",
    year: "4th",
    branch: "Civil Engineering",
    dateIssued: "2024-05-20",
    verified: true,
    certifications: [{ name: "AutoCAD Certified User", status: "approved" }],
    certificateUrls: ["https://picsum.photos/seed/autocad-user/600/400"],
  },
  {
    name: "Diya Reddy",
    email: "diya.reddy@example.com",
    year: "1st",
    branch: "Information Technology",
    dateIssued: "2024-05-19",
    certifications: [{ name: "ITIL Foundation", status: "pending" }],
    verified: false,
    certificateUrls: ["https://picsum.photos/seed/itil-found/600/400"],
  },
  {
    name: "Rohan Joshi",
    email: "rohan.joshi@example.com",
    year: "3rd",
    branch: "Computer Science",
    dateIssued: "2024-05-18",
    certifications: [{ name: "Google IT Automation with Python", status: "approved" }],
    verified: true,
    certificateUrls: ["https://picsum.photos/seed/google-python/600/400"],
  },
  {
    name: "Anika Nair",
    email: "anika.nair@example.com",
    year: "2nd",
    branch: "Electrical Engineering",
    dateIssued: "2024-05-17",
    verified: true,
    certifications: [{ name: "Certified Electrical Technician", status: "approved" }],
    certificateUrls: ["https://picsum.photos/seed/elec-tech/600/400"],
  },
  {
    name: "Kabir Gupta",
    email: "kabir.gupta@example.com",
    year: "4th",
    branch: "Mechanical Engineering",
    dateIssued: "2024-05-16",
    certifications: [{ name: "Certified SolidWorks Associate", status: "pending" }],
    verified: false,
    certificateUrls: ["https://picsum.photos/seed/solidworks-assoc/600/400"],
  },
  {
    name: "Zara Desai",
    email: "zara.desai@example.com",
    year: "1st",
    branch: "Civil Engineering",
    dateIssued: "2024-05-15",
    verified: true,
    certifications: [{ name: "LEED Green Associate", status: "approved" }],
    certificateUrls: ["https://picsum.photos/seed/leed-green/600/400"],
  },
  {
    name: "Ishaan Mehta",
    email: "ishaan.mehta@example.com",
    year: "3rd",
    branch: "Information Technology",
    dateIssued: "2024-05-14",
    verified: true,
    certifications: [{ name: "Cisco Certified Network Associate (CCNA)", status: "approved" }],
    certificateUrls: ["https://picsum.photos/seed/ccna/600/400"],
  },
  {
    name: "Pari Iyer",
    email: "pari.iyer@example.com",
    year: "2nd",
    branch: "Computer Science",
    dateIssued: "2024-05-13",
    certifications: [{ name: "Python for Everybody Specialization", status: "pending" }],
    verified: false,
    certificateUrls: ["https://picsum.photos/seed/python-everybody/600/400"],
  },
  {
    name: "Arjun Rao",
    email: "arjun.rao@example.com",
    year: "4th",
    branch: "Electronics",
    dateIssued: "2024-05-12",
    certifications: [{ name: "IPC Certified Interconnect Designer", status: "approved" }],
    verified: true,
    certificateUrls: ["https://picsum.photos/seed/ipc-designer/600/400"],
  },
  {
    name: "Myra Malhotra",
    email: "myra.malhotra@example.com",
    year: "1st",
    branch: "Mechanical Engineering",
    dateIssued: "2024-05-11",
    verified: true,
    certifications: [{ name: "Autodesk Certified User in Fusion 360", status: "approved" }],
    certificateUrls: ["https://picsum.photos/seed/fusion-360/600/400"],
  },
  {
    name: "Advik Choudhary",
    email: "advik.choudhary@example.com",
    year: "3rd",
    branch: "Civil Engineering",
    dateIssued: "2024-04-30",
    verified: true,
    certifications: [{ name: "Certified Construction Manager (CCM)", status: "approved" }],
    certificateUrls: ["https://picsum.photos/seed/ccm-cert/600/400"],
  },
  {
    name: "Kiara Pillai",
    email: "kiara.pillai@example.com",
    year: "2nd",
    branch: "Information Technology",
    dateIssued: "2024-04-29",
    verified: true,
    certifications: [{ name: "CompTIA Security+", status: "approved" }],
    certificateUrls: ["https://picsum.photos/seed/security-plus/600/400"],
  },
  {
    name: "Sai Verma",
    email: "sai.verma@example.com",
    year: "4th",
    branch: "Computer Science",
    dateIssued: "2024-04-28",
    certifications: [{ name: "TensorFlow Developer Certificate", status: "pending" }],
    verified: false,
    certificateUrls: ["https://picsum.photos/seed/tensorflow-dev/600/400"],
  },
  {
    name: "Aadhya Shah",
    email: "aadhya.shah@example.com",
    year: "1st",
    branch: "Electrical Engineering",
    dateIssued: "2024-04-27",
    verified: true,
    certifications: [{ name: "Certified Automation Professional (CAP)", status: "approved" }],
    certificateUrls: ["https://picsum.photos/seed/cap-cert/600/400"],
  },
  {
    name: "Reyansh Agarwal",
    email: "reyansh.agarwal@example.com",
    year: "3rd",
    branch: "Mechanical Engineering",
    dateIssued: "2024-04-26",
    verified: true,
    certifications: [{ name: "Certified Quality Engineer (CQE)", status: "approved" }],
    certificateUrls: ["https://picsum.photos/seed/cqe-cert/600/400"],
  },
  {
    name: "Navya Bansal",
    email: "navya.bansal@example.com",
    year: "2nd",
    branch: "Civil Engineering",
    dateIssued: "2024-04-25",
    verified: true,
    certifications: [{ name: "Revit Structure Professional Certification", status: "approved" }],
    certificateUrls: ["https://picsum.photos/seed/revit-pro/600/400"],
  },
  {
    name: "Vivaan Iyer",
    email: "vivaan.iyer@example.com",
    year: "4th",
    branch: "Information Technology",
    dateIssued: "2024-04-24",
    verified: true,
    certifications: [{ name: "Certified Information Systems Auditor (CISA)", status: "approved" }],
    certificateUrls: ["https://picsum.photos/seed/cisa-cert/600/400"],
  },
  {
    name: "Anaya Khatri",
    email: "anaya.khatri@example.com",
    year: "1st",
    branch: "Computer Science",
    dateIssued: "2024-04-23",
    verified: true,
    certifications: [{ name: "Microsoft Certified: Azure Fundamentals", status: "approved" }],
    certificateUrls: ["https://picsum.photos/seed/azure-fun/600/400"],
  },
  {
    name: "Yash Menon",
    email: "yash.menon@example.com",
    year: "3rd",
    branch: "Electronics",
    dateIssued: "2024-04-22",
    verified: true,
    certifications: [{ name: "Certified Electronics Technician (CET)", status: "approved" }],
    certificateUrls: ["https://picsum.photos/seed/cet-cert/600/400"],
  },
  {
    name: "Avani Trivedi",
    email: "avani.trivedi@example.com",
    year: "2nd",
    branch: "Mechanical Engineering",
    dateIssued: "2024-04-21",
    verified: true,
    certifications: [{ name: "Six Sigma Green Belt", status: "approved" }],
    certificateUrls: ["https://picsum.photos/seed/six-sigma/600/400"],
  },
  {
    name: "Arush Yadav",
    email: "arush.yadav@example.com",
    year: "4th",
    branch: "Civil Engineering",
    dateIssued: "2024-04-20",
    verified: true,
    certifications: [{ name: "Project Management Professional (PMP)", status: "approved" }],
    certificateUrls: ["https://picsum.photos/seed/pmp-cert/600/400"],
  },
  {
    name: "Siya Jha",
    email: "siya.jha@example.com",
    year: "1st",
    branch: "Information Technology",
    dateIssued: "2024-04-19",
    verified: true,
    certifications: [{ name: "Oracle Certified Associate, Java Programmer", status: "approved" }],
    certificateUrls: ["https://picsum.photos/seed/java-cert/600/400"],
  },
];

type OrganizationRequest = {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  status: "pending" | "approved" | "rejected";
};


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


const StudentDialog: FC<{
  student: Student | null;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onUpdateStudent: (updatedStudent: Student) => void;
}> = ({ student, isOpen, onOpenChange, onUpdateStudent }) => {
  const [internalStudent, setInternalStudent] = useState<Student | null>(student);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const certsSectionRef = useRef<HTMLDivElement>(null);
  const [newlyUploadedFiles, setNewlyUploadedFiles] = useState<string[]>([]);
  const [isImageViewerOpen, setIsImageViewerOpen] = useState(false);
  const [activeImageUrl, setActiveImageUrl] = useState<string | null>(null);


  useEffect(() => {
    setInternalStudent(student);
    if (!isOpen) {
        setNewlyUploadedFiles([]);
    }
  }, [student, isOpen]);
  
  const handleViewImage = (url: string) => {
    if (!url.startsWith('data:application/pdf')) {
      setActiveImageUrl(url);
      setIsImageViewerOpen(true);
    }
  };

  const handleCertificationStatusChange = (certIndex: number, newStatus: "approved" | "rejected") => {
    if (!internalStudent || !internalStudent.certifications) return;

    const updatedCerts = [...internalStudent.certifications];
    updatedCerts[certIndex].status = newStatus;

    const allApproved = updatedCerts.every(c => c.status === 'approved');

    const updatedStudent: Student = {
      ...internalStudent,
      certifications: updatedCerts,
      verified: allApproved
    };

    setInternalStudent(updatedStudent);
    onUpdateStudent(updatedStudent);
  };
  
  const handleApproveAll = () => {
    if (!internalStudent || !internalStudent.certifications) return;

    const updatedCerts = internalStudent.certifications.map(cert => ({...cert, status: 'approved' as const}));
    
    const updatedStudent: Student = {
      ...internalStudent,
      certifications: updatedCerts,
      verified: true
    };
    
    setInternalStudent(updatedStudent);
    onUpdateStudent(updatedStudent);
  };


  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      const filePromises = Array.from(files).map(file => {
        return new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
      });
      
      Promise.all(filePromises).then(newFiles => {
        setNewlyUploadedFiles(prev => [...prev, ...newFiles]);
      });
    }
  };

  const triggerFileUpload = () => {
    fileInputRef.current?.click();
  };
  
  const handleScrollToCerts = () => {
    certsSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };


  const handleSaveCertificates = () => {
    if (internalStudent && newlyUploadedFiles.length > 0) {
      const updatedStudent: Student = {
        ...internalStudent,
        certificateUrls: [...(internalStudent.certificateUrls || []), ...newlyUploadedFiles]
      };
      setInternalStudent(updatedStudent);
      onUpdateStudent(updatedStudent);
      setNewlyUploadedFiles([]); // Reset after saving
    }
  };

  const removeNewUpload = (index: number) => {
    setNewlyUploadedFiles(files => files.filter((_, i) => i !== index));
  };
  
  if (!internalStudent) return null;

  const allCertificateUrls = [...(internalStudent.certificateUrls || []), ...newlyUploadedFiles];
  const hasCertificate = allCertificateUrls.length > 0;
  const hasCourses = internalStudent.certifications && internalStudent.certifications.length > 0;


  return (
    <>
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-2xl bg-card/95 backdrop-blur-lg flex flex-col max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>Student Information</DialogTitle>
            <DialogDescription>
              Details for the selected student.
            </DialogDescription>
          </DialogHeader>
          <div className="flex-1 min-h-0">
            <ScrollArea className="h-full -mx-6 px-6">
              <div className="grid gap-6 pb-6">
                <div className="flex items-start space-x-6">
                  <Avatar className="h-28 w-28 border">
                    <AvatarImage src={`https://picsum.photos/seed/${internalStudent.email}/120/120`} alt={internalStudent.name}/>
                    <AvatarFallback>{internalStudent.name.split(" ").map((n) => n[0]).join("")}</AvatarFallback>
                  </Avatar>
                  <div className="space-y-1.5 flex-1 pt-2">
                    <div className="flex items-center gap-2">
                      <h4 className="text-2xl font-semibold">{internalStudent.name}</h4>
                      {internalStudent.verified && <BadgeCheck className="h-6 w-6 text-yellow-500"/>}
                       <div className="ml-auto">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal className="h-5 w-5" />
                              <span className="sr-only">Student Actions</span>
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            {hasCertificate && allCertificateUrls[0] && (
                               <DropdownMenuItem onSelect={() => handleViewImage(allCertificateUrls[0])}>
                                  <Eye className="mr-2 h-4 w-4"/> View First Document
                               </DropdownMenuItem>
                            )}
                            <DropdownMenuItem onSelect={handleApproveAll}>
                                <CheckCircle className="mr-2 h-4 w-4 text-green-500"/> Approve All
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-red-500">
                               <Trash2 className="mr-2 h-4 w-4"/> Remove Student
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                       </div>
                    </div>
                    <p className="text-md text-muted-foreground">{internalStudent.email}</p>
                    <div className="flex gap-2 text-sm text-muted-foreground pt-1">
                      <span>{internalStudent.year} Year</span>
                      <span>&middot;</span>
                      <span>{internalStudent.branch}</span>
                    </div>
                  </div>
                </div>

                <div className="grid gap-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                    <span className="text-right text-muted-foreground col-span-1">Date Issued</span>
                    <span className="col-span-3 font-medium">{internalStudent.dateIssued}</span>
                  </div>
                </div>

                <div ref={certsSectionRef} className="space-y-4">
                    {(internalStudent.certifications && internalStudent.certifications.length > 0) && (
                      <div>
                        <h5 className="font-semibold flex items-center gap-2 mb-3">
                          <BookMarked className="h-5 w-5 text-muted-foreground"/>
                          Certifications & Courses
                        </h5>
                        <div className="space-y-3">
                          {internalStudent.certifications.map((cert, index) => (
                            <div key={index} className="flex justify-between items-center bg-secondary p-2 rounded-md">
                              <span className="text-sm font-medium">{cert.name}</span>
                              <div className="flex items-center gap-2">
                                {cert.status === 'pending' && (
                                  <>
                                    <Button variant="outline" size="icon" className="h-7 w-7 text-green-500 border-green-500 hover:bg-green-500 hover:text-white" onClick={() => handleCertificationStatusChange(index, 'approved')}>
                                      <Check className="h-4 w-4" />
                                    </Button>
                                    <Button variant="outline" size="icon" className="h-7 w-7 text-red-500 border-red-500 hover:bg-red-500 hover:text-white" onClick={() => handleCertificationStatusChange(index, 'rejected')}>
                                      <X className="h-4 w-4" />
                                    </Button>
                                  </>
                                )}
                                {cert.status === 'approved' && <Badge variant="default" className="bg-green-500">Approved</Badge>}
                                {cert.status === 'rejected' && <Badge variant="destructive">Rejected</Badge>}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {allCertificateUrls.length > 0 && (
                      <div className="space-y-2">
                        <h5 className="font-semibold text-muted-foreground">Uploaded Documents</h5>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                          {allCertificateUrls.map((url, index) => (
                            <div key={index} className="relative group aspect-w-16 aspect-h-9 border rounded-md bg-secondary overflow-hidden">
                              {url.startsWith('data:application/pdf') ? (
                                 <div className="flex flex-col items-center justify-center h-full text-center p-2">
                                   <FileText className="h-8 w-8 text-muted-foreground" />
                                   <span className="text-xs font-medium text-foreground mt-2 truncate">document.pdf</span>
                                 </div>
                              ) : (
                                <>
                                  <Image src={url} alt={`Certificate ${index + 1}`} layout="fill" className="object-cover"/>
                                   <div 
                                    className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                                    onClick={() => handleViewImage(url)}
                                   >
                                     <Eye className="h-6 w-6 text-white"/>
                                   </div>
                                </>
                              )}
                              {newlyUploadedFiles.includes(url) && (
                                <Button size="icon" variant="destructive" className="absolute top-1 right-1 h-6 w-6 z-10" onClick={() => removeNewUpload(newlyUploadedFiles.indexOf(url))}>
                                    <X className="h-4 w-4" />
                                </Button>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                </div>

              </div>
            </ScrollArea>
          </div>
          <DialogFooter className="pt-4 sm:justify-between border-t flex-shrink-0">
            <Button variant="secondary" onClick={() => onOpenChange(false)}>Close</Button>
            <div className="flex items-center gap-2">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                className="hidden"
                accept=".pdf,.jpg,.jpeg,.png"
                multiple
              />
              <Button variant="outline" onClick={triggerFileUpload}>
                <Upload className="mr-2 h-4 w-4" />
                Upload Documents
              </Button>
              {newlyUploadedFiles.length > 0 && (
                <Button onClick={handleSaveCertificates}>
                  <Save className="mr-2 h-4 w-4" />
                  Save
                </Button>
              )}
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <ImageViewerDialog 
        imageUrl={activeImageUrl}
        isOpen={isImageViewerOpen}
        onOpenChange={setIsImageViewerOpen}
      />
    </>
  );
}


export default function AdminDashboardPage() {
  const auth = useAuth();
  const { user } = useUser();
  const router = useRouter();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [students, setStudents] = useState<Student[]>(initialStudents);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const requestsCollectionRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'organizationRequests');
  }, [firestore]);

  const { data: organizationRequests } = useCollection<OrganizationRequest>(requestsCollectionRef);

  const handleLogout = () => {
    if (auth) {
      auth.signOut();
    }
    router.push("/admin/login");
  };

  const handleOpenDialog = (student: Student) => {
    setSelectedStudent(student);
    setIsDialogOpen(true);
  };
  
  const handleUpdateStudent = (updatedStudent: Student) => {
    setStudents(currentStudents => currentStudents.map(s => s.email === updatedStudent.email ? updatedStudent : s));
  };
  
  const handleRequestStatusChange = (requestId: string, newStatus: "approved" | "rejected") => {
    if (!firestore) return;
    const requestDocRef = doc(firestore, 'organizationRequests', requestId);
    
    const updatePayload = { status: newStatus };

    updateDoc(requestDocRef, updatePayload)
      .then(() => {
        toast({
          title: `Request ${newStatus}`,
          description: `The user's request has been ${newStatus}.`,
        });
      })
      .catch((serverError) => {
        const permissionError = new FirestorePermissionError({
            path: requestDocRef.path,
            operation: 'update',
            requestResourceData: updatePayload,
        });
        errorEmitter.emit('permission-error', permissionError);
        toast({
          variant: "destructive",
          title: "Update Failed",
          description: "Could not update the request status.",
        });
      });
  };

  const filteredStudents = useMemo(() => {
    if (!searchQuery) {
      return students;
    }
    return students.filter((student) =>
      student.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery, students]);

  return (
    <TooltipProvider>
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
              href="/admin/dashboard"
              className="text-foreground transition-colors hover:text-foreground/80"
            >
              Dashboard
            </Link>
          </nav>
          <div className="flex w-full items-center gap-4 md:ml-auto md:gap-2 lg:gap-4">
            <form className="ml-auto flex-1 sm:flex-initial">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search student..."
                  className="pl-8 sm:w-[300px] md:w-[200px] lg:w-[300px] bg-background"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </form>
             <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                  <Bell />
                   <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-red-100 transform translate-x-1/2 -translate-y-1/2 bg-red-600 rounded-full">3</span>
                  <span className="sr-only">Notifications</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80">
                <DropdownMenuLabel>Notifications</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="flex items-start gap-3">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src="https://picsum.photos/seed/aanya.sharma@example.com/40/40" />
                    <AvatarFallback>AS</AvatarFallback>
                  </Avatar>
                  <div className="text-sm">
                    <p className="font-medium">Aanya Sharma</p>
                    <p className="text-muted-foreground">Submitted a new certificate for verification.</p>
                  </div>
                </DropdownMenuItem>
                 <DropdownMenuSeparator />
                 <DropdownMenuItem className="flex items-start gap-3">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src="https://picsum.photos/seed/saanvi.singh@example.com/40/40" />
                    <AvatarFallback>SS</AvatarFallback>
                  </Avatar>
                  <div className="text-sm">
                    <p className="font-medium">Saanvi Singh</p>
                    <p className="text-muted-foreground">Requested verification for CompTIA A+.</p>
                  </div>
                </DropdownMenuItem>
                 <DropdownMenuSeparator />
                 <DropdownMenuItem className="flex items-start gap-3">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src="https://picsum.photos/seed/kabir.gupta@example.com/40/40" />
                    <AvatarFallback>KG</AvatarFallback>
                  </Avatar>
                  <div className="text-sm">
                    <p className="font-medium">Kabir Gupta</p>
                    <p className="text-muted-foreground">Uploaded SolidWorks Associate certificate.</p>
                  </div>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <ThemeToggle />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src="https://picsum.photos/seed/admin/100/100" />
                    <AvatarFallback>{user?.email?.charAt(0).toUpperCase()}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">Admin</p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {user?.email}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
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
        <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card className="bg-card/90 backdrop-blur-lg">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Registered Students
                </CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">10,482</div>
                <p className="text-xs text-muted-foreground">
                  +12% from last month
                </p>
              </CardContent>
            </Card>
            <Card className="bg-card/90 backdrop-blur-lg lg:col-span-1">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Pending Verifications
                </CardTitle>
                <ShieldCheck className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">+573</div>
                <p className="text-xs text-muted-foreground">
                  +201 since last hour
                </p>
              </CardContent>
            </Card>
            <Card className="bg-card/90 backdrop-blur-lg">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Issued Credentials
                </CardTitle>
                <FileCheck className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">25,120</div>
                <p className="text-xs text-muted-foreground">
                  +8% from last month
                </p>
              </CardContent>
            </Card>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <Card className="bg-card/90 backdrop-blur-lg">
              <CardHeader>
                <CardTitle>Recent Credential Issuances</CardTitle>
                <CardDescription>
                  A log of the most recently issued credentials.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student</TableHead>
                      <TableHead>Year</TableHead>
                      <TableHead>Branch</TableHead>
                      <TableHead>Date Issued</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredStudents.map((student) => (
                      <TableRow key={student.email}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="h-8 w-8">
                              <AvatarImage
                                src={`https://picsum.photos/seed/${student.email}/40/40`}
                                alt={student.name}
                              />
                              <AvatarFallback>
                                {student.name
                                  .split(" ")
                                  .map((n) => n[0])
                                  .join("")}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex items-center gap-2">
                              <span className="font-medium">{student.name}</span>
                              {student.verified && <BadgeCheck className="h-5 w-5 text-yellow-500" />}
                            </div>
                            <div className="text-sm text-muted-foreground -ml-2">
                              {student.email}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>{student.year}</TableCell>
                        <TableCell>{student.branch}</TableCell>
                        <TableCell>{student.dateIssued}</TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0">
                                <span className="sr-only">Open menu</span>
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onSelect={() => handleOpenDialog(student)}>
                                <Eye className="mr-2 h-4 w-4"/>
                                Open
                              </DropdownMenuItem>
                              <DropdownMenuItem>Approve</DropdownMenuItem>
                              <DropdownMenuItem className="text-destructive">Remove</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            <Card className="bg-card/90 backdrop-blur-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserPlus className="h-5 w-5" />
                  Organization Requests
                </CardTitle>
                <CardDescription>
                  Review and approve user requests to join.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {organizationRequests && organizationRequests.length > 0 ? (
                      organizationRequests.map((request) => (
                        <TableRow key={request.id}>
                          <TableCell>
                            <div className="font-medium">{request.userName}</div>
                            <div className="text-sm text-muted-foreground">{request.userEmail}</div>
                          </TableCell>
                          <TableCell>
                            <Badge 
                              variant={
                                request.status === 'pending' ? 'outline' : 
                                request.status === 'approved' ? 'default' : 
                                'destructive'
                              }
                              className={request.status === 'approved' ? 'bg-green-500' : ''}
                            >
                              {request.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            {request.status === 'pending' ? (
                               <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" className="h-8 w-8 p-0">
                                    <span className="sr-only">Open menu</span>
                                    <MoreHorizontal className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem onClick={() => handleRequestStatusChange(request.id, 'approved')}>
                                    <Check className="mr-2 h-4 w-4 text-green-500"/>
                                    Approve
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleRequestStatusChange(request.id, 'rejected')}>
                                    <X className="mr-2 h-4 w-4 text-red-500"/>
                                    Reject
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            ) : (
                              <span>-</span>
                            )}
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={3} className="text-center text-muted-foreground">
                          No pending requests.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

          </div>
        </main>
        <StudentDialog 
          student={selectedStudent} 
          isOpen={isDialogOpen}
          onOpenChange={setIsDialogOpen}
          onUpdateStudent={handleUpdateStudent}
        />
      </div>
    </TooltipProvider>
  );
}

    

    