import Link from "next/link";
import { Shield } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border bg-muted/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="md:col-span-1">
            <Link href="/" className="flex items-center gap-2.5 mb-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-white">
                <Shield className="h-4 w-4" strokeWidth={2.5} />
              </div>
              <span className="text-lg font-bold tracking-tight">
                Road<span className="text-accent">Guard</span> Pro
              </span>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Your 24/7 roadside companion across India. Fast, reliable, and always nearby.
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-semibold text-foreground mb-4">Platform</h4>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li>
                <Link href="/get-help" className="hover:text-foreground transition-colors">
                  Request Help
                </Link>
              </li>
              <li>
                <Link href="/diagnose" className="hover:text-foreground transition-colors">
                  AI Breakdown Diagnosis
                </Link>
              </li>
              <li>
                <Link href="/garage" className="hover:text-foreground transition-colors">
                  My Garage & Family Share
                </Link>
              </li>
              <li>
                <Link href="/#live-map" className="hover:text-foreground transition-colors">
                  Live Fleet Map
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-foreground mb-4">Partners & Ops</h4>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li>
                <Link href="/partner" className="hover:text-foreground transition-colors">
                  Become a Partner
                </Link>
              </li>
              <li>
                <Link href="/provider" className="hover:text-foreground transition-colors">
                  Provider Dashboard
                </Link>
              </li>
              <li>
                <Link
                  href="/admin"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-foreground transition-colors"
                >
                  Admin Console
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-foreground mb-4">Legal</h4>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li>
                <Link href="/privacy" className="hover:text-foreground transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-foreground transition-colors">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} RoadGuard Pro. All rights reserved.
          </p>
          <p className="text-sm text-muted-foreground">
            Made with care for Indian roads
          </p>
        </div>
      </div>
    </footer>
  );
}
