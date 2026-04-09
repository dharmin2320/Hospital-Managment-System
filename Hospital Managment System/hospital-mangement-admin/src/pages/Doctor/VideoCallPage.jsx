import React from "react";
import { useParams, useLocation } from "react-router-dom";
import VideoCall from "../../components/VideoCall";

const VideoCallPage = () => {
  const { appointmentId } = useParams();
  const location = useLocation();
  const isCaller = location.state?.isCaller || false;

  return (
    <VideoCall isCaller={isCaller} appointmentId={appointmentId} />
  );
};

export default VideoCallPage;
