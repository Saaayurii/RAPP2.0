
import { cookies } from "next/headers";
import { getUserByToken } from "../../../lib/auth";
import MeetingLoginPage from "./MeetingLoginPage";
import MeetingPage from "./MeetingPage";

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ guest: string }>;
}

export var generateMetadata = async ({ params }: PageProps) => {
  var { id } = await params;
  return {
    title: `Meeting ${id}`,
  };
};

var Page = async ({ params, searchParams }: PageProps) => {
  var { id } = await params;
  var { guest } = await searchParams;
  var cookieStore = await cookies();
  var token = cookieStore.get("authToken")?.value;

  var guestMode = guest === "true";

  return !token && !guestMode
    ? <MeetingLoginPage />
    : <MeetingPage id={id} />;
};

export default Page;
