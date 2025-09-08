
'use client'

import { Button } from "../../../components/ui/button";
import { cn } from "../../../lib/utils";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from 'next/navigation';

var MeetingLoginPage = () => {
  var router = useRouter();

  var handleLogin = () => {
    router.push('/auth/login'); // Redirect to your app's main login page
  };

  return (
    <div className="mx-auto w-fit space-y-3">
      <h1 className="text-center text-2xl font-bold">Join meeting</h1>
      <Button onClick={handleLogin} className="w-44">
        Sign in
      </Button>
      <Link
        href="?guest=true"
        className={cn('w-44 bg-gray-400 hover:bg-gray-500', 'inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none ring-offset-background h-10 py-2 px-4')}
      >
        Continue as guest
      </Link>
    </div>
  );
};

export default MeetingLoginPage;
