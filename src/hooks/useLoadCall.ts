
import { Call, useStreamVideoClient } from "@stream-io/video-react-sdk";
import { useEffect, useState } from "react";
import { useAuth } from "../components/auth/AuthContextProvider";

var useLoadCall = (id: string) => {
  var client = useStreamVideoClient();
  var { user } = useAuth();

  var callState = useState<Call>();
  var call = callState[0];
  var setCall = callState[1];

  var callLoadingState = useState(true);
  var callLoading = callLoadingState[0];
  var setCallLoading = callLoadingState[1];

  useEffect(() => {
    var loadCall = () => {
      setCallLoading(true);

      if (!client || !user) {
        setCallLoading(false);
        return;
      }

      console.log('Loading call with ID:', id);

      // Сначала пытаемся найти существующий звонок
      client.queryCalls({ filter_conditions: { id } })
        .then(function(response) {
          var calls = response.calls;
          if (calls.length > 0) {
            console.log('Found existing call:', calls[0]);
            var existingCall = calls[0];
            return existingCall.get().then(function() {
              setCall(existingCall);
            });
          } else {
            // Если звонок не найден, создаем новый
            console.log('Call not found, creating new call with ID:', id);
            var newCall = client.call('default', id);
            
            return newCall.getOrCreate({
              data: {
                members: [{ user_id: user.id, role: 'admin' }],
                custom: {
                  title: 'RAPP Video Call',
                  description: `Call created by ${user.username || user.id}`
                }
              }
            }).then(() => {
              console.log('New call created:', id);
              setCall(newCall);
            });
          }
        })
        .catch(function(error) {
          console.error('Error loading call:', {
            name: error.name,
            message: error.message,
            callId: id
          });
          // В случае ошибки все равно пытаемся создать звонок
          var fallbackCall = client.call('default', id);
          setCall(fallbackCall);
        })
        .finally(function() {
          setCallLoading(false);
        });
    };

    loadCall();
  }, [client, id, user, setCall, setCallLoading]);

  return { call: call, callLoading: callLoading };
};

export default useLoadCall;
