'use client';

import Peer from 'simple-peer';
import { createPeerConnection, getUserMedia, stopMediaStream, CallOptions } from './peer-connection';
import { 
  sendCallOffer, 
  sendCallAnswer, 
  sendIceCandidate, 
  onCallOffer, 
  onCallAnswer, 
  onIceCandidate 
} from '../websocket';

interface CallState {
  id: string;
  peer?: Peer.Instance;
  localStream?: MediaStream;
  remoteStream?: MediaStream;
  isInitiator: boolean;
  status: 'idle' | 'connecting' | 'connected' | 'disconnected' | 'failed';
  participants: {0: string, 1?: string};
}

export class CallManager {
  private currentCall: CallState | null = null;
  private onStateChange?: (state: CallState) => void;

  constructor(onStateChange?: (state: CallState) => void) {
    this.onStateChange = onStateChange;
    this.setupSocketListeners();
  }

  private setupSocketListeners = () => {
    onCallOffer((data) => {
      this.handleCallOffer(data);
    });

    onCallAnswer((data) => {
      this.handleCallAnswer(data);
    });

    onIceCandidate((data) => {
      this.handleIceCandidate(data);
    });
  };

  public initiateCall = (calleeId: string, options: CallOptions = { video: true, audio: true }): Promise<void> => {
    return !this.currentCall || this.currentCall.status === 'idle'
      ? (() => {
          this.currentCall = {
            id: `call-${Date.now()}`,
            isInitiator: true,
            status: 'connecting',
            participants: {0: calleeId},
          };
          
          this.notifyStateChange();
          
          return createPeerConnection(true, options)
            .then(peer => {
              this.currentCall!.peer = peer;
              this.setupPeerEventListeners(peer);
              
              return getUserMedia(options);
            })
            .then(stream => {
              this.currentCall!.localStream = stream;
              this.currentCall!.peer!.addStream ? this.currentCall!.peer!.addStream(stream) : null;
              this.notifyStateChange();
            });
        })()
      : Promise.reject(new Error('Call already in progress'));
  };

  public answerCall = (callData: any, options: CallOptions = { video: true, audio: true }): Promise<void> => {
    return !this.currentCall 
      ? (() => {
          this.currentCall = {
            id: callData.id,
            isInitiator: false,
            status: 'connecting',
            participants: {0: callData.callerId},
          };
          
          this.notifyStateChange();
          
          return createPeerConnection(false, options)
            .then(peer => {
              this.currentCall!.peer = peer;
              this.setupPeerEventListeners(peer);
              
              return getUserMedia(options);
            })
            .then(stream => {
              this.currentCall!.localStream = stream;
              this.currentCall!.peer!.addStream ? this.currentCall!.peer!.addStream(stream) : null;
              
              this.currentCall!.peer!.signal(JSON.parse(callData.sdp));
              this.notifyStateChange();
            });
        })()
      : Promise.reject(new Error('Call already in progress'));
  };

  public endCall = (): void => {
    this.currentCall ? (() => {
      this.currentCall.localStream ? stopMediaStream(this.currentCall.localStream) : null;
      this.currentCall.remoteStream ? stopMediaStream(this.currentCall.remoteStream) : null;
      
      this.currentCall.peer ? (() => {
        this.currentCall!.peer!.connected ? this.currentCall!.peer!.destroy() : null;
      })() : null;
      
      this.currentCall = {
        ...this.currentCall,
        status: 'disconnected',
        localStream: undefined,
        remoteStream: undefined,
      };
      
      this.notifyStateChange();
      
      setTimeout(() => {
        this.currentCall = null;
      }, 1000);
    })() : null;
  };

  private handleCallOffer = (data: any) => {
    this.onCallOfferReceived ? this.onCallOfferReceived(data) : null;
  };

  private handleCallAnswer = (data: any) => {
    this.currentCall && this.currentCall.peer ? this.currentCall.peer.signal(JSON.parse(data.sdp)) : null;
  };

  private handleIceCandidate = (data: any) => {
    this.currentCall && this.currentCall.peer ? this.currentCall.peer.signal(data.ice) : null;
  };

  private setupPeerEventListeners = (peer: Peer.Instance) => {
    peer.on('signal', (data) => {
      this.currentCall ? (() => {
        var callData = {
          id: this.currentCall!.id,
          callerId: this.currentCall!.participants[0],
          calleeId: this.currentCall!.participants[1] || '',
          type: 'video' as const,
          sdp: JSON.stringify(data),
        };
        
        this.currentCall!.isInitiator 
          ? sendCallOffer(callData)
          : sendCallAnswer(callData);
      })() : null;
    });

    peer.on('connect', () => {
      this.currentCall ? (() => {
        this.currentCall = { ...this.currentCall!, status: 'connected' };
        this.notifyStateChange();
      })() : null;
    });

    peer.on('stream', (stream) => {
      this.currentCall ? (() => {
        this.currentCall = { ...this.currentCall!, remoteStream: stream };
        this.notifyStateChange();
      })() : null;
    });

    peer.on('error', (error) => {
      console.error('Peer error:', error);
      this.currentCall ? (() => {
        this.currentCall = { ...this.currentCall!, status: 'failed' };
        this.notifyStateChange();
      })() : null;
    });

    peer.on('close', () => {
      this.endCall();
    });
  };

  private notifyStateChange = () => {
    this.onStateChange && this.currentCall ? this.onStateChange(this.currentCall) : null;
  };

  public getCurrentCall = (): CallState | null => {
    return this.currentCall;
  };

  private onCallOfferReceived?: (data: any) => void;
  
  public setCallOfferHandler = (handler: (data: any) => void) => {
    this.onCallOfferReceived = handler;
  };
}