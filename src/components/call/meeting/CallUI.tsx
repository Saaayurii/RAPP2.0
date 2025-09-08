
'use client'

import FlexibleCallLayout from "../FlexibleCallLayout";
import { useCallStateHooks } from "@stream-io/video-react-sdk";
import { CallingState } from "@stream-io/video-react-sdk";
import { Loader2 } from "lucide-react";

var CallUI = () => {
  var { useCallCallingState } = useCallStateHooks();

  var callingState = useCallCallingState();

  return callingState !== CallingState.JOINED ? (
    <Loader2 className="mx-auto animate-spin" />
  ) : (
    <FlexibleCallLayout />
  );
};

export default CallUI;
