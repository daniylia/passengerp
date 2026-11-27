import React from 'react';
import {
  AdvancedMarker,
  AdvancedMarkerAnchorPoint,
  CollisionBehavior,
  useAdvancedMarkerRef,
} from '@vis.gl/react-google-maps';
import { CAMERA_TYPE_META, type SpeedCamera } from '../data/speedCameras';

interface CameraMarkerProps {
  camera: SpeedCamera;
  isOnRoute: boolean;
  routeIndex?: number;
  isSelected: boolean;
  isHovered: boolean;
  zIndex: number;
  onSelect: (camera: SpeedCamera, marker: google.maps.marker.AdvancedMarkerElement) => void;
  onHoverChange: (cameraId: string | null) => void;
  onRegisterMarker?: (
    cameraId: string,
    marker: google.maps.marker.AdvancedMarkerElement | null
  ) => void;
}

export const CameraMarker: React.FC<CameraMarkerProps> = ({
  camera,
  isOnRoute,
  routeIndex,
  isSelected,
  isHovered,
  zIndex,
  onSelect,
  onHoverChange,
  onRegisterMarker,
}) => {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const meta = CAMERA_TYPE_META[camera.type];

  React.useEffect(() => {
    if (!onRegisterMarker) return;
    onRegisterMarker(camera.id, marker);
    return () => {
      onRegisterMarker(camera.id, null);
    };
  }, [camera.id, marker, onRegisterMarker]);

  const handleClick = () => {
    if (marker) {
      onSelect(camera, marker);
    }
  };

  if (!isOnRoute && !isSelected) {
    return (
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: camera.lat, lng: camera.lng }}
        zIndex={zIndex}
        anchorPoint={AdvancedMarkerAnchorPoint.CENTER}
        collisionBehavior={CollisionBehavior.OPTIONAL_AND_HIDES_LOWER_PRIORITY}
        title={`${camera.type}: ${camera.location}`}
        onClick={handleClick}
        onMouseEnter={() => onHoverChange(camera.id)}
        onMouseLeave={() => onHoverChange(null)}
      >
        <div
          className={`flex items-center justify-center rounded-full border-2 border-white shadow-sm transition-transform duration-150 cursor-pointer ${
            isHovered ? 'scale-125' : 'scale-100 opacity-85 hover:opacity-100'
          }`}
          style={{
            width: 14,
            height: 14,
            backgroundColor: meta.colorHex,
          }}
        />
      </AdvancedMarker>
    );
  }

  return (
    <AdvancedMarker
      ref={markerRef}
      position={{ lat: camera.lat, lng: camera.lng }}
      zIndex={zIndex}
      anchorPoint={AdvancedMarkerAnchorPoint.CENTER}
      collisionBehavior={CollisionBehavior.REQUIRED_AND_HIDES_OPTIONAL}
      title={`${camera.type}: ${camera.location}`}
      onClick={handleClick}
      onMouseEnter={() => onHoverChange(camera.id)}
      onMouseLeave={() => onHoverChange(null)}
    >
      <div
        className={`relative flex items-center justify-center rounded-full border-2 border-white shadow-md transition-transform duration-150 cursor-pointer ${
          isSelected ? 'scale-125 ring-4 ring-slate-900/20' : isHovered ? 'scale-115' : 'scale-100'
        }`}
        style={{
          width: 30,
          height: 30,
          backgroundColor: meta.colorHex,
        }}
      >
        {routeIndex !== undefined ? (
          <span className="font-mono text-[11px] font-semibold text-white tabular-nums leading-none">
            {routeIndex}
          </span>
        ) : (
          <span className="h-2 w-2 rounded-full bg-white" />
        )}
      </div>
    </AdvancedMarker>
  );
};
