
"use client";

import Link from "next/link";
import {
  Bell,
  ChevronDown,
  FileCheck,
  Fingerprint,
  KeyRound,
  LogOut,
  Network,
  RefreshCcw,
  Search,
  Settings,
  ShieldCheck,
  UserCog,
  Users,
  FileClock,
  Eye,
  FilePenLine,
  UserCheck,
  UserX,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import { useAuth, useUser } from "@/firebase";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/logo";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { ThemeToggle } from "@/components/theme-toggle";

export default function OrganizationControlsPage() {
  const auth = useAuth();
  const { user } = useUser();
  const router = useRouter();

  const handleLogout = () => {
    if (auth) {
      auth.signOut();
    }
    router.push("/admin/login");
  };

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
            <a
              href="/admin/dashboard"
              className="text-foreground transition-colors hover:text-foreground/80"
            >
              Dashboard
            </a>
          </nav>
          <div className="flex w-full items-center gap-4 md:ml-auto md:gap-2 lg:gap-4">
            <form className="ml-auto flex-1 sm:flex-initial">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search..."
                  className="pl-8 sm:w-[300px] md:w-[200px] lg:w-[300px] bg-background text-foreground"
                />
              </div>
            </form>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-foreground"
                >
                  <Bell />
                  <span className="sr-only">Notifications</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>Notifications</TooltipContent>
            </Tooltip>
            <ThemeToggle />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="relative h-8 w-8 rounded-full"
                >
                  <Avatar className="h-8 w-8">
                    <AvatarImage src="https://picsum.photos/seed/admin/100/100" />
                    <AvatarFallback>
                      {user?.email?.charAt(0).toUpperCase()}
                    </AvatarFallback>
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

        <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8 text-foreground">
          <h1 className="text-3xl font-semibold">Organization Controls</h1>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <Card className="bg-card/90 backdrop-blur-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserCheck className="h-5 w-5" />
                  Institution Verification
                </CardTitle>
                <CardDescription>
                  Approve or reject new institution onboarding requests.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Institution</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell>Greenwood University</TableCell>
                      <TableCell>
                        <Badge variant="outline">Pending</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm"><Eye className="mr-2 h-4 w-4" /> Review</Button>
                      </TableCell>
                    </TableRow>
                     <TableRow>
                      <TableCell>Oceanic Institute</TableCell>
                      <TableCell>
                        <Badge variant="outline">Pending</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm"><Eye className="mr-2 h-4 w-4" /> Review</Button>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            <Card className="bg-card/90 backdrop-blur-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FilePenLine className="h-5 w-5" />
                  Manage Institution Profiles
                </CardTitle>
                <CardDescription>
                  Edit institution details and update verification status.
                </CardDescription>
              </CardHeader>
              <CardContent>
                 <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Institution</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell>North Star Academy</TableCell>
                      <TableCell>
                         <Select defaultValue="active">
                          <SelectTrigger className="w-[120px]">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="active">Active</SelectItem>
                            <SelectItem value="suspended">Suspended</SelectItem>
                            <SelectItem value="review">Under Review</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="outline" size="sm">Edit</Button>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
            
            <Card className="bg-card/90 backdrop-blur-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserCog className="h-5 w-5" />
                  Role & Access Management
                </CardTitle>
                <CardDescription>
                  Assign roles and set permission levels.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full">Manage Roles</Button>
              </CardContent>
            </Card>

            <Card className="bg-card/90 backdrop-blur-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileCheck className="h-5 w-5" />
                  Credential Issuance Controls
                </CardTitle>
                <CardDescription>
                  Define rules for credential formats and approvals.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full" variant="outline">Configure Workflows</Button>
              </CardContent>
            </Card>

            <Card className="bg-card/90 backdrop-blur-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <RefreshCcw className="h-5 w-5" />
                  Credential Revocation / Reissue
                </CardTitle>
                <CardDescription>
                  Revoke or reissue credentials with a tamper-proof log.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Input placeholder="Search Credential ID..."/>
              </CardContent>
            </Card>
            
             <Card className="bg-card/90 backdrop-blur-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileClock className="h-5 w-5" />
                  Activity Monitoring
                </CardTitle>
                <CardDescription>
                  Track all actions performed by institution users.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full">View Activity Logs</Button>              </CardContent>
            </Card>

            <Card className="bg-card/90 backdrop-blur-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Fingerprint className="h-5 w-5" />
                  Blockchain Sync & Status
                </CardTitle>
                <CardDescription>
                  Check the status of on-chain credential hashes.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex items-center justify-between">
                <p>Last Sync: 2 mins ago</p>
                <Button variant="ghost" size="icon"><RefreshCcw className="h-5 w-5"/></Button>
              </CardContent>
            </Card>

            <Card className="bg-card/90 backdrop-blur-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5" />
                  Security Controls
                </CardTitle>
                <CardDescription>
                  Manage 2FA, session timeouts, and password policies.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label htmlFor="2fa-switch">Enforce 2FA</Label>
                  <Switch id="2fa-switch" />
                </div>
                <Button variant="outline" className="w-full">Password Policies</Button>
              </CardContent>
            </Card>

            <Card className="bg-card/90 backdrop-blur-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Network className="h-5 w-5" />
                  API & Integration Settings
                </CardTitle>
                <CardDescription>
                  Generate and manage API keys for LMS/ERP integration.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full">Manage API Keys</Button>
              </CardContent>
            </Card>

            <Card className="bg-card/90 backdrop-blur-lg lg:col-span-3">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="h-5 w-5" />
                  Notifications & Alerts
                </CardTitle>
                <CardDescription>
                  Configure alerts for new credential requests and more.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                 <div className="flex items-center justify-between">
                  <Label htmlFor="req-alert">New Credential Request Alerts</Label>
                  <Switch id="req-alert" defaultChecked/>
                </div>
                 <div className="flex items-center justify-between">
                  <Label htmlFor="ver-alert">New Verification Attempt Alerts</Label>
                  <Switch id="ver-alert" defaultChecked/>
                </div>
                 <div className="flex items-center justify-between">
                  <Label htmlFor="exp-alert">Credential Expiry Alerts</Label>
                  <Switch id="exp-alert" />
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </TooltipProvider>
  );
}

    