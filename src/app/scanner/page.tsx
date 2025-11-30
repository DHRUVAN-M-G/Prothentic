import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import ScannerView from "./scanner-view";

export default function ScannerPage() {
  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-center animate-content-fade-in">
      <Link href="/" passHref>
        <Button
          variant="secondary"
          size="icon"
          className="absolute top-4 left-4 z-20 rounded-full h-12 w-12 bg-white/20 text-white hover:bg-white/30"
          aria-label="Back to home"
        >
          <ArrowLeft className="h-6 w-6" />
        </Button>
      </Link>
      <ScannerView />
    </div>
  );
}
