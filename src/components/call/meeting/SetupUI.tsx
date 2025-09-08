
'use client'

import AudioVolumeIndicator from "../AudioVolumeIndicator";
import PermissionPrompt from "../PermissionPrompt";
import useStreamCall from "../../../hooks/useStreamCall";
import { DeviceSettings, VideoPreview, useCallStateHooks } from "@stream-io/video-react-sdk";
import { useEffect, useState } from "react";
import { Button } from "../../ui/button";

interface SetupUIProps {
  onSetupComplete: () => void;
}

var SetupUI = ({ onSetupComplete }: SetupUIProps) => {
  var call = useStreamCall();

  var { useMicrophoneState, useCameraState } = useCallStateHooks();

  var micState = useMicrophoneState();
  var camState = useCameraState();

  var micCamDisabledState = useState(false);
  var micCamDisabled = micCamDisabledState[0];
  var setMicCamDisabled = micCamDisabledState[1];

  useEffect(() => {
    micCamDisabled ? (call.camera.disable(), call.microphone.disable()) : (call.camera.enable(), call.microphone.enable());
  }, [micCamDisabled, call]);

  return !micState.hasBrowserPermission || !camState.hasBrowserPermission ? (
    <PermissionPrompt />
  ) : (
    <div className="flex flex-col items-center gap-3">
      <h1 className="text-center text-2xl font-bold">Setup</h1>
      <VideoPreview />
      <div className="flex h-16 items-center gap-3">
        <AudioVolumeIndicator />
        <DeviceSettings />
      </div>
      <label className="flex items-center gap-2 font-medium">
        <input
          type="checkbox"
          checked={micCamDisabled}
          onChange={(e) => setMicCamDisabled(e.target.checked)}
        />
        Join with mic and camera off
      </label>
      <Button onClick={onSetupComplete}>Join meeting</Button>
    </div>
  );
};

export default SetupUI;
