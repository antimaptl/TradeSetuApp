import React, { useState, useEffect, useRef } from "react";
import { Input, InputGroup, Button, ListGroup, ListGroupItem, Spinner } from "reactstrap";
import { searchLocation } from "../../services/geocodingService";
import PropTypes from "prop-types";

/**
 * Location Search Input Component with Autocomplete
 * Uses Nominatim (OpenStreetMap) for geocoding
 */
const LocationSearchInput = ({
  value,
  onChange,
  onLocationSelect,
  placeholder,
  disabled,
  error,
  label,
  required,
}) => {
  const [searchQuery, setSearchQuery] = useState(value || "");
  const [suggestions, setSuggestions] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchTimeoutRef = useRef(null);
  const wrapperRef = useRef(null);

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Update local state when value prop changes
  useEffect(() => {
    if (value !== searchQuery) {
      setSearchQuery(value || "");
    }
  }, [value]);

  // Handle search with debouncing
  const handleSearchChange = (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    onChange(query);

    // Clear previous timeout
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    // Don't search if query is too short
    if (query.trim().length < 3) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    // Debounce search by 500ms
    searchTimeoutRef.current = setTimeout(async () => {
      setIsSearching(true);
      try {
        const results = await searchLocation(query, 5);
        setSuggestions(results);
        setShowSuggestions(results.length > 0);
      } catch (error) {
        console.error("Search error:", error);
        setSuggestions([]);
      } finally {
        setIsSearching(false);
      }
    }, 500);
  };

  // Handle location selection
  const handleSelectLocation = (location) => {
    setSearchQuery(location.display_name);
    onChange(location.display_name);
    setShowSuggestions(false);
    setSuggestions([]);

    // Callback with full location data
    if (onLocationSelect) {
      onLocationSelect({
        name: location.display_name,
        latitude: location.lat,
        longitude: location.lon,
        place_id: location.place_id,
        formatted_address: location.formatted_address,
      });
    }
  };

  // Clear search
  const handleClear = () => {
    setSearchQuery("");
    onChange("");
    setSuggestions([]);
    setShowSuggestions(false);
    if (onLocationSelect) {
      onLocationSelect(null);
    }
  };

  return (
    <div ref={wrapperRef} style={{ position: "relative" }}>
      {label && (
        <label className="form-label">
          {label}
          {required && <span className="text-danger"> *</span>}
        </label>
      )}
      
      <InputGroup>
        <Input
          type="text"
          value={searchQuery}
          onChange={handleSearchChange}
          placeholder={placeholder || "Search location..."}
          disabled={disabled}
          invalid={!!error}
          className={error ? "is-invalid" : ""}
        />
        {searchQuery && !disabled && (
          <Button
            color="light"
            outline
            onClick={handleClear}
            title="Clear"
          >
            <i className="mdi mdi-close"></i>
          </Button>
        )}
        {isSearching && (
          <Button color="light" outline disabled>
            <Spinner size="sm" />
          </Button>
        )}
        <Button
          color="primary"
          outline
          disabled={disabled}
          title="Search location"
        >
          <i className="mdi mdi-map-marker"></i>
        </Button>
      </InputGroup>

      {error && (
        <div className="invalid-feedback d-block">{error}</div>
      )}

      {/* Suggestions Dropdown */}
      {showSuggestions && suggestions.length > 0 && (
        <ListGroup
          style={{
            position: "absolute",
            top: "100%",
            left: 0,
            right: 0,
            zIndex: 1050,
            maxHeight: "300px",
            overflowY: "auto",
            marginTop: "2px",
            boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
          }}
        >
          {suggestions.map((location) => (
            <ListGroupItem
              key={location.place_id}
              action
              onClick={() => handleSelectLocation(location)}
              style={{ cursor: "pointer" }}
              className="d-flex align-items-start"
            >
              <i className="mdi mdi-map-marker text-primary me-2 mt-1"></i>
              <div>
                <div className="fw-medium">{location.display_name}</div>
                {location.address && (
                  <small className="text-muted">
                    {location.address.city || location.address.state || location.type}
                  </small>
                )}
              </div>
            </ListGroupItem>
          ))}
        </ListGroup>
      )}

      <small className="text-muted">
        Type at least 3 characters to search
      </small>
    </div>
  );
};

LocationSearchInput.propTypes = {
  value: PropTypes.string,
  onChange: PropTypes.func.isRequired,
  onLocationSelect: PropTypes.func,
  placeholder: PropTypes.string,
  disabled: PropTypes.bool,
  error: PropTypes.string,
  label: PropTypes.string,
  required: PropTypes.bool,
};

LocationSearchInput.defaultProps = {
  disabled: false,
  required: false,
};

export default LocationSearchInput;
