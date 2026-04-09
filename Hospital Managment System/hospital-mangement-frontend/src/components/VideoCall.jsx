import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import io from "socket.io-client";

const socket = io("http://localhost:5001");

const VideoCall = ({ isCaller, appointmentId }) => {
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const peerRef = useRef(null);
  const navigate = useNavigate();
  const [callStarted, setCallStarted] = useState(false);

  useEffect(() => {
    if (!appointmentId) return;

    socket.emit("join-room", appointmentId);

    peerRef.current = new RTCPeerConnection({
      iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
    });

    const initLocalStream = async () => {
      try {
        const localStream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });
        localVideoRef.current.srcObject = localStream;
        localStream.getTracks().forEach((track) => {
          peerRef.current.addTrack(track, localStream);
        });
      } catch (err) {
        console.error("Camera/mic error:", err);
      }
    };
    initLocalStream();

    peerRef.current.ontrack = (event) => {
      remoteVideoRef.current.srcObject = event.streams[0];
    };

    peerRef.current.onicecandidate = (event) => {
      if (event.candidate) {
        socket.emit("ice-candidate", {
          candidate: event.candidate,
          roomId: appointmentId,
        });
      }
    };

    socket.on("user-joined", ({ userId }) => {
      if (isCaller && !callStarted) {
        startCall();
      }
    });

    socket.on("offer", async ({ sdp }) => {
      if (!isCaller && peerRef.current) {
        await peerRef.current.setRemoteDescription(new RTCSessionDescription(sdp));
        const answer = await peerRef.current.createAnswer();
        await peerRef.current.setLocalDescription(answer);
        socket.emit("answer", { sdp: answer, roomId: appointmentId });
        setCallStarted(true);
      }
    });

    socket.on("answer", async ({ sdp }) => {
      if (isCaller && peerRef.current) {
        await peerRef.current.setRemoteDescription(new RTCSessionDescription(sdp));
        setCallStarted(true);
      }
    });

    socket.on("ice-candidate", async ({ candidate }) => {
      if (peerRef.current && candidate) {
        try {
          await peerRef.current.addIceCandidate(new RTCIceCandidate(candidate));
        } catch (err) {
          console.error("Error adding ICE candidate:", err);
        }
      }
    });

    socket.on("call-ended", () => {
      cleanup();
      navigate("/my-appointments");
    });

    return () => {
      socket.off("offer");
      socket.off("answer");
      socket.off("ice-candidate");
      socket.off("call-ended");
      socket.off("user-joined");
      cleanup();
    };
  }, [appointmentId, isCaller]);

  const startCall = async () => {
    if (!peerRef.current) return;
    const offer = await peerRef.current.createOffer();
    await peerRef.current.setLocalDescription(offer);
    socket.emit("offer", { sdp: offer, roomId: appointmentId });
    setCallStarted(true);
  };

  const cleanup = () => {
    if (localVideoRef.current?.srcObject) {
      localVideoRef.current.srcObject.getTracks().forEach((track) => track.stop());
      localVideoRef.current.srcObject = null;
    }
    if (remoteVideoRef.current?.srcObject) {
      remoteVideoRef.current.srcObject.getTracks().forEach((track) => track.stop());
      remoteVideoRef.current.srcObject = null;
    }
    if (peerRef.current) {
      peerRef.current.close();
      peerRef.current = null;
    }
    setCallStarted(false);
  };

  const endCall = () => {
    socket.emit("end-call", { roomId: appointmentId });
    cleanup();
    navigate("/my-appointments");
  };

  return (
    <div className="h-screen w-full bg-gradient-to-br from-blue-50 to-indigo-100 flex flex-col">
      {/* Header */}
      <div className="py-3 text-center">
        <h2 className="text-xl sm:text-2xl font-bold text-indigo-800">
          {isCaller ? "You" : "Doctor"}
        </h2>
      </div>

      {/* Video Section */}
      <div className="flex-1 relative flex items-center justify-center px-2 sm:px-6 pb-20">
        {/* Remote Video */}
        <video
          ref={remoteVideoRef}
          autoPlay
          playsInline
          className="w-full h-full object-cover rounded-xl shadow-lg"
        />

        {/* Local Video (floating) */}
        <video
          ref={localVideoRef}
          autoPlay
          muted
          playsInline
          className="absolute bottom-20 right-4 w-28 h-20 sm:w-40 sm:h-28 border-2 border-white rounded-lg shadow-lg object-cover z-20"
        />

        {!callStarted && (
          <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-60 text-white text-lg sm:text-xl font-medium">
            Waiting for the other participant...
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="absolute bottom-4 left-0 right-0 flex gap-6 justify-center">
        {isCaller && !callStarted && (
          <button
            onClick={startCall}
            className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-full shadow-lg transform hover:scale-105 transition duration-200"
          >
            📞 Start
          </button>
        )}
        <button
          onClick={endCall}
          className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-full shadow-lg transform hover:scale-105 transition duration-200"
        >
          ❌ End
        </button>
      </div>
    </div>
  );
};

export default VideoCall;
