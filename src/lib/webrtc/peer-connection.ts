'use client'

import Peer from 'simple-peer'
import { sendCallOffer, sendCallAnswer, sendIceCandidate } from '../websocket';

export interface CallOptions {
  video?: boolean
  audio?: boolean
  screen?: boolean
}

export interface PeerConnectionState {
  connected: boolean
  localStream?: MediaStream
  remoteStream?: MediaStream
  peer?: Peer.Instance
  error?: string
}

export var createPeerConnection = (initiator = false, options: CallOptions = {}) => {
  return new Promise<Peer.Instance>((resolve, reject) => {
    var peerOptions: Peer.Options = {
      initiator,
      trickle: false,
      config: {
        iceServers: [
          { urls: 'stun:stun.l.google.com:19302' },
          { urls: 'stun:stun1.l.google.com:19302' }
        ]
      }
    }

    // Get user media if needed
    options.video || options.audio || options.screen ? (() => {
      getUserMedia(options)
        .then((stream) => {
          peerOptions.stream = stream
          var peer = new Peer(peerOptions)
          resolve(peer)
        })
        .catch(reject)
    })() : (() => {
      var peer = new Peer(peerOptions)
      resolve(peer)
    })()
  })
}

export var getUserMedia = (options: CallOptions = {}) => {
  return new Promise<MediaStream>((resolve, reject) => {
    navigator.mediaDevices ? (() => {
      var constraints: MediaStreamConstraints = {
        video: options.screen ? false : options.video ? {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          frameRate: { ideal: 30 }
        } : false,
        audio: options.audio ? {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        } : false
      }

      // Screen sharing
      options.screen ? (() => {
        navigator.mediaDevices.getDisplayMedia({ 
          video: true, 
          audio: true 
        })
          .then(resolve)
          .catch(reject)
      })() : (() => {
        navigator.mediaDevices.getUserMedia(constraints)
          .then(resolve)
          .catch(reject)
      })()
    })() : reject(new Error('MediaDevices not supported'))
  })
}

export var stopMediaStream = (stream?: MediaStream) => {
  stream ? (() => {
    stream.getTracks().forEach((track) => {
      track.stop()
    })
  })() : null
}

export var switchCamera = (stream?: MediaStream) => {
  return new Promise<MediaStream>((resolve, reject) => {
    stream ? (() => {
      var videoTrack = stream.getVideoTracks()[0]
      videoTrack ? (() => {
        var constraints = videoTrack.getConstraints()
        var currentFacingMode = constraints.facingMode
        var newFacingMode = currentFacingMode === 'user' ? 'environment' : 'user'
        
        getUserMedia({ 
          video: true,
          audio: true 
        })
          .then((newStream) => {
            stopMediaStream(stream)
            resolve(newStream)
          })
          .catch(reject)
      })() : reject(new Error('No video track found'))
    })() : reject(new Error('No stream provided'))
  })
}

export var toggleMicrophone = (stream?: MediaStream) => {
  stream ? (() => {
    var audioTracks = stream.getAudioTracks()
    audioTracks.forEach((track) => {
      track.enabled = !track.enabled
    })
    return audioTracks[0]?.enabled ?? false
  })() : false
}

export var toggleCamera = (stream?: MediaStream) => {
  stream ? (() => {
    var videoTracks = stream.getVideoTracks()
    videoTracks.forEach((track) => {
      track.enabled = !track.enabled
    })
    return videoTracks[0]?.enabled ?? false
  })() : false
}

export var getConnectionStats = (peer?: Peer.Instance) => {
  return new Promise<RTCStatsReport | null>((resolve) => {
    peer && peer.connected ? (() => {
      // @ts-ignore - accessing private property
      var pc = peer._pc as RTCPeerConnection
      pc ? (() => {
        pc.getStats()
          .then(resolve)
          .catch(() => resolve(null))
      })() : resolve(null)
    })() : resolve(null)
  })
}