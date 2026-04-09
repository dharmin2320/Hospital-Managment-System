import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import io from "socket.io-client";

const socket = io("http://localhost:5001"); // Adjust if deployed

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
      iceServers: [{ urls: "stun:stun.l.google.com:19302" }]
    });

    const initLocalStream = async () => {
      try {
        const localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        localVideoRef.current.srcObject = localStream;
        localStream.getTracks().forEach(track => {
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
        socket.emit("ice-candidate", { candidate: event.candidate, roomId: appointmentId });
      }
    };

    socket.on("user-joined", ({ userId }) => {
      console.log("User joined:", userId);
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
      localVideoRef.current.srcObject.getTracks().forEach(track => track.stop());
      localVideoRef.current.srcObject = null;
    }
    if (remoteVideoRef.current?.srcObject) {
      remoteVideoRef.current.srcObject.getTracks().forEach(track => track.stop());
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
    <div className="min-h-screen flex flex-col items-center justify-start bg-gray-100 p-4">
      <h2 className="text-2xl font-semibold mb-4">
        {isCaller ? "Patient (Caller)" : "Doctor (Callee)"}
      </h2>

      <div className="flex gap-4">
        <div>
          <p className="text-sm text-gray-600">Your Camera</p>
          <video ref={localVideoRef} autoPlay muted playsInline className="w-64 h-48 bg-black rounded" />
        </div>
        <div>
          <p className="text-sm text-gray-600">Remote</p>
          <video ref={remoteVideoRef} autoPlay playsInline className="w-64 h-48 bg-black rounded" />
        </div>
      </div>

      <div className="mt-6 flex gap-4">
        {isCaller && !callStarted && (
          <button onClick={startCall} className="px-4 py-2 bg-blue-600 text-white rounded">
            Start Call
          </button>
        )}
        <button onClick={endCall} className="px-4 py-2 bg-red-600 text-white rounded">
          End Call
        </button>
      </div>
    </div>
  );
};

export default VideoCall;
