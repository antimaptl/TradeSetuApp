import React, { useState, useEffect } from "react";
import { Modal, ModalHeader, ModalBody, ModalFooter, Button } from "reactstrap";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import PropTypes from "prop-types";

// Import marker images
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

// Fix for default marker icon issue in React-Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

/**
 * Map Click Handler Component
 */
function MapClickHandler({ onMapClick }) {
  useMapEvents({
    click: (e) => {
      onMapClick(e.latlng);
    },
  });
  return null;
}

MapClickHandler.propTypes = {
  onMapClick: PropTypes.func.isRequired,
};

/**
 * Map Picker Modal Component
 * Allows users to select location by clicking on the map
 */
const MapPickerModal = ({ isOpen, toggle, onLocationSelect, initialPosition, title }) => {
  const [selectedPosition, setSelectedPosition] = useState(
    initialPosition || { lat: 20.5937, lng: 78.9629 } // Center of India
  );

  useEffect(() => {
    if (initialPosition) {
      setSelectedPosition(initialPosition);
    }
  }, [initialPosition]);

  const handleMapClick = (latlng) => {
    setSelectedPosition(latlng);
  };

  const handleConfirm = () => {
    if (onLocationSelect) {
      onLocationSelect({
        latitude: selectedPosition.lat,
        longitude: selectedPosition.lng,
      });
    }
    toggle();
  };

  const handleCancel = () => {
    // Reset to initial position
    if (initialPosition) {
      setSelectedPosition(initialPosition);
    }
    toggle();
  };

  return (
    <Modal isOpen={isOpen} toggle={handleCancel} size="lg" centered>
      <ModalHeader toggle={handleCancel}>
        {title || "Select Location on Map"}
      </ModalHeader>
      <ModalBody>
        {isOpen && (
          <>
            <div style={{ height: "500px", width: "100%" }}>
              <MapContainer
                center={[selectedPosition.lat, selectedPosition.lng]}
                zoom={5}
                style={{ height: "100%", width: "100%" }}
                scrollWheelZoom={true}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <MapClickHandler onMapClick={handleMapClick} />
                <Marker position={[selectedPosition.lat, selectedPosition.lng]} />
              </MapContainer>
            </div>
            <div className="mt-3">
              <p className="mb-1">
                <strong>Selected Coordinates:</strong>
              </p>
              <p className="text-muted mb-0">
                Latitude: {selectedPosition.lat.toFixed(6)}, Longitude:{" "}
                {selectedPosition.lng.toFixed(6)}
              </p>
              <small className="text-info">
                <i className="mdi mdi-information-outline me-1"></i>
                Click anywhere on the map to select a location
              </small>
            </div>
          </>
        )}
      </ModalBody>
      <ModalFooter>
        <Button color="secondary" onClick={handleCancel}>
          Cancel
        </Button>
        <Button color="primary" onClick={handleConfirm}>
          <i className="mdi mdi-check me-1"></i>
          Confirm Location
        </Button>
      </ModalFooter>
    </Modal>
  );
};

MapPickerModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  toggle: PropTypes.func.isRequired,
  onLocationSelect: PropTypes.func,
  initialPosition: PropTypes.shape({
    lat: PropTypes.number,
    lng: PropTypes.number,
  }),
  title: PropTypes.string,
};

export default MapPickerModal;
