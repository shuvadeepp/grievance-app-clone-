import React, { useEffect, useRef, useState } from "react";

export function GoogleMap({ onLocationChange }) {
  const mapRef      = useRef(null);
  const markerRef   = useRef(null);
  const geocoder    = useRef(null);

  // keep track of marker position
  const [position, setPosition] = useState({ lat: 20.299904, lng: 85.825257 });

  useEffect(() => {
    const script = document.createElement("script");
    script.src =
      "https://maps.googleapis.com/maps/api/js?key=AIzaSyCKu4xcFyHLfGuc26kAPN48ZaxAmr-LKNg&libraries=places";
    script.async = true;
    script.defer = true;
    document.body.appendChild(script);

    script.onload = () => {
      const map = new window.google.maps.Map(mapRef.current, {
        center: position,
        zoom: 13,
      });

      const marker = new window.google.maps.Marker({
        position: position,
        map,
        draggable: true,
        title: "Drag me!",
      });

      markerRef.current = marker;
      geocoder.current = new window.google.maps.Geocoder();

      // drag event
      marker.addListener("dragend", () => {
        const pos = marker.getPosition();
        if (pos) {
          const newPos = { lat: pos.lat(), lng: pos.lng() };
          setPosition(newPos); // update state

          if (geocoder.current) {
            geocoder.current.geocode({ location: newPos }, (results, status) => {
              // console.log("results ::::: ", results);
              if (status === "OK" && results[0] && onLocationChange) {
                onLocationChange(results[0].formatted_address);
              } else if (onLocationChange) {
                onLocationChange(`${newPos.lat}, ${newPos.lng}`);
              }
            });
          }
        }
      });
    };

    return () => {
      document.body.removeChild(script);
    };
  }, [onLocationChange]);

  // update marker when position changes
  useEffect(() => {
    if (markerRef.current) {
      markerRef.current.setPosition(position);
    }
  }, [position]);

  return <div ref={mapRef} className="map" style={{ width: "100%", height: "400px" }} />;
}
