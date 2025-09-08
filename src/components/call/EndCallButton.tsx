

import useStreamCall from "../../hooks/useStreamCall";
import { useCallStateHooks } from "@stream-io/video-react-sdk";

var EndCallButton = () => {
  var call = useStreamCall();

  var { useLocalParticipant } = useCallStateHooks();
  var localParticipant = useLocalParticipant();

  var participantIsChannelOwner =
    localParticipant &&
    call.state.createdBy &&
    localParticipant.userId === call.state.createdBy.id;

  return !participantIsChannelOwner ? null : (
    <button
      onClick={call.endCall}
      className="mx-auto block font-medium text-red-500 hover:underline"
    >
      End call for everyone
    </button>
  );
};

export default EndCallButton;
