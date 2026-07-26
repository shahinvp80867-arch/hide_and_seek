import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import './SplashScreen.css';

const SplashScreen = ({ onComplete }) => {
  const navigate = useNavigate();
  const videoRef = useRef(null);

  const handleVideoEnd = () => {
    if (onComplete) onComplete();
    navigate('/');
  };

  useEffect(() => {
    if (videoRef.current) {
      const playPromise = videoRef.current.play();
      if (playPromise !== undefined) {
        playPromise.catch(error => {
          console.error("Autoplay prevented by browser:", error);
          handleVideoEnd(); // Skip if it still fails
        });
      }
    }
  }, []);

  return (
    <div className="splash-screen-container">
      <video
        ref={videoRef}
        className="splash-video"
        autoPlay
        muted
        playsInline
        onEnded={handleVideoEnd}
        disablePictureInPicture
        controlsList="nodownload nofullscreen noremoteplayback"
      >
        <source src="/intro.mp4" type="video/mp4" />
      </video>
    </div>
  );
};

export default SplashScreen;
