import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import './SplashScreen.css';

const SplashScreen = ({ onComplete }) => {
  const navigate = useNavigate();
  const videoRef = useRef(null);
  const [videoSrc, setVideoSrc] = React.useState('');

  const handleVideoEnd = () => {
    if (onComplete) onComplete();
    navigate('/');
  };

  useEffect(() => {
    // Determine which video to play based on screen width
    if (window.innerWidth <= 768) {
      setVideoSrc('/mobile_intro.mp4');
    } else {
      setVideoSrc('/intro.mp4');
    }
  }, []);

  useEffect(() => {
    if (videoSrc && videoRef.current) {
      const playPromise = videoRef.current.play();
      if (playPromise !== undefined) {
        playPromise.catch(error => {
          console.error("Autoplay prevented by browser:", error);
          handleVideoEnd(); // Skip if it still fails
        });
      }
    }
  }, [videoSrc]);

  return (
    <div className="splash-screen-container">
      {videoSrc && (
        <video
          ref={videoRef}
          className="splash-video"
          autoPlay
          muted
          playsInline
          onEnded={handleVideoEnd}
          disablePictureInPicture
          controlsList="nodownload nofullscreen noremoteplayback"
          src={videoSrc}
        />
      )}
    </div>
  );
};

export default SplashScreen;
