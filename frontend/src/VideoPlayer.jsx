import React, { useRef, useEffect } from "react";
import videojs from "video.js";
import "video.js/dist/video-js.css";

import "videojs-contrib-dash";

export const VideoPlayer = ({ lessonId, quality }) => {

  const videoRef = useRef(null);
  const playerRef = useRef(null);

  /*
    Build DASH URL
    Default = 480
  */

  const videoUrl =
    `http://localhost:8000/uploads/courses/${lessonId}/${quality}/manifest.mpd`;


  useEffect(() => {

    /*
      FIRST LOAD
    */

    if (!playerRef.current) {

      const videoElement = document.createElement("video-js");

      videoElement.classList.add("vjs-big-play-centered");

      videoRef.current.appendChild(videoElement);

      playerRef.current = videojs(videoElement, {

        controls: true,
        responsive: true,
        fluid: true,

        sources: [
          {
            src: videoUrl,
            type: "application/dash+xml"
          }
        ]

      });

    }

    /*
      QUALITY SWITCH
    */

    else {

      const player = playerRef.current;

      /*
        Save current time
      */

      const currentTime = player.currentTime();

      /*
        Change Source
      */

      player.src({
        src: videoUrl,
        type: "application/dash+xml"
      });

      /*
        Restore Time
      */

      player.ready(() => {

        player.currentTime(currentTime);

        player.play();

      });

    }

  }, [quality]);


  /*
    Cleanup
  */

  useEffect(() => {

    return () => {

      if (playerRef.current) {

        playerRef.current.dispose();

        playerRef.current = null;

      }

    }

  }, []);


  return (

    <div data-vjs-player style={{ width: "800px" }}>

      <div ref={videoRef} />

    </div>

  );

};

export default VideoPlayer;