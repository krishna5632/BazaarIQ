import React, { useState } from "react";

import {
  MapPin,
  Search,
  X,
  LocateFixed,
} from "lucide-react";

import { useLocationContext } from "../context/LocationContext";

// =========================
// LOCATION SEARCH API
// =========================

const searchLocations = async (query) => {
  if (!query) return [];

  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${query}&countrycodes=in&limit=5`
    );

    const data = await response.json();

    return data;
  } catch (error) {
    console.log(error);
    return [];
  }
};

// =========================
// REVERSE GEOCODING API
// =========================

const reverseGeocode = async (latitude, longitude) => {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
    );

    const data = await response.json();

    return data.address?.city || data.address?.town || data.address?.county || data.display_name;
  } catch (error) {
    console.log(error);
    return "Current Location";
  }
};

const LocationPopup = () => {
  const { setLocation, setShowLocationPopup, showLocationPopup } =
    useLocationContext();

  const [loading, setLoading] = useState(false);

  const [query, setQuery] = useState("");

  const [suggestions, setSuggestions] = useState([]);

  // Don't render if popup should be hidden
  if (!showLocationPopup) return null;

  // =========================
  // HANDLE SEARCH
  // =========================

  const handleSearch = async (value) => {
    setQuery(value);

    if (value.length < 2) {
      setSuggestions([]);
      return;
    }

    const results = await searchLocations(value);

    setSuggestions(results);
  };

  // =========================
  // HANDLE SELECT LOCATION
  // =========================

  const handleSelectLocation = (place) => {
    const locationData = {
      latitude: Number(place.lat),
      longitude: Number(place.lon),
      address: place.display_name,
    };

    setLocation(locationData);

    localStorage.setItem(
      "userLocation",
      JSON.stringify(locationData)
    );

    setShowLocationPopup(false);
  };

  // =========================
  // HANDLE CURRENT LOCATION
  // =========================

  const handleLocation = () => {
    setLoading(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const latitude = position.coords.latitude;

        const longitude = position.coords.longitude;

        // Reverse geocode to get address
        const address = await reverseGeocode(latitude, longitude);

        const locationData = {
          latitude,
          longitude,
          address: address,
        };

        setLocation(locationData);

        localStorage.setItem(
          "userLocation",
          JSON.stringify(locationData)
        );

        setLoading(false);

        setShowLocationPopup(false);
      },

      (error) => {
        console.log(error);
        setLoading(false);
      }
    );
  };

  return (
    <div
      className="
        fixed inset-0 z-50
        bg-black/45
        backdrop-blur-[2px]
        flex items-start justify-center
        pt-10 md:pt-16
        px-3
      "
    >
      {/* POPUP */}

      <div
        className="
          bg-white
          w-full
          max-w-[650px]
          rounded-md
          overflow-hidden
          shadow-2xl
          animate-in fade-in zoom-in-95 duration-200
        "
      >
        {/* HEADER */}

        <div className="relative px-8 pt-8 pb-6">
          {/* CLOSE */}

          <button
            onClick={() =>
              setShowLocationPopup(false)
            }
            className="
              absolute top-5 right-5
              text-gray-500
              hover:text-black
              transition
            "
          >
            <X size={22} />
          </button>

          {/* TITLE */}

          <h2
            className="
              text-[34px]
              font-semibold
              text-[#1d1d1f]
              tracking-tight
            "
          >
            Change Location
          </h2>

          {/* SEARCH SECTION */}

          <div
            className="
              mt-7
              flex items-center
              gap-4
            "
          >
            {/* DETECT BUTTON */}

            <button
              onClick={handleLocation}
              className="
                h-[46px]
                px-6
                rounded-md
                bg-[#0c831f]
                hover:bg-[#097218]
                text-white
                text-[17px]
                font-medium
                transition-all
                flex items-center
                justify-center
                whitespace-nowrap
              "
            >
              <LocateFixed size={18} className="mr-2" />

              {loading
                ? "Detecting..."
                : "Detect my location"}
            </button>

            {/* OR */}

            <div
              className="
                w-10 h-10
                rounded-full
                border
                border-gray-300
                flex items-center
                justify-center
                text-gray-500
                text-sm
                shrink-0
                bg-white
              "
            >
              OR
            </div>

            {/* INPUT */}

            <div className="relative flex-1">
              <Search
                size={18}
                className="
                  absolute
                  left-4
                  top-1/2
                  -translate-y-1/2
                  text-gray-400
                "
              />

              <input
                type="text"
                value={query}
                onChange={(e) =>
                  handleSearch(e.target.value)
                }
                placeholder="search delivery location"
                className="
                  w-full
                  h-[48px]
                  rounded-2xl
                  border
                  border-gray-300
                  bg-[#fafafa]
                  pl-11
                  pr-4
                  text-[18px]
                  outline-none
                  focus:border-gray-400
                  transition-all
                "
              />
            </div>
          </div>
        </div>

        {/* SUGGESTIONS */}

        {suggestions.length > 0 && (
          <div
            className="
              border-t
              border-gray-200
              max-h-[420px]
              overflow-y-auto
            "
          >
            {suggestions.map((place) => {
              const title =
                place.display_name.split(",")[0];

              const rest =
                place.display_name
                  .split(",")
                  .slice(1)
                  .join(",");

              return (
                <button
                  key={place.place_id}
                  onClick={() =>
                    handleSelectLocation(place)
                  }
                  className="
                    w-full
                    flex
                    items-start
                    gap-4
                    px-8
                    py-5
                    text-left
                    hover:bg-gray-50
                    border-b
                    border-gray-100
                    transition-all
                  "
                >
                  {/* ICON */}

                  <div className="pt-1">
                    <MapPin
                      size={20}
                      className="text-gray-500"
                    />
                  </div>

                  {/* TEXT */}

                  <div>
                    <h3
                      className="
                        text-[18px]
                        font-semibold
                        text-[#1d1d1f]
                        leading-none
                      "
                    >
                      {title}
                    </h3>

                    <p
                      className="
                        mt-2
                        text-[15px]
                        text-gray-600
                        leading-snug
                      "
                    >
                      {rest}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default LocationPopup;