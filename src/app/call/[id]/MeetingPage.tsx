
'use client'

import { useCurrentUser } from "../../../hooks/useCurrentUser";
import useLoadCall from "../../../hooks/useLoadCall";
import {
  StreamCall,
  StreamTheme,
} from "@stream-io/video-react-sdk";
import { Loader2 } from "lucide-react";
import MeetingScreen from "../../../components/call/meeting/MeetingScreen";

interface MeetingPageProps {
  id: string;
}

var MeetingPage = ({ id }: MeetingPageProps) => {
  var { user, loading: userLoading } = useCurrentUser();
  var { call, callLoading } = useLoadCall(id);

  var notAllowedToJoin = call && call.type === "private-meeting" &&
    (!user || !call.state.members.find(function(m) { return m.user.id === user.id; }));

  return userLoading || callLoading ? (
    <Loader2 className="mx-auto animate-spin" />
  ) : !call ? (
    <p className="text-center font-bold">Call not found</p>
  ) : notAllowedToJoin ? (
    <p className="text-center font-bold">
      You are not allowed to view this meeting
    </p>
  ) : (
    <StreamCall call={call}>
      <StreamTheme>
        <MeetingScreen />
      </StreamTheme>
    </StreamCall>
  );
};

export default MeetingPage;
