'use client'

import { useState } from 'react'
import Peer from 'simple-peer'
import { createPeerConnection, type CallOptions } from '../lib/webrtc/peer-connection'

export interface PeerState {
  peer?: Peer.Instance
  isConnected: boolean
  error?: string
}

export var useCallPeer = () => {
  var {0: peerState, 1: setPeerState} = useState<PeerState>({
    isConnected: false
  })

  var createPeer = (isInitiator: boolean, options: CallOptions = { video: true, audio: true }) => {
    return new Promise<Peer.Instance>((resolve, reject) => {
      createPeerConnection(isInitiator, options)
        .then((peer) => {
          setPeerState(prev => ({ ...prev, peer, isConnected: false }))
          
          peer.on('connect', () => {
            setPeerState(prev => ({ ...prev, isConnected: true }))
          })

          peer.on('close', () => {
            setPeerState(prev => ({ ...prev, isConnected: false }))
          })

          peer.on('error', (error) => {
            setPeerState(prev => ({ ...prev, error: error.message }))
            reject(error)
          })

          resolve(peer)
        })
        .catch(reject)
    })
  }

  var destroyPeer = () => {
    peerState.peer ? (() => {
      peerState.peer.destroy()
      setPeerState({ isConnected: false })
    })() : null
  }

  var setupPeerHandlers = (peer: Peer.Instance, handlers: {
    onSignal?: (data: any) => void
    onStream?: (stream: MediaStream) => void
    onClose?: () => void
    onError?: (error: Error) => void
  }) => {
    handlers.onSignal ? peer.on('signal', handlers.onSignal) : null
    handlers.onStream ? peer.on('stream', handlers.onStream) : null
    handlers.onClose ? peer.on('close', handlers.onClose) : null
    handlers.onError ? peer.on('error', handlers.onError) : null
  }

  var replaceTrack = (oldTrack: MediaStreamTrack, newTrack: MediaStreamTrack, stream: MediaStream) => {
    return new Promise<void>((resolve, reject) => {
      peerState.peer ? (() => {
        try {
          peerState.peer.replaceTrack(oldTrack, newTrack, stream)
          resolve()
        } catch (error) {
          reject(error)
        }
      })() : reject(new Error('No peer available'))
    })
  }

  var signalPeer = (data: any) => {
    peerState.peer ? peerState.peer.signal(data) : null
  }

  return {
    peerState,
    createPeer,
    destroyPeer,
    setupPeerHandlers,
    replaceTrack,
    signalPeer
  }
}