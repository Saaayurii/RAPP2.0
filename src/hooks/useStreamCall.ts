
import { useCall } from "@stream-io/video-react-sdk";

var useStreamCall = () => {
  var call = useCall();

  return !call
    ? (function() {
        throw new Error(
          "useStreamCall must be used within a StreamCall component with a valid call prop."
        );
      })()
    : call;
};

export default useStreamCall;
