
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, LogIn, UserPlus } from "lucide-react";
import { doc, setDoc } from "firebase/firestore";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
  CardDescription,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Logo } from "@/components/logo";
import { useForm, SubmitHandler } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { useAuth, useUser, useFirestore } from "@/firebase";

const signUpSchema = z
  .object({
    name: z.string().min(1, "Name is required"),
    email: z.string().email("Invalid email address"),
    phone: z.string().min(1, "Phone number is required"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z
      .string()
      .min(8, "Password must be at least 8 characters"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

type SignUpFormValues = z.infer<typeof signUpSchema>;

function SignUpForm() {
  const router = useRouter();
  const auth = useAuth();
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  const form = useForm<SignUpFormValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit: SubmitHandler<SignUpFormValues> = async (data) => {
    if (!auth || !firestore) return;
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, data.email, data.password);
      const newUser = userCredential.user;
      
      const nameParts = data.name.split(' ');
      const firstName = nameParts[0];
      const lastName = nameParts.slice(1).join(' ');

      const userDocRef = doc(firestore, "users", newUser.uid);

      await setDoc(userDocRef, {
        id: newUser.uid,
        email: newUser.email,
        username: newUser.email?.split('@')[0],
        firstName: firstName,
        lastName: lastName,
        photoURL: `https://picsum.photos/seed/${newUser.uid}/128/128`, // Default placeholder
        skills: [],
        badges: [],
        year: "1st Year",
        branch: "Not specified",
        usn: "Not specified",
        isNewUser: true, // Flag for dashboard to trigger profile edit
      });

      router.push("/user/dashboard");

    } catch (error: any) {
        console.error('Sign-up error:', error);
        toast({
            variant: 'destructive',
            title: 'Sign-up Failed',
            description: error.message,
        });
    }
  };

  useEffect(() => {
    if (user) {
      router.push("/user/dashboard");
    }
  }, [user, router]);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-foreground">Name</FormLabel>
              <FormControl>
                <Input placeholder="John Doe" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-foreground">Email</FormLabel>
              <FormControl>
                <Input
                  type="email"
                  placeholder="john@example.com"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="phone"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-foreground">Phone Number</FormLabel>
              <FormControl>
                <Input type="tel" placeholder="+1 234 567 890" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-foreground">Create Password</FormLabel>
              <FormControl>
                <Input type="password" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="confirmPassword"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-foreground">Confirm Password</FormLabel>
              <FormControl>
                <Input type="password" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? "Signing Up..." : <><UserPlus className="mr-2 h-4 w-4" /> Sign Up</>}
        </Button>
      </form>
    </Form>
  );
}

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

function LoginForm() {
  const router = useRouter();
  const auth = useAuth();
  const { user } = useUser();
  const { toast } = useToast();
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit: SubmitHandler<LoginFormValues> = async (data) => {
    if (!auth) return;
    try {
        await signInWithEmailAndPassword(auth, data.email, data.password);
        router.push("/user/dashboard");
    } catch(error: any) {
        console.error('Sign-in error:', error);
        toast({
            variant: 'destructive',
            title: 'Login Failed',
            description: error.message,
        });
    }
  };
  
  useEffect(() => {
    if (user) {
      router.push("/user/dashboard");
    }
  }, [user, router]);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-foreground">Email</FormLabel>
              <FormControl>
                <Input
                  type="email"
                  placeholder="john@example.com"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-foreground">Password</FormLabel>
              <FormControl>
                <Input type="password" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
           {form.formState.isSubmitting ? "Logging In..." : <><LogIn className="mr-2 h-4 w-4" /> Login</>}
        </Button>
      </form>
    </Form>
  );
}


export default function UserLoginPage() {
  const [isLoggingIn, setIsLoggingIn] = useState(true);

  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center p-4">
      <Link href="/">
        <Button
          variant="ghost"
          className="absolute top-4 left-4 text-foreground"
        >
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Home
        </Button>
      </Link>
      <div className="w-full max-w-md">
        <Card className="shadow-lg bg-card/90 backdrop-blur-lg">
          <CardHeader className="text-center">
            <Link href="/" className="flex justify-center mb-4">
              <Logo className="h-12 w-12 text-accent" />
            </Link>
            <CardTitle className="text-foreground">{isLoggingIn ? "User Login" : "User Sign Up"}</CardTitle>
            <CardDescription>
              {isLoggingIn ? "Access your user dashboard" : "Create your user account" }
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoggingIn ? <LoginForm /> : <SignUpForm />}
          </CardContent>
          <CardFooter className="flex justify-center">
            <Button variant="link" onClick={() => setIsLoggingIn(!isLoggingIn)} className="text-accent hover:text-accent/80">
              {isLoggingIn
                ? "Don't have an account? Sign Up"
                : "Already have an account? Login"}
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
