
'use client'

import useStreamCall from "../../../hooks/useStreamCall";
import { useCallStateHooks } from "@stream-io/video-react-sdk";
import { useState } from "react";
import CallUI from "./CallUI";
import MeetingEndedScreen from "./MeetingEndedScreen";
import SetupUI from "./SetupUI";
import UpcomingMeetingScreen from "./UpcomingMeetingScreen";

var MeetingScreen = () => {
  var call = useStreamCall();

  var { useCallEndedAt, useCallStartsAt } = useCallStateHooks();

  var callEndedAt = useCallEndedAt();
  var callStartsAt = useCallStartsAt();

  var setupCompleteState = useState(false);
  var setupComplete = setupCompleteState[0];
  var setSetupComplete = setupCompleteState[1];

  var handleSetupComplete = () => {
    call.join().then(() => setSetupComplete(true));
  };

  var callIsInFuture = callStartsAt && new Date(callStartsAt) > new Date();
  var callHasEnded = !!callEndedAt;

  var description = call.state.custom.description;

  return callHasEnded ? (
    <MeetingEndedScreen />
  ) : callIsInFuture ? (
    <UpcomingMeetingScreen />
  ) : (
    <div className="space-y-6">
      {description && (
        <p className="text-center">
          Meeting description: <span className="font-bold">{description}</span>
        </p>
      )}
      {setupComplete ? (
        <CallUI />
      ) : (
        <SetupUI onSetupComplete={handleSetupComplete} />
      )}
    </div>
  );
};

export default MeetingScreen;
